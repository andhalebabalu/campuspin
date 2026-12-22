import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { A4, fileSlug, posterHtml } from './review-poster-html';

/** Opens the phone's print screen with the poster; Android's print screen also offers "Save as PDF". */
export async function printReviewPoster(placeName: string, link: string): Promise<void> {
  await Print.printAsync({ html: await posterHtml(placeName, link), ...A4 });
}

/**
 * Makes the poster as a PDF named after the place and opens the share sheet: WhatsApp it to a print
 * shop, save it to Drive or Files, or open it in a PDF app.
 */
export async function shareReviewPosterPdf(placeName: string, link: string): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html: await posterHtml(placeName, link), ...A4 });
  // printToFileAsync names the file with a random id; give it a name the owner recognises.
  const named = new File(Paths.cache, `${fileSlug(placeName)}-review-poster.pdf`);
  if (named.exists) named.delete();
  await new File(uri).move(named);
  await Sharing.shareAsync(named.uri, { mimeType: 'application/pdf', dialogTitle: 'Save or share the poster' });
}

/** Shares the bare QR code as a PNG (base64 from the on-screen code), for a designer or a sticker. */
export async function shareReviewQrPng(placeName: string, pngBase64: string): Promise<void> {
  const file = new File(Paths.cache, `${fileSlug(placeName)}-review-qr.png`);
  if (file.exists) file.delete();
  file.create();
  file.write(pngBase64, { encoding: 'base64' });
  await Sharing.shareAsync(file.uri, { mimeType: 'image/png', dialogTitle: 'Save or share the QR code' });
}
