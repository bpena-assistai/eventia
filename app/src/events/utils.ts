/**
 * Utilidades para la gestión de eventos
 */

/**
 * Genera un slug URL-friendly a partir de un nombre
 */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Eliminar caracteres especiales
    .replace(/[\s_-]+/g, '-') // Reemplazar espacios y guiones bajos con guiones
    .replace(/^-+|-+$/g, ''); // Eliminar guiones al inicio y final
}

/**
 * Genera un slug único añadiendo un sufijo numérico si es necesario
 */
export async function generateUniqueSlug(
  baseSlug: string,
  checkExists: (slug: string) => Promise<boolean>,
  maxAttempts: number = 10
): Promise<string> {
  let slug = baseSlug;
  let attempt = 0;

  while (await checkExists(slug) && attempt < maxAttempts) {
    attempt++;
    slug = `${baseSlug}-${attempt}`;
  }

  if (attempt >= maxAttempts) {
    // Si aún no es único, añadir timestamp
    slug = `${baseSlug}-${Date.now()}`;
  }

  return slug;
}

/**
 * Genera un número de orden legible (e.g., "ORD-2024-001")
 */
export function generateOrderNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD-${year}${month}${day}-${random}`;
}

/**
 * Genera un número de ticket legible (e.g., "TKT-2024-001")
 */
export function generateTicketNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `TKT-${year}${month}${day}-${random}`;
}

/**
 * Valida que una fecha de inicio sea anterior a la fecha de fin
 */
export function validateEventDates(startDate: Date, endDate?: Date | null): boolean {
  if (!endDate) return true;
  return startDate < endDate;
}

/**
 * Valida que una fecha esté dentro de una ventana de tiempo
 */
export function isDateInWindow(date: Date, startDate?: Date | null, endDate?: Date | null): boolean {
  if (startDate && date < startDate) return false;
  if (endDate && date > endDate) return false;
  return true;
}

/**
 * Calcula el total de una orden basado en los items
 */
export function calculateOrderTotal(items: Array<{ quantity: number; unitPrice: number }>): number {
  return items.reduce((total, item) => total + item.quantity * item.unitPrice, 0);
}

/**
 * Convierte centavos a formato legible (e.g., 1000 -> "$10.00")
 */
export function formatPrice(cents: number, currency: string = 'usd'): string {
  const amount = cents / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount);
}

/**
 * Valida disponibilidad de entradas
 */
export async function checkTicketAvailability(
  ticketType: any,
  requestedQuantity: number,
  entities: any
): Promise<{ available: boolean; availableCount: number; message?: string }> {
  const { quantityAvailable, quantitySold, quantityReserved } = ticketType;

  if (quantityAvailable === null) {
    // Ilimitado
    return { available: true, availableCount: Infinity };
  }

  const availableCount = quantityAvailable - quantitySold - quantityReserved;
  const isAvailable = availableCount >= requestedQuantity;

  if (!isAvailable) {
    return {
      available: false,
      availableCount: Math.max(0, availableCount),
      message: `Solo hay ${availableCount} entradas disponibles. Solicitaste ${requestedQuantity}.`,
    };
  }

  return {
    available: true,
    availableCount: Math.max(0, availableCount),
  };
}

/**
 * Libera reservas expiradas de tipos de entrada
 * Las reservas expiran después de 15 minutos
 */
export async function releaseExpiredReservations(
  ticketTypeId: string,
  entities: any
): Promise<{ released: number }> {
  const RESERVATION_TIMEOUT_MINUTES = 15;
  const expirationTime = new Date(Date.now() - RESERVATION_TIMEOUT_MINUTES * 60 * 1000);

  // Buscar órdenes pendientes con reservas que expiraron
  const expiredOrders = await entities.Order.findMany({
    where: {
      paymentStatus: 'pending',
      createdAt: { lt: expirationTime },
      orderItems: {
        some: {
          ticketTypeId,
        },
      },
    },
    include: {
      orderItems: {
        where: {
          ticketTypeId,
        },
      },
    },
  });

  let totalReleased = 0;

  for (const order of expiredOrders) {
    for (const orderItem of order.orderItems) {
      // Liberar las reservas
      await entities.TicketType.update({
        where: { id: ticketTypeId },
        data: {
          quantityReserved: {
            decrement: orderItem.quantity,
          },
        },
      });
      totalReleased += orderItem.quantity;
    }
  }

  return { released: totalReleased };
}

