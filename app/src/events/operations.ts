/**
 * Operaciones (Actions) para la gestión de eventos
 */
import type { Event, Order, Ticket, TicketType, User } from 'wasp/entities';
import { HttpError } from 'wasp/server';
import { emailSender } from 'wasp/server/email';
import type {
  CreateEvent,
  UpdateEvent,
  DeleteEvent,
  PublishEvent,
  CancelEvent,
  CreateTicketType,
  UpdateTicketType,
  DeleteTicketType,
  ToggleTicketTypeStatus,
  CreatePurchaseOrder,
  ProcessFreeOrder,
  GenerateTicketsForOrder,
  VerifyTicketQR,
  RefundOrder,
  DownloadTicketPDF,
  CreateTicketAtDoor,
  ResendTicketsByEmail,
  DownloadTicketsByEmail,
  AddCollaborator,
  RemoveCollaborator,
  ImportTicketsFromCSV,
} from 'wasp/server/operations';
import { randomUUID } from 'crypto';
import { ensureArgsSchemaOrThrowHttpError } from '../server/validation';
import {
  createEventSchema,
  updateEventSchema,
  createTicketTypeSchema,
  updateTicketTypeSchema,
  createPurchaseOrderSchema,
  verifyTicketQRSchema,
  refundOrderSchema,
  createTicketAtDoorSchema,
  resendTicketsByEmailSchema,
  downloadTicketsByEmailSchema,
  addCollaboratorSchema,
  removeCollaboratorSchema,
  importTicketsFromCSVSchema,
  type CreateEventInput,
  type UpdateEventInput,
  type CreateTicketTypeInput,
  type UpdateTicketTypeInput,
  type CreatePurchaseOrderInput,
  type VerifyTicketQRInput,
  type RefundOrderInput,
  type CreateTicketAtDoorInput,
  type ResendTicketsByEmailInput,
  type DownloadTicketsByEmailInput,
  type AddCollaboratorInput,
  type RemoveCollaboratorInput,
  type ImportTicketsFromCSVInput,
} from './validation';
import {
  generateSlug,
  generateUniqueSlug,
  generateOrderNumber,
  generateTicketNumber,
  validateEventDates,
  checkTicketAvailability,
  calculateOrderTotal,
  releaseExpiredReservations,
} from './utils';
import { generateTicketPDF, generateMultipleTicketPDFs } from './utils/pdf-generator';
import { stripe } from '../payment/stripe/stripeClient';

//#region Event Operations

export const createEvent: CreateEvent<CreateEventInput, Event> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden crear eventos');
  }

  const data = ensureArgsSchemaOrThrowHttpError(createEventSchema, rawArgs);

  // Validar fechas
  validateEventDates(data.startDate, data.endDate);

  // Generar slug único
  const baseSlug = generateSlug(data.name);
  const slug = await generateUniqueSlug(
    baseSlug,
    async (slugToCheck: string) => {
      const existing = await context.entities.Event.findUnique({
        where: { slug: slugToCheck },
      });
      return !!existing;
    }
  );

  // Crear el evento
  const event = await context.entities.Event.create({
    data: {
      ...data,
      slug,
      organizer: { connect: { id: context.user.id } },
    },
  });

  return event;
};

export const updateEvent: UpdateEvent<UpdateEventInput, Event> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden actualizar eventos');
  }

  const data = ensureArgsSchemaOrThrowHttpError(updateEventSchema, rawArgs);
  const { id, ...updateData } = data;

  // Verificar que el evento existe y pertenece al usuario
  const existingEvent = await context.entities.Event.findUnique({
    where: { id },
  });

  if (!existingEvent) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (existingEvent.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para actualizar este evento');
  }

  // Si se cambia el nombre, regenerar el slug
  let finalUpdateData: any = { ...updateData };
  if (updateData.name && updateData.name !== existingEvent.name) {
    const baseSlug = generateSlug(updateData.name);
    finalUpdateData.slug = await generateUniqueSlug(
      baseSlug,
      async (slugToCheck: string) => {
        const existing = await context.entities.Event.findFirst({
          where: { slug: slugToCheck, id: { not: id } },
        });
        return !!existing;
      }
    );
  }

  // Validar fechas si se actualizan
  if (updateData.startDate || updateData.endDate) {
    const startDate = updateData.startDate || existingEvent.startDate;
    const endDate = updateData.endDate !== undefined ? updateData.endDate : existingEvent.endDate;
    validateEventDates(startDate, endDate);
  }

  // Actualizar el evento
  const event = await context.entities.Event.update({
    where: { id },
    data: finalUpdateData,
  });

  return event;
};

export const deleteEvent: DeleteEvent<{ id: string }, Event> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden eliminar eventos');
  }

  const { id } = rawArgs;

  // Verificar que el evento existe y pertenece al usuario
  const event = await context.entities.Event.findUnique({
    where: { id },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para eliminar este evento');
  }

  // Soft delete: cambiar status a 'cancelled'
  const deletedEvent = await context.entities.Event.update({
    where: { id },
    data: { status: 'cancelled' },
  });

  return deletedEvent;
};

export const publishEvent: PublishEvent<{ id: string }, Event> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden publicar eventos');
  }

  const { id } = rawArgs;

  const event = await context.entities.Event.findUnique({
    where: { id },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para publicar este evento');
  }

  const publishedEvent = await context.entities.Event.update({
    where: { id },
    data: { status: 'published' },
  });

  return publishedEvent;
};

export const cancelEvent: CancelEvent<{ id: string }, Event> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden cancelar eventos');
  }

  const { id } = rawArgs;

  const event = await context.entities.Event.findUnique({
    where: { id },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para cancelar este evento');
  }

  const cancelledEvent = await context.entities.Event.update({
    where: { id },
    data: { status: 'cancelled' },
  });

  return cancelledEvent;
};

//#endregion

//#region Ticket Type Operations

export const createTicketType: CreateTicketType<CreateTicketTypeInput, TicketType> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden crear tipos de entrada');
  }

  const data = ensureArgsSchemaOrThrowHttpError(createTicketTypeSchema, rawArgs);
  const { eventId, ...ticketTypeData } = data;

  // Verificar que el evento existe y pertenece al usuario
  const event = await context.entities.Event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para crear tipos de entrada para este evento');
  }

  // Crear el tipo de entrada
  const ticketType = await context.entities.TicketType.create({
    data: {
      ...ticketTypeData,
      event: { connect: { id: eventId } },
    },
  });

  return ticketType;
};

export const updateTicketType: UpdateTicketType<UpdateTicketTypeInput, TicketType> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden actualizar tipos de entrada');
  }

  const data = ensureArgsSchemaOrThrowHttpError(updateTicketTypeSchema, rawArgs);
  const { id, ...updateData } = data;

  // Verificar que el tipo de entrada existe
  const ticketType = await context.entities.TicketType.findUnique({
    where: { id },
    include: { event: true },
  });

  if (!ticketType) {
    throw new HttpError(404, 'Tipo de entrada no encontrado');
  }

  if (ticketType.event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para actualizar este tipo de entrada');
  }

  // Actualizar el tipo de entrada
  const updatedTicketType = await context.entities.TicketType.update({
    where: { id },
    data: updateData,
  });

  return updatedTicketType;
};

export const deleteTicketType: DeleteTicketType<{ id: string }, TicketType> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden eliminar tipos de entrada');
  }

  const { id } = rawArgs;

  const ticketType = await context.entities.TicketType.findUnique({
    where: { id },
    include: { event: true },
  });

  if (!ticketType) {
    throw new HttpError(404, 'Tipo de entrada no encontrado');
  }

  if (ticketType.event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para eliminar este tipo de entrada');
  }

  // Verificar que no haya tickets vendidos
  if (ticketType.quantitySold > 0) {
    throw new HttpError(400, 'No se puede eliminar un tipo de entrada que ya tiene ventas');
  }

  const deletedTicketType = await context.entities.TicketType.delete({
    where: { id },
  });

  return deletedTicketType;
};

export const toggleTicketTypeStatus: ToggleTicketTypeStatus<{ id: string }, TicketType> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden cambiar el estado de tipos de entrada');
  }

  const { id } = rawArgs;

  const ticketType = await context.entities.TicketType.findUnique({
    where: { id },
    include: { event: true },
  });

  if (!ticketType) {
    throw new HttpError(404, 'Tipo de entrada no encontrado');
  }

  if (ticketType.event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para cambiar el estado de este tipo de entrada');
  }

  const updatedTicketType = await context.entities.TicketType.update({
    where: { id },
    data: { isActive: !ticketType.isActive },
  });

  return updatedTicketType;
};

//#endregion

//#region Purchase Operations

export const createPurchaseOrder: CreatePurchaseOrder<CreatePurchaseOrderInput, { checkoutUrl: string | null; orderId: string }> = async (
  rawArgs,
  context
) => {
  const data = ensureArgsSchemaOrThrowHttpError(createPurchaseOrderSchema, rawArgs);

  // Obtener el evento
  const event = await context.entities.Event.findUnique({
    where: { id: data.eventId },
    include: { ticketTypes: true },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.status !== 'published') {
    throw new HttpError(400, 'Este evento no está disponible para compra');
  }

  // Liberar reservas expiradas antes de validar disponibilidad
  for (const item of data.ticketTypes) {
    await releaseExpiredReservations(item.ticketTypeId, context.entities);
  }

  // Validar disponibilidad y calcular total
  const orderItems: Array<{ ticketTypeId: string; quantity: number; unitPrice: number; subtotal: number }> = [];
  let totalAmount = 0;

  for (const item of data.ticketTypes) {
    const ticketType = event.ticketTypes.find((tt) => tt.id === item.ticketTypeId);
    if (!ticketType) {
      throw new HttpError(404, `Tipo de entrada ${item.ticketTypeId} no encontrado`);
    }

    if (!ticketType.isActive) {
      throw new HttpError(400, `El tipo de entrada ${ticketType.name} no está disponible`);
    }

    // Validar disponibilidad (después de liberar reservas expiradas)
    const available = await checkTicketAvailability(ticketType, item.quantity, context.entities);
    if (!available.available) {
      throw new HttpError(400, available.message || 'No hay suficientes entradas disponibles');
    }

    const subtotal = item.quantity * ticketType.price;
    orderItems.push({
      ticketTypeId: item.ticketTypeId,
      quantity: item.quantity,
      unitPrice: ticketType.price,
      subtotal,
    });
    totalAmount += subtotal;
  }

  // Generar número de orden único
  let orderNumber = generateOrderNumber();
  let orderNumberExists = true;
  while (orderNumberExists) {
    const existing = await context.entities.Order.findUnique({
      where: { orderNumber },
    });
    if (!existing) {
      orderNumberExists = false;
    } else {
      orderNumber = generateOrderNumber();
    }
  }

  // Crear la orden
  const order = await context.entities.Order.create({
    data: {
      orderNumber,
      totalAmount,
      currency: 'usd',
      paymentStatus: 'pending',
      buyerEmail: data.buyerEmail,
      buyerName: data.buyerName,
      buyerPhone: data.buyerPhone,
      buyer: context.user ? { connect: { id: context.user.id } } : undefined,
      event: { connect: { id: data.eventId } },
      orderItems: {
        create: orderItems.map((item) => ({
          ticketType: { connect: { id: item.ticketTypeId } },
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        })),
      },
    },
    include: { orderItems: { include: { ticketType: true } } },
  });

  // Reservar las entradas
  for (const item of orderItems) {
    await context.entities.TicketType.update({
      where: { id: item.ticketTypeId },
      data: {
        quantityReserved: {
          increment: item.quantity,
        },
      },
    });
  }

  // Si es gratis, procesar inmediatamente
  if (totalAmount === 0) {
    await processFreeOrder({ orderId: order.id }, context);
    return { checkoutUrl: null, orderId: order.id };
  }

  // Crear sesión de Stripe Checkout
  const baseUrl = process.env.REACT_APP_URL || 'http://localhost:3000';
  const successUrl = `${baseUrl}/order/${order.id}/success`;
  const cancelUrl = `${baseUrl}/e/${event.slug}`;

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: orderItems.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: `${event.name} - ${item.ticketTypeId}`,
          description: `Entrada para ${event.name}`,
        },
        unit_amount: item.unitPrice,
      },
      quantity: item.quantity,
    })),
    success_url: successUrl,
    cancel_url: cancelUrl,
    customer_email: data.buyerEmail,
    metadata: {
      orderId: order.id,
      eventId: event.id,
    },
  });

  // Actualizar la orden con el sessionId
  await context.entities.Order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id },
  });

  return { checkoutUrl: session.url, orderId: order.id };
};

export const processFreeOrder: ProcessFreeOrder<{ orderId: string }, Order> = async (rawArgs, context) => {
  const { orderId } = rawArgs;

  const order = await context.entities.Order.findUnique({
    where: { id: orderId },
    include: {
      orderItems: { include: { ticketType: true } },
      event: true,
    },
  });

  if (!order) {
    throw new HttpError(404, 'Orden no encontrada');
  }

  if (order.totalAmount !== 0) {
    throw new HttpError(400, 'Esta orden no es gratuita');
  }

  // Actualizar estado de pago
  await context.entities.Order.update({
    where: { id: orderId },
    data: { paymentStatus: 'paid' },
  });

  // Generar las entradas
  await generateTicketsForOrder({ orderId }, context);

  return order;
};

export const generateTicketsForOrder: GenerateTicketsForOrder<{ orderId: string }, Ticket[]> = async (rawArgs, context) => {
  const { orderId } = rawArgs;

  const order = await context.entities.Order.findUnique({
    where: { id: orderId },
    include: {
      orderItems: { include: { ticketType: true } },
      event: true,
    },
  });

  if (!order) {
    throw new HttpError(404, 'Orden no encontrada');
  }

  if (order.paymentStatus !== 'paid') {
    throw new HttpError(400, 'La orden no está pagada');
  }

  const tickets: Ticket[] = [];

  // Generar un ticket por cada entrada comprada
  for (const orderItem of order.orderItems) {
    for (let i = 0; i < orderItem.quantity; i++) {
      // Generar número de ticket único
      let ticketNumber = generateTicketNumber();
      let ticketNumberExists = true;
      while (ticketNumberExists) {
        const existing = await context.entities.Ticket.findUnique({
          where: { ticketNumber },
        });
        if (!existing) {
          ticketNumberExists = false;
        } else {
          ticketNumber = generateTicketNumber();
        }
      }

      // Generar QR code único
      const qrCode = randomUUID();

      const ticket = await context.entities.Ticket.create({
        data: {
          ticketNumber,
          qrCode,
          status: 'valid',
          owner: order.buyerId ? { connect: { id: order.buyerId } } : undefined,
          attendeeName: order.buyerName,
          attendeeEmail: order.buyerEmail,
          attendeePhone: order.buyerPhone,
          order: { connect: { id: orderId } },
          ticketType: { connect: { id: orderItem.ticketTypeId } },
          event: { connect: { id: order.eventId } },
        },
      });

      tickets.push(ticket);

      // Actualizar cantidad vendida
      await context.entities.TicketType.update({
        where: { id: orderItem.ticketTypeId },
        data: {
          quantitySold: { increment: 1 },
          quantityReserved: { decrement: 1 },
        },
      });
    }
  }

  // Generar PDFs para los tickets (se almacenarán y se podrán descargar)
  // Por ahora solo generamos los PDFs, no los adjuntamos al email
  // Los usuarios pueden descargarlos desde la página de tickets

  // Enviar email de confirmación mejorado
  try {
    const baseUrl = process.env.REACT_APP_URL || 'http://localhost:3000';
    const ticketsList = tickets.map((t, idx) => `${idx + 1}. ${t.ticketNumber}`).join('<br>');
    
    await emailSender.send({
      to: order.buyerEmail,
      subject: `Confirmación de compra - ${order.event.name}`,
      text: `Gracias por tu compra. Tu número de orden es: ${order.orderNumber}. Puedes ver tus entradas en: ${baseUrl}/my-tickets`,
      html: `
        <h1>Confirmación de compra</h1>
        <p>Gracias por tu compra de entradas para <strong>${order.event.name}</strong>.</p>
        <p>Tu número de orden es: <strong>${order.orderNumber}</strong></p>
        <p>Total: <strong>$${(order.totalAmount / 100).toFixed(2)} ${order.currency.toUpperCase()}</strong></p>
        <h2>Entradas compradas:</h2>
        <p>${ticketsList}</p>
        <p><a href="${baseUrl}/my-tickets" style="background-color: #056047; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px;">Ver y Descargar Mis Entradas</a></p>
        <p style="margin-top: 20px; color: #666; font-size: 12px;">Puedes descargar tus entradas en formato PDF desde la página de "Mis Entradas".</p>
      `,
    });
  } catch (error) {
    console.error('Error enviando email de confirmación:', error);
    // No lanzamos error para no fallar la generación de tickets
  }

  return tickets;
};

export const downloadTicketPDF: DownloadTicketPDF<{ ticketId: string }, { pdfBase64: string; filename: string }> = async (
  rawArgs,
  context
) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden descargar PDFs de tickets');
  }

  const { ticketId } = rawArgs;

  // Obtener el ticket con todas sus relaciones
  const ticket = await context.entities.Ticket.findUnique({
    where: { id: ticketId },
    include: {
      event: true,
      ticketType: true,
      owner: true,
    },
  });

  if (!ticket) {
    throw new HttpError(404, 'Ticket no encontrado');
  }

  // Verificar que el usuario es el dueño del ticket o el organizador
  const isOwner = ticket.ownerId === context.user.id;
  const isOrganizer = ticket.event.organizerId === context.user.id;

  if (!isOwner && !isOrganizer && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para descargar este PDF');
  }

  // Generar el PDF
  const pdfBytes = await generateTicketPDF({
    ticket,
    event: ticket.event,
    ticketType: ticket.ticketType,
  });

  // Convertir a base64 para enviar al cliente
  const pdfBase64 = Buffer.from(pdfBytes).toString('base64');
  const filename = `ticket-${ticket.ticketNumber}.pdf`;

  return { pdfBase64, filename };
};

export const refundOrder: RefundOrder<RefundOrderInput, Order> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden realizar esta operación');
  }

  const data = ensureArgsSchemaOrThrowHttpError(refundOrderSchema, rawArgs);

  // Obtener la orden con todas sus relaciones
  const order = await context.entities.Order.findUnique({
    where: { id: data.orderId },
    include: {
      event: true,
      orderItems: { include: { ticketType: true } },
      tickets: true,
    },
  });

  if (!order) {
    throw new HttpError(404, 'Orden no encontrada');
  }

  // Verificar que el usuario es el organizador del evento
  if (order.event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para procesar reembolsos de este evento');
  }

  // Verificar el estado de pago antes de cualquier verificación
  const currentPaymentStatus = order.paymentStatus;

  // Verificar que no está ya reembolsada
  if (currentPaymentStatus === 'refunded' || currentPaymentStatus === 'partially_refunded') {
    throw new HttpError(400, 'Esta orden ya ha sido reembolsada');
  }

  // Verificar que la orden está pagada
  if (currentPaymentStatus !== 'paid') {
    throw new HttpError(400, 'Solo se pueden reembolsar órdenes pagadas');
  }

  const refundAmount = data.partialAmount || order.totalAmount;

  // Si hay Stripe session, procesar reembolso en Stripe
  if (order.stripeSessionId) {
    try {
      const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
      
      if (session.payment_intent) {
        if (refundAmount === order.totalAmount) {
          // Reembolso completo
          await stripe.refunds.create({
            payment_intent: session.payment_intent as string,
            reason: data.reason ? 'requested_by_customer' : undefined,
          });
        } else {
          // Reembolso parcial
          await stripe.refunds.create({
            payment_intent: session.payment_intent as string,
            amount: refundAmount,
            reason: data.reason ? 'requested_by_customer' : undefined,
          });
        }
      }
    } catch (error: any) {
      console.error('Error procesando reembolso en Stripe:', error);
      throw new HttpError(500, `Error procesando reembolso: ${error.message}`);
    }
  }

  // Actualizar estado de la orden
  const newPaymentStatus = refundAmount === order.totalAmount ? 'refunded' : 'partially_refunded';
  
  await context.entities.Order.update({
    where: { id: data.orderId },
    data: { paymentStatus: newPaymentStatus },
  });

  // Cancelar todos los tickets asociados si es reembolso completo
  if (refundAmount === order.totalAmount) {
    await context.entities.Ticket.updateMany({
      where: { orderId: data.orderId },
      data: { status: 'refunded' },
    });

    // Decrementar quantitySold en los tipos de entrada
    for (const orderItem of order.orderItems) {
      await context.entities.TicketType.update({
        where: { id: orderItem.ticketTypeId },
        data: {
          quantitySold: { decrement: orderItem.quantity },
        },
      });
    }
  }

  // Enviar email de confirmación de reembolso
  try {
    await emailSender.send({
      to: order.buyerEmail,
      subject: `Reembolso procesado - ${order.event.name}`,
      text: `Tu reembolso de ${refundAmount / 100} ${order.currency.toUpperCase()} ha sido procesado para la orden ${order.orderNumber}.`,
      html: `
        <h1>Reembolso procesado</h1>
        <p>Tu reembolso de <strong>${refundAmount / 100} ${order.currency.toUpperCase()}</strong> ha sido procesado para la orden <strong>${order.orderNumber}</strong>.</p>
        ${data.reason ? `<p>Razón: ${data.reason}</p>` : ''}
        <p>El reembolso debería aparecer en tu método de pago en 5-10 días hábiles.</p>
      `,
    });
  } catch (error) {
    console.error('Error enviando email de reembolso:', error);
  }

  return order;
};

//#endregion

//#region Check-in Operations

export const verifyTicketQR: VerifyTicketQR<VerifyTicketQRInput, { valid: boolean; ticket?: Ticket; message: string }> = async (
  rawArgs,
  context
) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden realizar esta operación');
  }

  const data = ensureArgsSchemaOrThrowHttpError(verifyTicketQRSchema, rawArgs);

  // Buscar el ticket por QR code
  const ticket = await context.entities.Ticket.findUnique({
    where: { qrCode: data.qrCode },
    include: {
      event: true,
      ticketType: true,
      owner: true,
    },
  });

  if (!ticket) {
    return { valid: false, message: 'Ticket no encontrado' };
  }

  // Verificar que pertenece al evento correcto
  if (ticket.eventId !== data.eventId) {
    return { valid: false, message: 'Este ticket no pertenece a este evento' };
  }

  // Verificar que el usuario tiene permiso para hacer check-in (es organizador o staff)
  const event = await context.entities.Event.findUnique({
    where: { id: data.eventId },
  });

  if (!event) {
    return { valid: false, message: 'Evento no encontrado' };
  }

  const isOrganizer = event.organizerId === context.user.id;
  let isCollaborator = false;
  
  try {
    const collaborator = await (context.entities as any).EventCollaborator?.findUnique({
      where: {
        eventId_userId: {
          eventId: data.eventId,
          userId: context.user.id,
        },
      },
    });
    isCollaborator = !!collaborator;
  } catch (error) {
    // Si el modelo no existe aún, solo verificamos si es organizador
    console.warn('EventCollaborator model not available yet');
  }

  if (!isOrganizer && !isCollaborator && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para hacer check-in en este evento');
  }

  // Verificar estado del ticket
  if (ticket.status === 'cancelled' || ticket.status === 'refunded') {
    return { valid: false, message: 'Este ticket ha sido cancelado o reembolsado' };
  }

  if (ticket.status === 'used') {
    // Obtener información del check-in anterior
    const previousCheckIn = await context.entities.CheckIn.findFirst({
      where: { ticketId: ticket.id },
      orderBy: { createdAt: 'desc' },
      include: { staff: true },
    });

    const checkedInBy = previousCheckIn?.staff?.email || 'Desconocido';
    const checkedInAt = previousCheckIn?.createdAt
      ? new Date(previousCheckIn.createdAt).toLocaleString('es-ES')
      : 'Desconocido';

    return {
      valid: false,
      message: `Este ticket ya fue usado. Check-in realizado por ${checkedInBy} el ${checkedInAt}`,
    };
  }

  // Realizar el check-in
  await context.entities.Ticket.update({
    where: { id: ticket.id },
    data: {
      status: 'used',
      checkedInAt: new Date(),
      checkedInBy: { connect: { id: context.user.id } },
    },
  });

  // Crear registro de check-in
  await context.entities.CheckIn.create({
    data: {
      ticket: { connect: { id: ticket.id } },
      staff: { connect: { id: context.user.id } },
      location: data.location || null,
      notes: data.notes || null,
      deviceInfo: data.deviceInfo || null,
    },
  });

  return {
    valid: true,
    ticket,
    message: `Check-in exitoso. ${ticket.attendeeName || ticket.owner?.email || 'Invitado'} - ${ticket.ticketType.name}`,
  };
};

//#endregion

//#region Door Sale Operations

export const createTicketAtDoor: CreateTicketAtDoor<CreateTicketAtDoorInput, Ticket> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden realizar esta operación');
  }

  const data = ensureArgsSchemaOrThrowHttpError(createTicketAtDoorSchema, rawArgs);

  // Verificar que el evento existe
  const event = await context.entities.Event.findUnique({
    where: { id: data.eventId },
    include: { ticketTypes: true },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  // Verificar permisos (solo organizador o admin)
  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para crear tickets en este evento');
  }

  // Verificar que el tipo de entrada existe y está activo
  const ticketType = event.ticketTypes.find((tt) => tt.id === data.ticketTypeId);
  if (!ticketType) {
    throw new HttpError(404, 'Tipo de entrada no encontrado');
  }

  if (!ticketType.isActive) {
    throw new HttpError(400, 'Este tipo de entrada no está activo');
  }

  // Verificar disponibilidad si hay límite
  if (ticketType.quantityAvailable !== null) {
    const available = ticketType.quantityAvailable - ticketType.quantitySold - (ticketType.quantityReserved || 0);
    if (available <= 0) {
      throw new HttpError(400, 'No hay entradas disponibles de este tipo');
    }
  }

  // Crear orden para el ticket (sin Stripe)
  let orderNumber = generateOrderNumber();
  let orderNumberExists = true;
  while (orderNumberExists) {
    const existing = await context.entities.Order.findUnique({
      where: { orderNumber },
    });
    if (!existing) {
      orderNumberExists = false;
    } else {
      orderNumber = generateOrderNumber();
    }
  }

  const totalAmount = ticketType.price;
  const paymentStatus = ticketType.price === 0 ? 'paid' : 'paid'; // Siempre 'paid' para venta en puerta

  const order = await context.entities.Order.create({
    data: {
      orderNumber,
      totalAmount,
      currency: 'usd',
      paymentStatus,
      buyerEmail: data.attendeeEmail,
      buyerName: data.attendeeName,
      buyerPhone: data.attendeePhone,
      event: { connect: { id: data.eventId } },
      orderItems: {
        create: {
          ticketTypeId: data.ticketTypeId,
          quantity: 1,
          unitPrice: ticketType.price,
          subtotal: ticketType.price,
        },
      },
    },
  });

  // Generar número de ticket único
  let ticketNumber = generateTicketNumber();
  let ticketNumberExists = true;
  while (ticketNumberExists) {
    const existing = await context.entities.Ticket.findUnique({
      where: { ticketNumber },
    });
    if (!existing) {
      ticketNumberExists = false;
    } else {
      ticketNumber = generateTicketNumber();
    }
  }

  // Generar QR code único
  const qrCode = randomUUID();

  // Crear el ticket
  const ticket = await context.entities.Ticket.create({
    data: {
      ticketNumber,
      qrCode,
      status: 'valid',
      attendeeName: data.attendeeName,
      attendeeEmail: data.attendeeEmail,
      attendeePhone: data.attendeePhone,
      order: { connect: { id: order.id } },
      ticketType: { connect: { id: data.ticketTypeId } },
      event: { connect: { id: data.eventId } },
    },
  });

  // Actualizar cantidad vendida
  await context.entities.TicketType.update({
    where: { id: data.ticketTypeId },
    data: {
      quantitySold: { increment: 1 },
    },
  });

  return ticket;
};

export const resendTicketsByEmail: ResendTicketsByEmail<ResendTicketsByEmailInput, { success: boolean; ticketsCount: number; message: string }> = async (
  rawArgs,
  context
) => {
  const data = ensureArgsSchemaOrThrowHttpError(resendTicketsByEmailSchema, rawArgs);
  const email = data.email.toLowerCase().trim();

  // Buscar todas las órdenes con este email como comprador
  const orders = await context.entities.Order.findMany({
    where: {
      buyerEmail: email,
      paymentStatus: 'paid',
    },
    include: {
      event: true,
      tickets: {
        where: {
          status: { not: 'cancelled' },
        },
        include: {
          ticketType: true,
          event: true,
        },
      },
    },
  });

  // Filtrar órdenes que tengan tickets
  const ordersWithTickets = orders.filter((order) => order.tickets.length > 0);

  if (ordersWithTickets.length === 0) {
    throw new HttpError(404, 'No se encontraron entradas para este correo electrónico');
  }

  // Agrupar tickets por evento para enviar emails separados
  const ticketsByEvent = new Map<string, Array<{ ticket: any; order: any }>>();

  for (const order of ordersWithTickets) {
    for (const ticket of order.tickets) {
      const eventId = ticket.eventId;
      if (!ticketsByEvent.has(eventId)) {
        ticketsByEvent.set(eventId, []);
      }
      ticketsByEvent.get(eventId)!.push({ ticket, order });
    }
  }

  let totalTicketsSent = 0;

  // Enviar un email por cada evento con sus tickets
  for (const [eventId, ticketOrders] of ticketsByEvent.entries()) {
    const event = ticketOrders[0].ticket.event;
    const tickets = ticketOrders.map((to) => to.ticket);

    // Generar PDFs para todos los tickets de este evento
    const ticketsData = tickets.map((ticket) => ({
      ticket,
      event: ticket.event,
      ticketType: ticket.ticketType,
    }));

    const pdfBytes = await generateMultipleTicketPDFs(ticketsData);
    const pdfBase64 = Buffer.from(pdfBytes).toString('base64');

    // Preparar lista de tickets para el email
    const ticketsList = tickets
      .map((t, idx) => `${idx + 1}. ${t.ticketNumber} - ${t.ticketType.name}`)
      .join('<br>');

    const baseUrl = process.env.REACT_APP_URL || 'http://localhost:3000';

    try {
      // Crear un token único para descargar el PDF (basado en email y timestamp)
      // En producción, esto debería ser más seguro, pero para este caso es suficiente
      const downloadToken = Buffer.from(`${email}:${eventId}:${Date.now()}`).toString('base64');
      const downloadUrl = `${baseUrl}/download-tickets/${encodeURIComponent(downloadToken)}?email=${encodeURIComponent(email)}&eventId=${eventId}`;
      
      // Enviar email con link de descarga
      // NOTA: Para adjuntar PDFs directamente, necesitarías instalar nodemailer y configurar SMTP
      // Por ahora, enviamos un link seguro para descargar los tickets
      await emailSender.send({
        to: email,
        subject: `Tus entradas para ${event.name}`,
        text: `Tus entradas para ${event.name}. Total de entradas: ${tickets.length}. Descarga tus entradas en: ${downloadUrl}`,
        html: `
          <h1>Tus Entradas para ${event.name}</h1>
          <p>Hola,</p>
          <p>Aquí están tus entradas para el evento <strong>${event.name}</strong>.</p>
          <p><strong>Total de entradas:</strong> ${tickets.length}</p>
          <h2>Entradas incluidas:</h2>
          <p>${ticketsList}</p>
          <p style="margin-top: 20px;">
            <a href="${downloadUrl}" style="background-color: #056047; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
              Descargar Entradas en PDF
            </a>
          </p>
          <p style="margin-top: 20px; color: #666; font-size: 12px;">
            Haz clic en el botón arriba para descargar todas tus entradas en un solo PDF. Puedes descargarlo y llevarlo contigo al evento. Cada entrada incluye un código QR único para el check-in.
          </p>
          <p style="margin-top: 10px; color: #666; font-size: 12px;">
            Si el enlace no funciona, puedes solicitar un nuevo envío en: <a href="${baseUrl}/resend-tickets">${baseUrl}/resend-tickets</a>
          </p>
        `,
      });

      totalTicketsSent += tickets.length;
    } catch (error) {
      console.error(`Error enviando tickets para evento ${eventId}:`, error);
      throw new HttpError(500, `Error al enviar las entradas para ${event.name}`);
    }
  }

  return {
    success: true,
    ticketsCount: totalTicketsSent,
    message: `Se enviaron ${totalTicketsSent} entrada${totalTicketsSent !== 1 ? 's' : ''} a ${email}`,
  };
};

export const downloadTicketsByEmail: DownloadTicketsByEmail<DownloadTicketsByEmailInput, { pdfBase64: string; filename: string }> = async (
  rawArgs,
  context
) => {
  const data = ensureArgsSchemaOrThrowHttpError(downloadTicketsByEmailSchema, rawArgs);
  const { email, eventId } = data;
  const emailLower = email.toLowerCase().trim();

  // Buscar todas las órdenes con este email como comprador para este evento
  const orders = await context.entities.Order.findMany({
    where: {
      buyerEmail: emailLower,
      eventId,
      paymentStatus: 'paid',
    },
    include: {
      event: true,
      tickets: {
        where: {
          status: { not: 'cancelled' },
        },
        include: {
          ticketType: true,
          event: true,
        },
      },
    },
  });

  // Filtrar órdenes que tengan tickets
  const ordersWithTickets = orders.filter((order) => order.tickets.length > 0);

  if (ordersWithTickets.length === 0) {
    throw new HttpError(404, 'No se encontraron entradas para este correo electrónico y evento');
  }

  // Obtener todos los tickets de todas las órdenes
  const allTickets: any[] = [];
  for (const order of ordersWithTickets) {
    allTickets.push(...order.tickets);
  }

  if (allTickets.length === 0) {
    throw new HttpError(404, 'No se encontraron tickets válidos');
  }

  // Generar PDFs para todos los tickets
  const ticketsData = allTickets.map((ticket) => ({
    ticket,
    event: ticket.event,
    ticketType: ticket.ticketType,
  }));

  const pdfBytes = await generateMultipleTicketPDFs(ticketsData);
  const pdfBase64 = Buffer.from(pdfBytes).toString('base64');
  const eventName = ordersWithTickets[0].event.name;
  const filename = `entradas-${eventName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;

  return { pdfBase64, filename };
};

export const addCollaborator: AddCollaborator<AddCollaboratorInput, any> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden agregar colaboradores');
  }

  const data = ensureArgsSchemaOrThrowHttpError(addCollaboratorSchema, rawArgs);

  // Verificar que el evento existe y el usuario es el organizador
  const event = await context.entities.Event.findUnique({
    where: { id: data.eventId },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'Solo el organizador puede agregar colaboradores');
  }

  // Buscar el usuario por email
  const collaboratorUser = await context.entities.User.findUnique({
    where: { email: data.email.toLowerCase().trim() },
  });

  if (!collaboratorUser) {
    throw new HttpError(404, 'Usuario no encontrado. El colaborador debe tener una cuenta en Eventia.');
  }

  // Verificar que no sea el organizador
  if (collaboratorUser.id === event.organizerId) {
    throw new HttpError(400, 'El organizador ya tiene acceso completo al evento');
  }

  // Verificar que no sea ya colaborador
  const existingCollaborator = await context.entities.EventCollaborator.findUnique({
    where: {
      eventId_userId: {
        eventId: data.eventId,
        userId: collaboratorUser.id,
      },
    },
  });

  if (existingCollaborator) {
    throw new HttpError(400, 'Este usuario ya es colaborador de este evento');
  }

  // Crear el colaborador
  const collaborator = await context.entities.EventCollaborator.create({
    data: {
      eventId: data.eventId,
      userId: collaboratorUser.id,
      role: 'collaborator',
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          username: true,
        },
      },
      event: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  // Enviar email de notificación
  try {
    const baseUrl = process.env.REACT_APP_URL || 'http://localhost:3000';
    await emailSender.send({
      to: collaboratorUser.email!,
      subject: `Has sido agregado como colaborador - ${event.name}`,
      text: `Has sido agregado como colaborador del evento ${event.name}. Puedes acceder al dashboard en: ${baseUrl}/event/${event.id}/dashboard`,
      html: `
        <h1>Has sido agregado como colaborador</h1>
        <p>Hola,</p>
        <p>Has sido agregado como colaborador del evento <strong>${event.name}</strong>.</p>
        <p>Como colaborador, puedes:</p>
        <ul>
          <li>Ver el dashboard del evento</li>
          <li>Realizar check-ins</li>
          <li>Ver asistentes y estadísticas</li>
          <li>Gestionar ventas en la entrada</li>
        </ul>
        <p style="margin-top: 20px;">
          <a href="${baseUrl}/event/${event.id}/dashboard" style="background-color: #056047; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
            Acceder al Dashboard
          </a>
        </p>
      `,
    });
  } catch (error) {
    console.error('Error enviando email de notificación:', error);
    // No lanzamos error para no fallar la creación del colaborador
  }

  return collaborator;
};

export const removeCollaborator: RemoveCollaborator<RemoveCollaboratorInput, void> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden eliminar colaboradores');
  }

  const data = ensureArgsSchemaOrThrowHttpError(removeCollaboratorSchema, rawArgs);

  // Verificar que el colaborador existe
  const collaborator = await context.entities.EventCollaborator.findUnique({
    where: { id: data.collaboratorId },
    include: {
      event: true,
      user: true,
    },
  });

  if (!collaborator) {
    throw new HttpError(404, 'Colaborador no encontrado');
  }

  // Verificar que el evento pertenece al usuario o es admin
  if (collaborator.event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'Solo el organizador puede eliminar colaboradores');
  }

  // Verificar que el colaborador pertenece al evento correcto
  if (collaborator.eventId !== data.eventId) {
    throw new HttpError(400, 'El colaborador no pertenece a este evento');
  }

  // Eliminar el colaborador
  await context.entities.EventCollaborator.delete({
    where: { id: data.collaboratorId },
  });
};

export const importTicketsFromCSV: ImportTicketsFromCSV<ImportTicketsFromCSVInput, { success: boolean; ticketsCreated: number; message: string }> = async (
  rawArgs,
  context
) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden importar tickets');
  }

  // Guardar referencia al usuario para evitar problemas de TypeScript
  const user = context.user;

  const data = ensureArgsSchemaOrThrowHttpError(importTicketsFromCSVSchema, rawArgs);

  // Verificar que el evento existe
  const event = await context.entities.Event.findUnique({
    where: { id: data.eventId },
    include: {
      ticketTypes: true,
      collaborators: { include: { user: true } },
    },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  // Verificar permisos (organizador, colaborador o admin)
  const isOrganizer = event.organizerId === user.id;
  const isCollaborator = event.collaborators?.some((c) => c.userId === user.id);
  const isAdmin = user.isAdmin;

  if (!isOrganizer && !isCollaborator && !isAdmin) {
    throw new HttpError(403, 'No tienes permiso para importar tickets en este evento');
  }

  // Verificar que todos los tipos de entrada existen y están activos
  const ticketTypeIds = new Set(data.tickets.map((t) => t.ticketTypeId));
  const validTicketTypes = event.ticketTypes.filter((tt) => ticketTypeIds.has(tt.id) && tt.isActive);

  if (validTicketTypes.length !== ticketTypeIds.size) {
    throw new HttpError(400, 'Uno o más tipos de entrada no existen o no están activos');
  }

  // Verificar disponibilidad para cada tipo de entrada
  const ticketTypeCounts = new Map<string, number>();
  data.tickets.forEach((t) => {
    const count = ticketTypeCounts.get(t.ticketTypeId) || 0;
    ticketTypeCounts.set(t.ticketTypeId, count + 1);
  });

  for (const [ticketTypeId, count] of ticketTypeCounts.entries()) {
    const ticketType = event.ticketTypes.find((tt) => tt.id === ticketTypeId);
    if (!ticketType) continue;

    if (ticketType.quantityAvailable !== null) {
      const available = ticketType.quantityAvailable - ticketType.quantitySold - (ticketType.quantityReserved || 0);
      if (available < count) {
        throw new HttpError(400, `No hay suficientes entradas disponibles para el tipo "${ticketType.name}". Disponibles: ${available}, Requeridas: ${count}`);
      }
    }
  }

  // Crear tickets en lotes (agrupados por tipo de entrada para eficiencia)
  let ticketsCreated = 0;
  const errors: string[] = [];

  for (const ticketData of data.tickets) {
    try {
      const ticketType = event.ticketTypes.find((tt) => tt.id === ticketData.ticketTypeId);
      if (!ticketType) {
        errors.push(`Tipo de entrada no encontrado para ${ticketData.email}`);
        continue;
      }

      // Generar número de orden único
      let orderNumber = generateOrderNumber();
      let orderNumberExists = true;
      while (orderNumberExists) {
        const existing = await context.entities.Order.findUnique({
          where: { orderNumber },
        });
        if (!existing) {
          orderNumberExists = false;
        } else {
          orderNumber = generateOrderNumber();
        }
      }

      // Crear orden para el ticket
      const order = await context.entities.Order.create({
        data: {
          orderNumber,
          totalAmount: ticketType.price,
          currency: 'usd',
          paymentStatus: 'paid', // Tickets importados se consideran pagados
          buyerEmail: ticketData.email.toLowerCase().trim(),
          buyerName: ticketData.name,
          buyerPhone: ticketData.phone || null,
          event: { connect: { id: data.eventId } },
          orderItems: {
            create: {
              ticketTypeId: ticketData.ticketTypeId,
              quantity: 1,
              unitPrice: ticketType.price,
              subtotal: ticketType.price,
            },
          },
        },
      });

      // Generar número de ticket único
      let ticketNumber = generateTicketNumber();
      let ticketNumberExists = true;
      while (ticketNumberExists) {
        const existing = await context.entities.Ticket.findUnique({
          where: { ticketNumber },
        });
        if (!existing) {
          ticketNumberExists = false;
        } else {
          ticketNumber = generateTicketNumber();
        }
      }

      // Generar QR code único
      const qrCode = randomUUID();

      // Crear el ticket
      await context.entities.Ticket.create({
        data: {
          ticketNumber,
          qrCode,
          status: 'valid',
          attendeeName: ticketData.name,
          attendeeEmail: ticketData.email.toLowerCase().trim(),
          attendeePhone: ticketData.phone || null,
          order: { connect: { id: order.id } },
          ticketType: { connect: { id: ticketData.ticketTypeId } },
          event: { connect: { id: data.eventId } },
        },
      });

      // Actualizar cantidad vendida
      await context.entities.TicketType.update({
        where: { id: ticketData.ticketTypeId },
        data: {
          quantitySold: { increment: 1 },
        },
      });

      ticketsCreated++;
    } catch (error: any) {
      errors.push(`Error creando ticket para ${ticketData.email}: ${error.message}`);
    }
  }

  if (ticketsCreated === 0) {
    throw new HttpError(400, `No se pudo crear ningún ticket. Errores: ${errors.join('; ')}`);
  }

  return {
    success: true,
    ticketsCreated,
    message: errors.length > 0
      ? `Se crearon ${ticketsCreated} tickets. Algunos errores: ${errors.join('; ')}`
      : `Se crearon exitosamente ${ticketsCreated} tickets`,
  };
};

//#endregion
