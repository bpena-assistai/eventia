/**
 * Queries (Lecturas) para la gestión de eventos
 */
import type { Event, Order, Ticket, TicketType } from 'wasp/entities';
import { HttpError } from 'wasp/server';
import type {
  GetOrganizerEvents,
  GetEventDashboard,
  GetEventAttendees,
  GetPublicEvent,
  CheckTicketAvailability,
  GetUserTickets,
  GetUserOrder,
  GetOrganizerDashboard,
} from 'wasp/server/operations';
import { ensureArgsSchemaOrThrowHttpError } from '../server/validation';
import {
  getOrganizerEventsFiltersSchema,
  getEventAttendeesFiltersSchema,
  getUserTicketsFiltersSchema,
  searchEventTicketsSchema,
  type GetOrganizerEventsFilters,
  type GetEventAttendeesFilters,
  type GetUserTicketsFilters,
  type SearchEventTicketsInput,
} from './validation';

//#region Organizer Queries

export const getOrganizerEvents: GetOrganizerEvents<GetOrganizerEventsFilters | void, Event[]> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden realizar esta operación');
  }

  const filters = rawArgs ? ensureArgsSchemaOrThrowHttpError(getOrganizerEventsFiltersSchema, rawArgs) : {};

  const where: any = {
    organizerId: context.user.id,
  };

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.startDateFrom || filters.startDateTo) {
    where.startDate = {};
    if (filters.startDateFrom) {
      where.startDate.gte = filters.startDateFrom;
    }
    if (filters.startDateTo) {
      where.startDate.lte = filters.startDateTo;
    }
  }

  const events = await context.entities.Event.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return events;
};

export const getOrganizerDashboard: GetOrganizerDashboard<void, any> = async (_args, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden ver el dashboard');
  }

  // Obtener todos los eventos del organizador con sus relaciones
  const events = await context.entities.Event.findMany({
    where: { organizerId: context.user.id },
    include: {
      ticketTypes: true,
      orders: {
        where: { paymentStatus: 'paid' },
        include: {
          orderItems: {
            include: {
              ticketType: true,
            },
          },
        },
      },
      tickets: {
        where: {
          status: { not: 'cancelled' },
        },
      },
    },
  });

  // Calcular estadísticas generales
  const totalEvents = events.length;
  const publishedEvents = events.filter((e) => e.status === 'published').length;
  const draftEvents = events.filter((e) => e.status === 'draft').length;
  const completedEvents = events.filter((e) => e.status === 'completed').length;

  // Calcular ingresos totales
  const totalRevenue = events.reduce((sum, event) => {
    return sum + event.orders.reduce((orderSum, order) => orderSum + order.totalAmount, 0);
  }, 0);

  // Calcular tickets vendidos
  const totalTicketsSold = events.reduce((sum, event) => sum + event.tickets.length, 0);

  // Calcular tickets usados
  const totalTicketsUsed = events.reduce((sum, event) => {
    return sum + event.tickets.filter((ticket) => ticket.status === 'used').length;
  }, 0);

  // Eventos recientes (últimos 5)
  const recentEvents = events
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map((event) => ({
      id: event.id,
      name: event.name,
      status: event.status,
      startDate: event.startDate,
      slug: event.slug,
      ticketsSold: event.tickets.length,
      revenue: event.orders.reduce((sum, order) => sum + order.totalAmount, 0),
    }));

  // Próximos eventos (próximos 5)
  const upcomingEvents = events
    .filter((event) => new Date(event.startDate) > new Date() && event.status === 'published')
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 5)
    .map((event) => ({
      id: event.id,
      name: event.name,
      startDate: event.startDate,
      slug: event.slug,
      ticketsSold: event.tickets.length,
      revenue: event.orders.reduce((sum, order) => sum + order.totalAmount, 0),
    }));

  return {
    stats: {
      totalEvents,
      publishedEvents,
      draftEvents,
      completedEvents,
      totalRevenue,
      totalTicketsSold,
      totalTicketsUsed,
    },
    recentEvents,
    upcomingEvents,
  };
};

export const getEventDashboard: GetEventDashboard<{ eventId: string }, any> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden ver el dashboard');
  }

  const { eventId } = rawArgs;

  // Verificar que el usuario es el organizador
  const event = await context.entities.Event.findUnique({
    where: { id: eventId },
    include: {
      ticketTypes: true,
      orders: {
        include: {
          orderItems: {
            include: {
              ticketType: true,
            },
          },
        },
      },
      tickets: {
        include: {
          ticketType: true,
          owner: true,
        },
      },
    },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  // Verificar que el usuario es el organizador o es colaborador
  const isOrganizer = event.organizerId === context.user.id;
  let isCollaborator = false;
  
  try {
    const collaborator = await (context.entities as any).EventCollaborator?.findUnique({
      where: {
        eventId_userId: {
          eventId,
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
    throw new HttpError(403, 'No tienes permiso para ver este dashboard');
  }

  // Calcular estadísticas
  const totalRevenue = event.orders
    .filter((order) => order.paymentStatus === 'paid')
    .reduce((sum, order) => sum + order.totalAmount, 0);

  const totalTicketsSold = event.tickets.length;
  const totalTicketsUsed = event.tickets.filter((ticket) => ticket.status === 'used').length;

  const revenueByTicketType = event.ticketTypes.map((ticketType) => {
    const ordersForType = event.orders.filter((order) =>
      order.orderItems.some((item) => item.ticketTypeId === ticketType.id && order.paymentStatus === 'paid')
    );
    const revenue = ordersForType.reduce((sum, order) => {
      const itemsForType = order.orderItems.filter((item) => item.ticketTypeId === ticketType.id);
      return sum + itemsForType.reduce((itemSum, item) => itemSum + item.subtotal, 0);
    }, 0);
    const sold = event.tickets.filter((ticket) => ticket.ticketTypeId === ticketType.id && (ticket.status === 'valid' || ticket.status === 'used'))
      .length;

    return {
      ticketTypeId: ticketType.id,
      ticketTypeName: ticketType.name,
      revenue,
      sold,
      available: ticketType.quantityAvailable,
    };
  });

  // Ventas por fecha
  const salesByDateObj = event.orders
    .filter((order) => order.paymentStatus === 'paid')
    .reduce((acc, order) => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { date, count: 0, revenue: 0 };
      }
      acc[date].count += 1;
      acc[date].revenue += order.totalAmount;
      return acc;
    }, {} as Record<string, { date: string; count: number; revenue: number }>);

  // Convertir salesByDate a array
  const salesByDate = Object.values(salesByDateObj);

  // Calcular órdenes
  const paidOrders = event.orders.filter((order) => order.paymentStatus === 'paid').length;
  const totalOrders = event.orders.length;

  return {
    event,
    stats: {
      totalRevenue,
      totalTicketsSold,
      totalTicketsUsed,
      paidOrders,
      totalOrders,
    },
    revenueByTicketType,
    salesByDate,
  };
};

export const getEventAttendees: GetEventAttendees<GetEventAttendeesFilters, any> = async (rawArgs, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden ver asistentes');
  }

  const filters = ensureArgsSchemaOrThrowHttpError(getEventAttendeesFiltersSchema, rawArgs);
  const { eventId } = filters;

  // Verificar que el usuario es el organizador
  const event = await context.entities.Event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id) {
    throw new HttpError(403, 'No tienes permiso para ver los asistentes de este evento');
  }

  const where: any = {
    eventId,
  };

  // Aplicar filtro de status
  if (filters.status) {
    where.status = filters.status;
  } else {
    // Por defecto, excluir cancelados
    where.status = { not: 'cancelled' };
  }

  if (filters.search) {
    where.OR = [
      { attendeeName: { contains: filters.search, mode: 'insensitive' } },
      { attendeeEmail: { contains: filters.search, mode: 'insensitive' } },
      { ticketNumber: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.ticketTypeId) {
    where.ticketTypeId = filters.ticketTypeId;
  }

  const limit = filters.pageSize || 20;
  const offset = ((filters.page || 1) - 1) * limit;

  // Obtener tickets y total en paralelo
  const [tickets, total] = await Promise.all([
    context.entities.Ticket.findMany({
      where,
      include: {
        ticketType: true,
        owner: true,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    context.entities.Ticket.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    tickets: tickets.map((ticket) => ({
      id: ticket.id,
      ticketNumber: ticket.ticketNumber,
      attendeeName: ticket.attendeeName || 'Invitado',
      attendeeEmail: ticket.attendeeEmail || '',
      ticketType: {
        id: ticket.ticketType.id,
        name: ticket.ticketType.name,
      },
      owner: ticket.owner ? {
        id: ticket.owner.id,
        email: ticket.owner.email,
        username: ticket.owner.username,
      } : null,
      status: ticket.status,
      checkedInAt: ticket.checkedInAt,
      createdAt: ticket.createdAt,
    })),
    pagination: {
      page: filters.page || 1,
      pageSize: limit,
      total,
      totalPages,
    },
  };
};

export const exportEventAttendees = async (
  rawArgs: { eventId: string; format?: 'csv' | 'excel' },
  context: any
): Promise<string> => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden exportar asistentes');
  }

  const { eventId, format = 'csv' } = rawArgs;

  // Verificar que el usuario es el organizador
  const event = await context.entities.Event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para exportar asistentes de este evento');
  }

  // Obtener todos los tickets del evento
  const tickets = await context.entities.Ticket.findMany({
    where: {
      eventId,
      status: { not: 'cancelled' },
    },
    include: {
      ticketType: true,
      owner: true,
      checkIns: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          staff: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Generar CSV
  const headers = [
    'Ticket Number',
    'Attendee Name',
    'Attendee Email',
    'Attendee Phone',
    'Ticket Type',
    'Status',
    'Checked In',
    'Check-in Time',
    'Check-in Staff',
    'Purchase Date',
    'Order Number',
  ];

  const rows = tickets.map((ticket: any) => {
    const checkIn = ticket.checkIns[0];
    return [
      ticket.ticketNumber,
      ticket.attendeeName || ticket.owner?.email || 'N/A',
      ticket.attendeeEmail || ticket.owner?.email || 'N/A',
      ticket.attendeePhone || 'N/A',
      ticket.ticketType.name,
      ticket.status,
      ticket.status === 'used' ? 'Yes' : 'No',
      checkIn?.createdAt ? new Date(checkIn.createdAt).toISOString() : 'N/A',
      checkIn?.staff?.email || 'N/A',
      ticket.createdAt ? new Date(ticket.createdAt).toISOString() : 'N/A',
      ticket.orderId || 'N/A',
    ];
  });

  // Crear contenido CSV
  const csvContent = [
    headers.join(','),
    ...rows.map((row: any[]) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  // Si es Excel, agregar BOM para UTF-8
  if (format === 'excel') {
    return '\uFEFF' + csvContent;
  }

  return csvContent;
};

//#endregion

//#region Public Queries

export const getPublicEvent: GetPublicEvent<{ slug: string }, Event & { ticketTypes: TicketType[] }> = async (rawArgs, context) => {
  const { slug } = rawArgs;

  const event = await context.entities.Event.findUnique({
    where: { slug },
    include: {
      ticketTypes: {
        where: {
          isActive: true,
          OR: [
            // Sin fechas de venta definidas
            {
              saleStartDate: null,
              saleEndDate: null,
            },
            // Con fechas de venta válidas
            {
              AND: [
                {
                  OR: [
                    { saleStartDate: null },
                    { saleStartDate: { lte: new Date() } },
                  ],
                },
                {
                  OR: [
                    { saleEndDate: null },
                    { saleEndDate: { gte: new Date() } },
                  ],
                },
              ],
            },
          ],
        },
        orderBy: { price: 'asc' },
      },
    },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.status !== 'published') {
    throw new HttpError(404, 'Este evento no está publicado. Solo los eventos publicados son visibles.');
  }

  if (!event.isPublic) {
    throw new HttpError(404, 'Este evento no es público.');
  }

  return event;
};

export const checkTicketAvailability: CheckTicketAvailability<{ eventId: string; ticketTypeId: string; quantity: number }, boolean> = async (
  rawArgs,
  context
) => {
  const { eventId, ticketTypeId, quantity } = rawArgs;

  const ticketType = await context.entities.TicketType.findUnique({
    where: { id: ticketTypeId, eventId: eventId },
  });

  if (!ticketType || !ticketType.isActive) {
    return false;
  }

  if (ticketType.quantityAvailable === null) {
    return true; // Ilimitado
  }

  const available = ticketType.quantityAvailable - ticketType.quantitySold - ticketType.quantityReserved;
  return available >= quantity;
};

//#endregion

//#region User Queries

export const getUserTickets: GetUserTickets<void, (Ticket & { event: Event; ticketType: TicketType })[]> = async (_args, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden ver sus entradas');
  }

  const tickets = await context.entities.Ticket.findMany({
    where: { ownerId: context.user.id },
    include: {
      event: true,
      ticketType: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return tickets;
};

export const getUserOrder: GetUserOrder<{ orderId: string }, any> = async (rawArgs, context) => {
  const { orderId } = rawArgs;

  const order = await context.entities.Order.findUnique({
    where: { id: orderId },
    include: {
      event: true,
      orderItems: {
        include: {
          ticketType: true,
        },
      },
      tickets: {
        include: {
          ticketType: true,
        },
      },
    },
  });

  if (!order) {
    throw new HttpError(404, 'Orden no encontrada');
  }

  // Si el usuario está autenticado, verificar que es el dueño
  if (context.user && order.buyerId && order.buyerId !== context.user.id) {
    throw new HttpError(403, 'No tienes permiso para ver esta orden');
  }

  return order;
};

export const searchEventTickets = async (rawArgs: SearchEventTicketsInput, context: any): Promise<(Ticket & { ticketType: TicketType; order: Order })[]> => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden realizar esta operación');
  }

  const data = ensureArgsSchemaOrThrowHttpError(searchEventTicketsSchema, rawArgs);

  // Verificar que el evento existe y el usuario tiene permisos
  const event = await context.entities.Event.findUnique({
    where: { id: data.eventId },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para buscar tickets de este evento');
  }

  // Buscar tickets que coincidan con el término de búsqueda
  // Buscar en: ticketNumber, attendeeName, attendeeEmail, attendeePhone
  const searchTerm = data.search.trim();
  
  const tickets = await context.entities.Ticket.findMany({
    where: {
      eventId: data.eventId,
      OR: [
        { ticketNumber: { contains: searchTerm, mode: 'insensitive' } },
        { attendeeName: { contains: searchTerm, mode: 'insensitive' } },
        { attendeeEmail: { contains: searchTerm, mode: 'insensitive' } },
        { attendeePhone: { contains: searchTerm, mode: 'insensitive' } },
      ],
    },
    include: {
      ticketType: true,
      order: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 50, // Limitar a 50 resultados
  });

  return tickets;
};

export const getCheckInHistory = async (rawArgs: { eventId: string; limit?: number }, context: any) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden ver el historial de check-ins');
  }

  const { eventId, limit = 50 } = rawArgs;

  // Verificar que el evento existe y el usuario tiene permisos
  const event = await context.entities.Event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para ver el historial de check-ins de este evento');
  }

  // Obtener check-ins del evento
  const checkIns = await context.entities.CheckIn.findMany({
    where: {
      ticket: {
        eventId,
      },
    },
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      ticket: {
        include: {
          ticketType: {
            select: {
              id: true,
              name: true,
            },
          },
          owner: {
            select: {
              id: true,
              email: true,
              username: true,
            },
          },
        },
      },
      staff: {
        select: {
          id: true,
          email: true,
          username: true,
        },
      },
    },
  });

  return checkIns;
};

export const getCheckInStats = async (rawArgs: { eventId: string }, context: any) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden ver estadísticas de check-in');
  }

  const { eventId } = rawArgs;

  // Verificar que el evento existe y el usuario tiene permisos
  const event = await context.entities.Event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para ver las estadísticas de este evento');
  }

  // Obtener estadísticas
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalCheckedIn, checkedInToday, totalTickets, totalCheckIns] = await Promise.all([
    context.entities.Ticket.count({
      where: {
        eventId,
        status: 'used',
      },
    }),
    context.entities.CheckIn.count({
      where: {
        ticket: {
          eventId,
        },
        createdAt: {
          gte: today,
        },
      },
    }),
    context.entities.Ticket.count({
      where: {
        eventId,
        status: { not: 'cancelled' },
      },
    }),
    context.entities.CheckIn.count({
      where: {
        ticket: {
          eventId,
        },
      },
    }),
  ]);

  const pendingCheckIns = totalTickets - totalCheckedIn;
  const invalidCheckIns = totalCheckIns - totalCheckedIn; // Intentos inválidos

  return {
    totalCheckedIn,
    checkedInToday,
    totalTickets,
    pendingCheckIns,
    totalCheckIns,
    invalidCheckIns,
    checkInRate: totalTickets > 0 ? (totalCheckedIn / totalTickets) * 100 : 0,
  };
};

export const getTicketsByEmail = async (rawArgs: { email: string }, context: any) => {
  const { email } = rawArgs;

  // Buscar todas las órdenes con este email como comprador
  const orders = await context.entities.Order.findMany({
    where: {
      buyerEmail: email.toLowerCase().trim(),
      paymentStatus: 'paid', // Solo órdenes pagadas
    },
    include: {
      event: {
        select: {
          id: true,
          name: true,
          slug: true,
          startDate: true,
        },
      },
      tickets: {
        where: {
          status: { not: 'cancelled' }, // Solo tickets válidos
        },
        include: {
          ticketType: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Filtrar órdenes que tengan tickets
  const ordersWithTickets = orders.filter((order: any) => order.tickets.length > 0);

  return ordersWithTickets;
};

export const getEventCollaborators = async (rawArgs: { eventId: string }, context: any) => {
  if (!context.user) {
    throw new HttpError(401, 'Solo usuarios autenticados pueden ver colaboradores');
  }

  const { eventId } = rawArgs;

  // Verificar que el evento existe y el usuario tiene permiso
  const event = await context.entities.Event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }

  // Verificar que el usuario es el organizador o es colaborador
  const isOrganizer = event.organizerId === context.user.id;
  const isCollaborator = await context.entities.EventCollaborator.findUnique({
    where: {
      eventId_userId: {
        eventId,
        userId: context.user.id,
      },
    },
  });

  if (!isOrganizer && !isCollaborator && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso para ver los colaboradores de este evento');
  }

  // Obtener todos los colaboradores
  const collaborators = await context.entities.EventCollaborator.findMany({
    where: { eventId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          username: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return collaborators;
};

//#endregion
