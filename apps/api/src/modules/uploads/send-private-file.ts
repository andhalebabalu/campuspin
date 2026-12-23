import type { Response } from 'express';

/**
 * Sends a private file: never cached, never sniffed as another type. By default PDFs download
 * (with the name the student gave, ASCII-safe) and photos open inline; `disposition` forces one.
 */
export function sendPrivateFile(
  res: Response,
  file: { bytes: Buffer; contentType: string; fileName: string },
  disposition?: 'inline' | 'attachment',
): void {
  const safeName = file.fileName.replace(/[^A-Za-z0-9 ._()-]/g, '_') || 'file';
  const mode = disposition ?? (file.contentType === 'application/pdf' ? 'attachment' : 'inline');
  res.setHeader('Content-Type', file.contentType);
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Disposition',
    mode === 'attachment' ? `attachment; filename="${safeName}"` : 'inline',
  );
  res.status(200).send(file.bytes);
}
