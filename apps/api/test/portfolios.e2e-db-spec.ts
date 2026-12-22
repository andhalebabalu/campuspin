import { randomUUID } from 'node:crypto';
import {
  myPortfolioSchema,
  portfolioSlugCheckSchema,
  publicPortfolioSchema,
  reportReceiptSchema,
} from '@platform/contracts';
import {
  type AuthTestContext,
  createAuthTestContext,
  errorOf,
  successOf,
} from './support/auth-e2e.js';
import {
  type Persona,
  as,
  makeCollege,
  persona,
  verifyStudent,
} from './support/student-fixtures.js';

const API = '/api/v1';

/** Student portfolios: draft, save, publish, the public page, link clashes and reports. */
describe('Portfolios (e2e, real database)', () => {
  let ctx: AuthTestContext;
  let owner: Persona;
  let other: Persona;
  let admin: Persona;
  const slug = `e2e-${randomUUID().slice(0, 8)}`;

  beforeAll(async () => {
    ctx = await createAuthTestContext();
    owner = await persona(ctx, 'portfolio-owner', { name: 'Priya Sharma' });
    other = await persona(ctx, 'portfolio-other');
    admin = await persona(ctx, 'portfolio-admin', { role: 'SUPER_ADMIN' });
    await verifyStudent(ctx, owner, await makeCollege(ctx, admin, 'Portfolio'));
  });

  afterAll(async () => {
    await ctx?.close();
  });

  it('starts as an unsaved draft with a link made from the name', async () => {
    const response = await as(owner, ctx.get(`${API}/me/portfolio`)).expect(200);
    const draft = successOf(myPortfolioSchema, response).data;
    expect(draft).toMatchObject({ saved: false, published: false, skills: [] });
    expect(draft.slug).toMatch(/^priya-sharma/);
  });

  it('is private until published, then public with the verified college', async () => {
    await as(owner, ctx.put(`${API}/me/portfolio`))
      .send({ slug, published: false, headline: 'Web developer', skills: ['React'] })
      .expect(200);
    await ctx.get(`${API}/portfolios/${slug}`).expect(404);

    const saved = await as(owner, ctx.put(`${API}/me/portfolio`))
      .send({
        slug,
        published: true,
        headline: 'Web developer',
        skills: ['React'],
        projects: [{ title: 'Canteen app', summary: '', url: '', tools: ['React'] }],
      })
      .expect(200);
    expect(successOf(myPortfolioSchema, saved).data).toMatchObject({
      saved: true,
      published: true,
    });

    const page = successOf(
      publicPortfolioSchema,
      await ctx.get(`${API}/portfolios/${slug}`).expect(200),
    ).data;
    expect(page).toMatchObject({
      name: 'Priya Sharma',
      headline: 'Web developer',
      projects: [{ title: 'Canteen app', summary: null, url: null }],
    });
    expect(page.verifiedCollege?.name).toMatch(/^E2E Portfolio College/);
    // Nothing from the account beyond name, photo, college, course and year.
    expect(page).not.toHaveProperty('email');
  });

  it('keeps a link to one student', async () => {
    const check = await as(other, ctx.get(`${API}/me/portfolio/slug?slug=${slug}`)).expect(200);
    expect(successOf(portfolioSlugCheckSchema, check).data.available).toBe(false);

    const clash = await as(other, ctx.put(`${API}/me/portfolio`)).send({ slug, published: false });
    expect(clash.status).toBe(409);
    expect(errorOf(clash).error.details).toMatchObject({ fields: { slug: [expect.any(String)] } });
  });

  it('takes reports from other members, not from the owner', async () => {
    const report = await as(other, ctx.post(`${API}/portfolios/${slug}/report`))
      .send({ reason: 'SPAM' })
      .expect(200);
    const receipt = successOf(reportReceiptSchema, report).data;
    const row = await ctx.db.report.findUniqueOrThrow({ where: { id: receipt.id } });
    expect(row).toMatchObject({ targetType: 'USER', targetId: owner.userId });

    await as(owner, ctx.post(`${API}/portfolios/${slug}/report`))
      .send({ reason: 'SPAM' })
      .expect(400);
    await ctx.db.report.delete({ where: { id: receipt.id } });
  });

  it('disappears while the account is suspended', async () => {
    await ctx.db.user.update({ where: { id: owner.userId }, data: { status: 'SUSPENDED' } });
    await ctx.get(`${API}/portfolios/${slug}`).expect(404);
    await ctx.db.user.update({ where: { id: owner.userId }, data: { status: 'ACTIVE' } });
    await ctx.get(`${API}/portfolios/${slug}`).expect(200);
  });
});
