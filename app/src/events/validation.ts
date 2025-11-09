/**
 * Schemas Zod para validación de datos de eventos
 */
import * as z from 'zod';

// Event Status
export const EventStatus = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
} as const;

// Ticket Status
export const TicketStatus = {
  VALID: 'valid',
  USED: 'used',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
} as const;

// Payment Status
export const PaymentStatus = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  PARTIALLY_REFUNDED: 'partially_refunded',
} as const;

// Schema para crear un evento
export const createEventSchema = z.object({
  name: z.string().min(1, 'El nombre del evento es requerido').max(200),
  description: z.string().optional(),
  shortDescription: z.string().max(500).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional().nullable(),
  timezone: z.string().default('UTC'),
  isOnline: z.boolean().default(false),
  locationName: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  onlineUrl: z.string().url().optional().nullable(),
  flyerUrl: z.string().url().optional().nullable(),
  bannerUrl: z.string().url().optional().nullable(),
  galleryUrls: z.array(z.string().url()).default([]),
  status: z.enum([EventStatus.DRAFT, EventStatus.PUBLISHED, EventStatus.CANCELLED, EventStatus.COMPLETED]).default(EventStatus.DRAFT),
  isPublic: z.boolean().default(true),
  requireRegistration: z.boolean().default(false),
  maxCapacity: z.number().int().positive().optional().nullable(),
  tags: z.array(z.string()).default([]),
  category: z.string().optional().nullable(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

// Schema para actualizar un evento
export const updateEventSchema = createEventSchema.partial().extend({
  id: z.string().uuid(),
});

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

// Schema para crear un tipo de entrada
export const createTicketTypeSchema = z.object({
  eventId: z.string().uuid(),
  name: z.string().min(1, 'El nombre del tipo de entrada es requerido').max(100),
  description: z.string().optional().nullable(),
  price: z.number().int().min(0, 'El precio no puede ser negativo').default(0),
  quantityAvailable: z.number().int().positive().optional().nullable(),
  saleStartDate: z.coerce.date().optional().nullable(),
  saleEndDate: z.coerce.date().optional().nullable(),
  maxPerOrder: z.number().int().positive().optional().nullable(),
  minPerOrder: z.number().int().min(1).default(1),
  isActive: z.boolean().default(true),
});

export type CreateTicketTypeInput = z.infer<typeof createTicketTypeSchema>;

// Schema para actualizar un tipo de entrada
export const updateTicketTypeSchema = createTicketTypeSchema.partial().extend({
  id: z.string().uuid(),
});

export type UpdateTicketTypeInput = z.infer<typeof updateTicketTypeSchema>;

// Schema para crear una orden de compra
export const createPurchaseOrderSchema = z.object({
  eventId: z.string().uuid(),
  ticketTypes: z.array(
    z.object({
      ticketTypeId: z.string().uuid(),
      quantity: z.number().int().min(1, 'La cantidad debe ser al menos 1'),
    })
  ).min(1, 'Debe seleccionar al menos un tipo de entrada'),
  buyerEmail: z.string().email('Email inválido'),
  buyerName: z.string().optional().nullable(),
  buyerPhone: z.string().optional().nullable(),
});

export type CreatePurchaseOrderInput = z.infer<typeof createPurchaseOrderSchema>;

// Schema para verificar un ticket QR
export const verifyTicketQRSchema = z.object({
  qrCode: z.string().uuid('Código QR inválido'),
  eventId: z.string().uuid(),
  location: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  deviceInfo: z.string().optional().nullable(),
});

export type VerifyTicketQRInput = z.infer<typeof verifyTicketQRSchema>;

// Schema para filtros de eventos del organizador
export const getOrganizerEventsFiltersSchema = z.object({
  status: z.enum([EventStatus.DRAFT, EventStatus.PUBLISHED, EventStatus.CANCELLED, EventStatus.COMPLETED]).optional(),
  search: z.string().optional(),
  startDateFrom: z.coerce.date().optional(),
  startDateTo: z.coerce.date().optional(),
});

export type GetOrganizerEventsFilters = z.infer<typeof getOrganizerEventsFiltersSchema>;

// Schema para filtros de asistentes
export const getEventAttendeesFiltersSchema = z.object({
  eventId: z.string().uuid(),
  search: z.string().optional(),
  ticketTypeId: z.string().uuid().optional(),
  status: z.enum([TicketStatus.VALID, TicketStatus.USED, TicketStatus.CANCELLED, TicketStatus.REFUNDED]).optional(),
  checkedIn: z.boolean().optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});

export type GetEventAttendeesFilters = z.infer<typeof getEventAttendeesFiltersSchema>;

// Schema para filtros de tickets del usuario
export const getUserTicketsFiltersSchema = z.object({
  eventId: z.string().uuid().optional(),
  status: z.enum([TicketStatus.VALID, TicketStatus.USED, TicketStatus.CANCELLED, TicketStatus.REFUNDED]).optional(),
});

export type GetUserTicketsFilters = z.infer<typeof getUserTicketsFiltersSchema>;

// Schema para procesar reembolso
export const refundOrderSchema = z.object({
  orderId: z.string().uuid(),
  partialAmount: z.number().int().min(1).optional().nullable(),
  reason: z.string().optional().nullable(),
});

export type RefundOrderInput = z.infer<typeof refundOrderSchema>;

// Schema para crear ticket en la puerta
export const createTicketAtDoorSchema = z.object({
  eventId: z.string().uuid(),
  ticketTypeId: z.string().uuid(),
  attendeeName: z.string().min(1, 'El nombre es requerido'),
  attendeeEmail: z.string().email('Email inválido'),
  attendeePhone: z.string().optional().nullable(),
  paymentMethod: z.enum(['cash', 'card']),
  paymentReference: z.string().optional().nullable(),
}).refine((data) => {
  // Si es pago con tarjeta, la referencia es obligatoria
  if (data.paymentMethod === 'card' && !data.paymentReference) {
    return false;
  }
  return true;
}, {
  message: 'El número de referencia de pago es obligatorio para pagos con tarjeta',
  path: ['paymentReference'],
});

export type CreateTicketAtDoorInput = z.infer<typeof createTicketAtDoorSchema>;

// Schema para búsqueda de tickets
export const searchEventTicketsSchema = z.object({
  eventId: z.string().uuid(),
  search: z.string().min(1, 'El término de búsqueda es requerido'),
});

export type SearchEventTicketsInput = z.infer<typeof searchEventTicketsSchema>;

// Schema para reenviar tickets por email
export const resendTicketsByEmailSchema = z.object({
  email: z.string().email('Email inválido'),
});

export type ResendTicketsByEmailInput = z.infer<typeof resendTicketsByEmailSchema>;

// Schema para descargar tickets por email
export const downloadTicketsByEmailSchema = z.object({
  email: z.string().email('Email inválido'),
  eventId: z.string().uuid(),
});

export type DownloadTicketsByEmailInput = z.infer<typeof downloadTicketsByEmailSchema>;

// Schema para agregar colaborador
export const addCollaboratorSchema = z.object({
  eventId: z.string().uuid(),
  email: z.string().email('Email inválido'),
});

export type AddCollaboratorInput = z.infer<typeof addCollaboratorSchema>;

// Schema para eliminar colaborador
export const removeCollaboratorSchema = z.object({
  eventId: z.string().uuid(),
  collaboratorId: z.string().uuid(),
});

export type RemoveCollaboratorInput = z.infer<typeof removeCollaboratorSchema>;

// Schema para importar tickets desde CSV
export const csvTicketRowSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional().nullable(),
  ticketTypeId: z.string().uuid('Tipo de entrada inválido'),
});

export const importTicketsFromCSVSchema = z.object({
  eventId: z.string().uuid(),
  tickets: z.array(csvTicketRowSchema).min(1, 'Debe haber al menos un ticket para importar'),
});

export type ImportTicketsFromCSVInput = z.infer<typeof importTicketsFromCSVSchema>;
export type CSVTicketRow = z.infer<typeof csvTicketRowSchema>;

