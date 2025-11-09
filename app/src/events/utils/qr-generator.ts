/**
 * Utilidades para generar QR codes
 */

import * as QRCode from 'qrcode';

/**
 * Genera un QR code como data URL (para usar en imágenes o PDFs)
 */
export async function generateQRCodeDataURL(data: string, options?: QRCode.QRCodeToDataURLOptions): Promise<string> {
  try {
    return await QRCode.toDataURL(data, {
      width: 200,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      ...options,
    });
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
}

/**
 * Genera un QR code como buffer (para usar en servidor)
 */
export async function generateQRCodeBuffer(data: string, options?: QRCode.QRCodeToBufferOptions): Promise<Buffer> {
  try {
    return await QRCode.toBuffer(data, {
      width: 200,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      ...options,
    });
  } catch (error) {
    console.error('Error generating QR code buffer:', error);
    throw error;
  }
}


