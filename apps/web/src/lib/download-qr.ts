import QRCode from 'qrcode';
import { ROUTES } from '@/constants/routes';
import { env } from '@/lib/env';

/** A QR code (SVG markup) to the app download page, so someone on a computer can open it on their phone. */
export function downloadQrSvg(color = '#0b4a28'): Promise<string> {
  return QRCode.toString(`${env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '')}${ROUTES.download}`, {
    type: 'svg',
    margin: 0,
    errorCorrectionLevel: 'M',
    color: { dark: color, light: '#ffffff' },
  });
}
