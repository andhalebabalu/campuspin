import type { UploadImageType } from '@platform/contracts';
import sharp from 'sharp';

/** The longest side a stored image keeps; phone photos are often 4000 px or more. */
export const STORED_MAX_EDGE = 1600;

/** Larger inputs (in pixels) are refused before decoding, so one upload cannot exhaust memory. */
const MAX_INPUT_PIXELS = 50_000_000;

// One image at a time: the API runs on a small instance and uploads are rare.
sharp.concurrency(1);

/**
 * Re-encodes an uploaded image before it is stored: turned upright from its EXIF orientation,
 * scaled down to at most {@link STORED_MAX_EDGE} px, compressed, and stripped of all metadata (phone
 * photos carry the GPS position they were taken at). The format stays the same, so a PNG logo keeps
 * its transparency. Returns null when the bytes cannot be decoded as an image.
 */
export async function compressImage(bytes: Buffer, type: UploadImageType): Promise<Buffer | null> {
  try {
    const image = sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'error' })
      .rotate()
      .resize({
        width: STORED_MAX_EDGE,
        height: STORED_MAX_EDGE,
        fit: 'inside',
        withoutEnlargement: true,
      });
    switch (type) {
      case 'image/jpeg':
        return await image.jpeg({ quality: 78, mozjpeg: true }).toBuffer();
      case 'image/webp':
        return await image.webp({ quality: 78 }).toBuffer();
      case 'image/png':
        return await image.png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
    }
  } catch {
    return null;
  }
}
