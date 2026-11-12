import QRCode from 'qrcode';
import crypto from 'crypto';

export function generateSecureQrPayload(outpassId: string, registerNumber: string): string {
  const randomHex = crypto.randomBytes(8).toString('hex').toUpperCase();
  return `DSU_SEC_${randomHex}_${registerNumber}_${outpassId.slice(-6)}`;
}

export async function generateQrDataUrl(payload: string): Promise<string> {
  return await QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 280,
    color: {
      dark: '#4A151B', // DSU Royal Maroon
      light: '#FFFFFF',
    },
  });
}

