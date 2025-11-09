/**
 * Utilidades para generar PDFs de boletos
 */

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import QRCode from 'qrcode';
import type { Ticket, Event, TicketType } from 'wasp/entities';

export interface TicketPDFData {
  ticket: Ticket;
  event: Event;
  ticketType: TicketType;
  qrCodeDataUrl?: string;
}

/**
 * Genera un PDF para un ticket
 */
export async function generateTicketPDF(data: TicketPDFData): Promise<Uint8Array> {
  const { ticket, event, ticketType } = data;

  // Crear nuevo documento PDF
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([400, 600]); // Tamaño de boleto estándar
  const { width, height } = page.getSize();

  // Fuentes
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Colores
  const primaryColor = rgb(0.02, 0.38, 0.28); // Verde oscuro
  const textColor = rgb(0.1, 0.1, 0.1);
  const lightGray = rgb(0.9, 0.9, 0.9);

  // Fondo con color primario en la parte superior
  page.drawRectangle({
    x: 0,
    y: height - 100,
    width: width,
    height: 100,
    color: primaryColor,
  });

  // Título del evento (en el fondo verde)
  page.drawText(event.name, {
    x: 20,
    y: height - 40,
    size: 20,
    font: boldFont,
    color: rgb(1, 1, 1),
    maxWidth: width - 40,
  });

  // Información del ticket
  let yPos = height - 130;

  // Tipo de entrada
  page.drawText('Tipo de Entrada:', {
    x: 20,
    y: yPos,
    size: 10,
    font: font,
    color: textColor,
  });
  page.drawText(ticketType.name, {
    x: 120,
    y: yPos,
    size: 10,
    font: boldFont,
    color: textColor,
  });

  yPos -= 25;

  // Número de ticket
  page.drawText('Número de Ticket:', {
    x: 20,
    y: yPos,
    size: 10,
    font: font,
    color: textColor,
  });
  page.drawText(ticket.ticketNumber, {
    x: 120,
    y: yPos,
    size: 10,
    font: boldFont,
    color: textColor,
  });

  yPos -= 25;

  // Fecha del evento
  if (event.startDate) {
    const eventDate = new Date(event.startDate);
    page.drawText('Fecha del Evento:', {
      x: 20,
      y: yPos,
      size: 10,
      font: font,
      color: textColor,
    });
    page.drawText(eventDate.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }), {
      x: 120,
      y: yPos,
      size: 10,
      font: font,
      color: textColor,
    });
    yPos -= 25;
  }

  // Asistente
  if (ticket.attendeeName) {
    page.drawText('Asistente:', {
      x: 20,
      y: yPos,
      size: 10,
      font: font,
      color: textColor,
    });
    page.drawText(ticket.attendeeName, {
      x: 120,
      y: yPos,
      size: 10,
      font: boldFont,
      color: textColor,
    });
    yPos -= 25;
  }

  // Línea divisoria
  page.drawLine({
    start: { x: 20, y: yPos },
    end: { x: width - 20, y: yPos },
    thickness: 1,
    color: lightGray,
  });

  yPos -= 30;

  // Generar QR code
  let qrCodeImage;
  try {
    let qrCodeDataUrl: string;
    if (data.qrCodeDataUrl) {
      qrCodeDataUrl = data.qrCodeDataUrl;
    } else {
      // Generar QR code si no se proporciona
      qrCodeDataUrl = await QRCode.toDataURL(ticket.qrCode, {
        width: 200,
        margin: 1,
      });
    }
    
    // Convertir data URL a bytes
    const base64Data = qrCodeDataUrl.split(',')[1];
    const qrCodeBytes = Buffer.from(base64Data, 'base64');
    qrCodeImage = await pdfDoc.embedPng(qrCodeBytes);
  } catch (error) {
    console.error('Error generating/embedding QR code:', error);
  }

  // Dibujar QR code
  if (qrCodeImage) {
    const qrSize = 150;
    const qrX = (width - qrSize) / 2;
    const qrY = yPos - qrSize - 20;

    page.drawImage(qrCodeImage, {
      x: qrX,
      y: qrY,
      width: qrSize,
      height: qrSize,
    });

    // Texto debajo del QR
    page.drawText('Escanea este código QR para el check-in', {
      x: 20,
      y: qrY - 20,
      size: 8,
      font: font,
      color: textColor,
      maxWidth: width - 40,
    });
  }

  // Información adicional en la parte inferior
  yPos = 50;
  page.drawText('Eventia - Sistema de Gestión de Eventos', {
    x: 20,
    y: yPos,
    size: 8,
    font: font,
    color: rgb(0.5, 0.5, 0.5),
  });

  // Serializar PDF
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Genera PDFs para múltiples tickets
 */
export async function generateMultipleTicketPDFs(ticketsData: TicketPDFData[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  for (const data of ticketsData) {
    const ticketPdf = await generateTicketPDF(data);
    const ticketDoc = await PDFDocument.load(ticketPdf);
    const [ticketPage] = await pdfDoc.copyPages(ticketDoc, [0]);
    pdfDoc.addPage(ticketPage);
  }

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

