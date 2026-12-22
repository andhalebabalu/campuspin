import QRCode from 'qrcode';

/** The link a listing's review QR code carries: the id, not the slug, because it never changes. */
export function reviewLink(siteUrl: string, listingId: string): string {
  return `${siteUrl}/places/${encodeURIComponent(listingId)}/review`;
}

/** A4 at 72 points per inch: the PDF page size expo-print expects. */
export const A4 = { width: 595, height: 842 } as const;

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function fileSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 50) || 'listing'
  );
}

/**
 * The poster, as HTML for the phone's print service: the brand, "Scan to review us", the place, the
 * QR code (vector, so it stays sharp at any print size) and the link. Error correction "M" survives
 * a scuffed or partly covered print.
 */
export async function posterHtml(placeName: string, link: string): Promise<string> {
  const qr = await QRCode.toString(link, { type: 'svg', errorCorrectionLevel: 'M', margin: 1 });
  const name = escapeHtml(placeName);
  return `<!doctype html><html><head><meta charset="utf-8"><title>${name} review QR</title><style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; font-family: Roboto, 'Noto Sans', 'Noto Sans Devanagari', Arial, sans-serif; color: #0f172a; }
.page { height: 100vh; display: flex; flex-direction: column; align-items: center; text-align: center; }
.band { width: 100%; background: #052f63; color: #fff; padding: 34px 0 30px; border-bottom: 10px solid #1f7a2e; }
.brand { font-size: 30px; font-weight: 800; letter-spacing: .5px; }
.brand span { color: #7bd389; }
h1 { font-size: 46px; font-weight: 800; margin: 40px 24px 8px; }
.place { font-size: 30px; font-weight: 600; margin: 0 40px; max-height: 80px; overflow: hidden; }
.qr { width: 56vw; max-width: 420px; margin: 30px auto 20px; padding: 14px; border: 2px solid #e2e8f0; border-radius: 20px; }
.qr svg { display: block; width: 100%; height: auto; }
.how { font-size: 21px; color: #475569; margin: 0 48px; line-height: 1.4; }
.link { margin-top: auto; padding: 0 24px 34px; font-size: 13px; color: #64748b; word-break: break-all; }
</style></head><body><div class="page">
<div class="band"><div class="brand">Campus<span>Pin</span></div></div>
<h1>Scan to review us</h1>
<p class="place">${name}</p>
<div class="qr">${qr}</div>
<p class="how">Point your phone camera at the code<br>and tell other students how it was.</p>
<p class="link">${escapeHtml(link)}</p>
</div></body></html>`;
}

