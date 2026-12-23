import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  QUICK_PRINT_MAX_FILES,
  businessQuickPrintInboxSchema,
  ownerQrCodeSchema,
  qrResolutionSchema,
  quickPrintFileSchema,
  quickPrintSessionSchema,
  type QuickPrintFile,
  type QuickPrintSession,
} from '@platform/contracts';
import { AppConfig } from '../src/infra/config/app-config.js';
import { QuickPrintService } from '../src/modules/quick-print/quick-print.service.js';
import {
  type AuthTestContext,
  auditRowsFor,
  createAuthTestContext,
  errorOf,
  successOf,
} from './support/auth-e2e.js';
import { type BusinessFixture, businessWithPlace } from './support/business-fixtures.js';
import { makePdf } from './support/pdf-fixture.js';
import { type Persona, as, persona } from './support/student-fixtures.js';

const API = '/api/v1';
/** A real 1x1 PNG. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);
const binary = (test: import('supertest').Test) =>
  test.buffer(true).parse((res, done) => {
    const chunks: Buffer[] = [];
    res.on('data', (chunk: Buffer) => chunks.push(chunk));
    res.on('end', () => done(null, Buffer.concat(chunks)));
  });

/**
 * Quick Print, student to shop: the shop makes its Quick Print code, a student scans it and sends
 * files, the shop previews, prints and (only when allowed) downloads them, and every file is gone
 * an hour after upload.
 */
describe('Quick Print (e2e, real database)', () => {
  let ctx: AuthTestContext;
  let xerox: BusinessFixture;
  let rival: BusinessFixture;
  let hotel: BusinessFixture;
  let student: Persona;
  let other: Persona;
  let token: string;
  let session: QuickPrintSession;
  let pdf: QuickPrintFile;
  let png: QuickPrintFile;

  const send = (who: Persona, sessionId: string, bytes: Buffer, name: string, fields = {}) => {
    let test = as(who, ctx.post(`${API}/quick-print/sessions/${sessionId}/files`));
    for (const [key, value] of Object.entries(fields)) test = test.field(key, String(value));
    return test.attach('file', bytes, name);
  };
  const inbox = async (who: Persona) =>
    successOf(
      businessQuickPrintInboxSchema,
      await as(who, ctx.get(`${API}/business/quick-print`)).expect(200),
    ).data;
  const mine = async () =>
    successOf(
      quickPrintSessionSchema,
      await as(student, ctx.get(`${API}/quick-print/sessions/${session.id}`)).expect(200),
    ).data;
  const storedPath = async (fileId: string) => {
    const row = await ctx.db.quickPrintFile.findUniqueOrThrow({ where: { id: fileId } });
    return row.fileKey ? path.join(ctx.app.get(AppConfig).privateUploadDir, row.fileKey) : null;
  };

  beforeAll(async () => {
    ctx = await createAuthTestContext();
    // Types, not "everything on": the printing type gets QUICK_PRINT from the seeded defaults.
    xerox = await businessWithPlace(ctx, 'qp-xerox', undefined, { type: 'PRINTING_XEROX' });
    rival = await businessWithPlace(ctx, 'qp-rival', undefined, { type: 'PRINTING_XEROX' });
    hotel = await businessWithPlace(ctx, 'qp-hotel', undefined, { type: 'HOTEL_RESTAURANT' });
    student = await persona(ctx, 'qp-student', { name: 'Asha Kulkarni' });
    other = await persona(ctx, 'qp-other');
  });

  afterAll(async () => {
    await ctx?.close();
  });

  it('gives a printing shop a Quick Print code, and no one else', async () => {
    const created = successOf(
      ownerQrCodeSchema,
      await as(xerox.owner, ctx.post(`${API}/business/places/${xerox.place.id}/qr`))
        .send({ kind: 'QUICK_PRINT' })
        .expect(201),
    ).data;
    expect(created).toMatchObject({ kind: 'QUICK_PRINT', status: 'ACTIVE', table: null });
    token = created.token;

    const denied = await as(hotel.owner, ctx.post(`${API}/business/places/${hotel.place.id}/qr`))
      .send({ kind: 'QUICK_PRINT' })
      .expect(403);
    expect(errorOf(denied).error.code).toBe('CAPABILITY_REQUIRED');
    expect((await as(hotel.owner, ctx.get(`${API}/business/quick-print`))).status).toBe(403);

    const resolved = successOf(qrResolutionSchema, await ctx.get(`${API}/qr/${token}`).expect(200));
    expect(resolved.data).toMatchObject({ kind: 'QUICK_PRINT', place: { id: xerox.place.id } });
  });

  it('opens a session for that shop only when a student scans it', async () => {
    expect((await ctx.post(`${API}/quick-print/sessions`).send({ qrToken: token })).status).toBe(
      401,
    );
    expect(
      (await as(xerox.owner, ctx.post(`${API}/quick-print/sessions`)).send({ qrToken: token }))
        .status,
    ).toBe(403);

    session = successOf(
      quickPrintSessionSchema,
      await as(student, ctx.post(`${API}/quick-print/sessions`))
        .send({ qrToken: token })
        .expect(200),
    ).data;
    expect(session).toMatchObject({
      place: { id: xerox.place.id },
      uploadsOpen: true,
      files: [],
    });
    expect(session.code).toMatch(/^QP-[A-Z2-9]{4}$/);
    const minutes = (new Date(session.expiresAt).getTime() - Date.now()) / 60_000;
    expect(minutes).toBeGreaterThan(58);
    expect(minutes).toBeLessThanOrEqual(60);

    // Scanning again continues the same session.
    const again = successOf(
      quickPrintSessionSchema,
      await as(student, ctx.post(`${API}/quick-print/sessions`))
        .send({ qrToken: token })
        .expect(200),
    ).data;
    expect(again.id).toBe(session.id);

    // A business (menu) code is not a Quick Print code.
    const business = successOf(
      ownerQrCodeSchema,
      await as(xerox.owner, ctx.post(`${API}/business/places/${xerox.place.id}/qr`))
        .send({ kind: 'BUSINESS' })
        .expect(201),
    ).data;
    expect(
      (await as(student, ctx.post(`${API}/quick-print/sessions`)).send({ qrToken: business.token }))
        .status,
    ).toBe(404);

    // Someone else's session cannot be read or written to.
    expect((await as(other, ctx.get(`${API}/quick-print/sessions/${session.id}`))).status).toBe(
      404,
    );
    expect((await send(other, session.id, makePdf(1), 'x.pdf')).status).toBe(404);
  });

  it('takes PDFs, JPGs and PNGs, checked by their bytes', async () => {
    const sent = await send(student, session.id, makePdf(3), '8f2a91c0.pdf', {
      fileName: 'Unit 3 notes.pdf',
    }).expect(201);
    pdf = successOf(quickPrintFileSchema, sent).data;
    expect(pdf).toMatchObject({
      fileName: 'Unit 3 notes.pdf',
      contentType: 'application/pdf',
      pageCount: 3,
      allowDownload: false,
      status: 'WAITING',
      deletedAt: null,
    });
    const lifetime = new Date(pdf.expiresAt).getTime() - new Date(pdf.uploadedAt).getTime();
    expect(lifetime).toBe(60 * 60_000);
    const audit = await auditRowsFor(ctx.db, sent);
    expect(audit.map((row) => row.action)).toContain('QUICK_PRINT_FILE_UPLOADED');

    png = successOf(
      quickPrintFileSchema,
      await send(student, session.id, PNG, 'photo.png', { allowDownload: 'true' }).expect(201),
    ).data;
    expect(png).toMatchObject({ contentType: 'image/png', allowDownload: true, pageCount: null });

    const fake = await send(student, session.id, Buffer.from('MZ not a pdf'), 'virus.pdf');
    expect(fake.status).toBe(415);
    const locked = Buffer.from(
      makePdf(1).toString('latin1').replace('trailer <<', 'trailer << /Encrypt 9 0 R'),
      'latin1',
    );
    expect((await send(student, session.id, locked, 'locked.pdf')).status).toBe(400);
    expect(
      (await as(student, ctx.post(`${API}/quick-print/sessions/${session.id}/files`))).status,
    ).toBe(400);
  });

  it('shows the files at once on that shop’s dashboard, without contact details', async () => {
    const shop = await inbox(xerox.owner);
    const mineThere = shop.sessions.find((item) => item.id === session.id);
    expect(mineThere).toMatchObject({
      code: session.code,
      studentName: 'Asha',
      place: { id: xerox.place.id },
    });
    expect(mineThere?.files.map((file) => file.id)).toEqual([pdf.id, png.id]);
    expect(JSON.stringify(shop)).not.toContain(student.email);

    expect((await inbox(rival.owner)).sessions.some((item) => item.id === session.id)).toBe(false);
  });

  it('lets the shop preview and print, and download only what the student allowed', async () => {
    const preview = await binary(
      as(xerox.owner, ctx.get(`${API}/business/quick-print/files/${pdf.id}/preview`)),
    ).expect(200);
    expect(preview.headers['content-type']).toBe('application/pdf');
    expect(preview.headers['content-disposition']).toBe('inline');
    expect(preview.headers['cache-control']).toContain('no-store');
    expect((preview.body as Buffer).subarray(0, 5).toString('latin1')).toBe('%PDF-');

    const refused = await as(
      xerox.owner,
      ctx.get(`${API}/business/quick-print/files/${pdf.id}/download`),
    ).expect(403);
    expect(errorOf(refused).message).toContain('print only');

    const allowed = await binary(
      as(xerox.owner, ctx.get(`${API}/business/quick-print/files/${png.id}/download`)),
    ).expect(200);
    expect(allowed.headers['content-disposition']).toBe('attachment; filename="photo.png"');

    // Another shop, and the student role, never get the bytes.
    expect(
      (await as(rival.owner, ctx.get(`${API}/business/quick-print/files/${pdf.id}/preview`)))
        .status,
    ).toBe(404);
    expect(
      (await as(student, ctx.get(`${API}/business/quick-print/files/${pdf.id}/preview`))).status,
    ).toBe(403);

    // The student changes their mind: now the shop may download it.
    expect(
      (
        await as(other, ctx.patch(`${API}/quick-print/files/${pdf.id}`)).send({
          allowDownload: true,
        })
      ).status,
    ).toBe(404);
    await as(student, ctx.patch(`${API}/quick-print/files/${pdf.id}`))
      .send({ allowDownload: true })
      .expect(200);
    await as(xerox.owner, ctx.get(`${API}/business/quick-print/files/${pdf.id}/download`)).expect(
      200,
    );

    const printed = successOf(
      quickPrintFileSchema,
      await as(xerox.owner, ctx.post(`${API}/business/quick-print/files/${pdf.id}/printed`)).expect(
        200,
      ),
    ).data;
    expect(printed.status).toBe('PRINTED');
    expect((await mine()).files.find((file) => file.id === pdf.id)?.status).toBe('PRINTED');
  });

  it('deletes a file at once when the student or the shop asks', async () => {
    const extra = successOf(
      quickPrintFileSchema,
      await send(student, session.id, makePdf(1), 'extra.pdf').expect(201),
    ).data;
    const onDisk = await storedPath(extra.id);
    expect(onDisk && existsSync(onDisk)).toBe(true);
    await as(student, ctx.delete(`${API}/quick-print/files/${extra.id}`)).expect(200);
    expect(existsSync(onDisk!)).toBe(false);
    expect(
      (await as(xerox.owner, ctx.get(`${API}/business/quick-print/files/${extra.id}/preview`)))
        .status,
    ).toBe(404);
    expect((await mine()).files.find((file) => file.id === extra.id)).toMatchObject({
      status: 'DELETED',
      deletedBy: 'STUDENT',
    });

    const done = successOf(
      quickPrintFileSchema,
      await send(student, session.id, makePdf(1), 'done.pdf').expect(201),
    ).data;
    await as(xerox.owner, ctx.delete(`${API}/business/quick-print/files/${done.id}`)).expect(200);
    expect((await mine()).files.find((file) => file.id === done.id)?.deletedBy).toBe('SHOP');
  });

  it('never serves a file past its hour, and the sweep deletes its bytes', async () => {
    const onDisk = await storedPath(png.id);
    expect(onDisk && existsSync(onDisk)).toBe(true);
    await ctx.db.quickPrintFile.update({
      where: { id: png.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    // Refused before the sweep ran.
    expect(
      (await as(xerox.owner, ctx.get(`${API}/business/quick-print/files/${png.id}/preview`)))
        .status,
    ).toBe(404);
    expect((await mine()).files.find((file) => file.id === png.id)?.status).toBe('DELETED');

    const result = await ctx.app.get(QuickPrintService).sweep();
    expect(result.deleted).toBeGreaterThanOrEqual(1);
    expect(existsSync(onDisk!)).toBe(false);
    const row = await ctx.db.quickPrintFile.findUniqueOrThrow({ where: { id: png.id } });
    expect(row).toMatchObject({ fileKey: null, deletedBy: 'EXPIRED' });
  });

  it('caps the files at once, and ends the session an hour after the scan', async () => {
    const live = (await mine()).files.filter((file) => file.status !== 'DELETED').length;
    for (let index = live; index < QUICK_PRINT_MAX_FILES; index += 1) {
      await send(student, session.id, makePdf(1), `f${index}.pdf`).expect(201);
    }
    expect((await send(student, session.id, makePdf(1), 'one-more.pdf')).status).toBe(400);

    await ctx.db.quickPrintSession.update({
      where: { id: session.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    const late = await send(student, session.id, makePdf(1), 'late.pdf');
    expect(late.status).toBe(409);
    expect((await mine()).uploadsOpen).toBe(false);

    const fresh = successOf(
      quickPrintSessionSchema,
      await as(student, ctx.post(`${API}/quick-print/sessions`))
        .send({ qrToken: token })
        .expect(200),
    ).data;
    expect(fresh.id).not.toBe(session.id);
    expect(fresh.files).toEqual([]);
  });

  it('purges a session’s rows a day after it ended, once no file is stored', async () => {
    await ctx.db.quickPrintFile.updateMany({
      where: { sessionId: session.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await ctx.db.quickPrintSession.update({
      where: { id: session.id },
      data: { expiresAt: new Date(Date.now() - 25 * 60 * 60_000) },
    });
    const service = ctx.app.get(QuickPrintService);
    await service.sweep();
    expect(await ctx.db.quickPrintSession.findUnique({ where: { id: session.id } })).toBeNull();
    expect(await ctx.db.quickPrintFile.count({ where: { sessionId: session.id } })).toBe(0);
  });

  it('stops taking files when the shop switches its code off', async () => {
    const codes = await ctx.db.placeQrCode.findFirstOrThrow({ where: { token } });
    await as(xerox.owner, ctx.post(`${API}/business/qr/${codes.id}/disable`)).expect(200);
    const gone = await as(other, ctx.post(`${API}/quick-print/sessions`)).send({ qrToken: token });
    expect(gone.status).toBe(410);
    expect(errorOf(gone).error.code).toBe('QR_INACTIVE');
  });
});
