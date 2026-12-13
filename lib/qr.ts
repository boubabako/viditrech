import QRCode from 'qrcode';

export function qrDataUrl(value: string, width = 220) {
  return QRCode.toDataURL(value, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width
  });
}
