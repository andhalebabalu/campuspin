import sharp from 'sharp';
import { STORED_MAX_EDGE, compressImage } from './image-compress.js';

/** A noisy photo-like image, so compression has something to work on. */
async function photo(width: number, height: number, format: 'jpeg' | 'png' | 'webp') {
  const pixels = Buffer.alloc(width * height * 3);
  for (let i = 0; i < pixels.length; i++) pixels[i] = (i * 7919) % 251;
  const image = sharp(pixels, { raw: { width, height, channels: 3 } }).withMetadata({
    exif: { IFD0: { Copyright: 'test' } },
  });
  return format === 'jpeg'
    ? image.jpeg({ quality: 100 }).toBuffer()
    : format === 'png'
      ? image.png().toBuffer()
      : image.webp({ quality: 100 }).toBuffer();
}

describe('compressImage', () => {
  it('scales a large photo down to the stored size and keeps its shape and format', async () => {
    const input = await photo(3200, 2400, 'jpeg');
    const output = await compressImage(input, 'image/jpeg');
    expect(output).not.toBeNull();
    const meta = await sharp(output!).metadata();
    expect(meta.format).toBe('jpeg');
    expect(meta.width).toBe(STORED_MAX_EDGE);
    expect(meta.height).toBe(1200);
    expect(output!.length).toBeLessThan(input.length);
  });

  it('never enlarges a small image', async () => {
    const output = await compressImage(await photo(400, 300, 'png'), 'image/png');
    const meta = await sharp(output!).metadata();
    expect(meta.format).toBe('png');
    expect([meta.width, meta.height]).toEqual([400, 300]);
  });

  it('removes the metadata (a phone photo carries where it was taken)', async () => {
    const input = await photo(600, 400, 'webp');
    expect((await sharp(input).metadata()).exif).toBeDefined();
    const output = await compressImage(input, 'image/webp');
    expect((await sharp(output!).metadata()).exif).toBeUndefined();
  });

  it('answers null for bytes that only look like an image', async () => {
    const fake = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)]);
    expect(await compressImage(fake, 'image/jpeg')).toBeNull();
  });
});
