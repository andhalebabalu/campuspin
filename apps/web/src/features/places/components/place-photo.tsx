import Image from 'next/image';

/**
 * A soft brand-tinted blur shown while a photo loads (the same for every photo: uploads have no
 * per-image preview yet).
 */
const BLUR =
  'data:image/svg+xml;base64,' +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"><rect width="4" height="3" fill="#e7eef0"/><circle cx="1" cy="1" r="2" fill="#edf8ee"/></svg>',
  );

/**
 * A place's photo in a card: fills its (4:3) frame, cropped to cover, lazy-loaded with a blur
 * placeholder. Photos are served as uploaded (`unoptimized`): the site's host has no image
 * resizing service configured, and the API already stores web-sized images.
 */
export function PlacePhoto({
  src,
  alt = '',
  sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 80vw',
  priority = false,
}: {
  src: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      priority={priority}
      placeholder="blur"
      blurDataURL={BLUR}
      className="object-cover"
    />
  );
}
