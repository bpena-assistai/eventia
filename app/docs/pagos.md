# Pagos y Órdenes

## ¿Qué hace esta sección?

El módulo de pagos gestiona todo el proceso de compra de entradas, desde la creación de la orden hasta el procesamiento del pago con Stripe, incluyendo reembolsos y órdenes gratuitas.

## Funcionalidades Principales

- ✅ **Procesamiento de pagos** - Integración completa con Stripe
- ✅ **Órdenes gratuitas** - Procesar entradas sin pago
- ✅ **Reservas temporales** - Reservar tickets durante el checkout
- ✅ **Reembolsos** - Reembolsos completos y parciales
- ✅ **Webhooks de Stripe** - Confirmación automática de pagos
- ✅ **Venta en puerta** - Crear tickets con pago en efectivo/tarjeta

## Modelos de Base de Datos

### Order

```prisma
model Order {
  id                String      @id @default(uuid())
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt
  
  buyerId           String?     // null si compra sin cuenta
  buyer             User?       @relation("OrderBuyer", ...)
  eventId           String
  event             Event       @relation(...)
  
  orderNumber       String      @unique // "ORD-2024-001"
  
  totalAmount       Int         // En centavos
  currency          String      @default("usd")
  
  paymentStatus     String      @default("pending") 
  // 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
  
  stripeSessionId   String?     @unique
  stripePaymentIntentId String?
  
  buyerEmail        String
  buyerName         String?
  buyerPhone        String?
  
  orderItems        OrderItem[]
  tickets           Ticket[]
}
```

### OrderItem

```prisma
model OrderItem {
  id                String      @id @default(uuid())
  createdAt         DateTime    @default(now())
  
  orderId           String
  order             Order       @relation(...)
  ticketTypeId      String
  ticketType        TicketType  @relation(...)
  
  quantity          Int
  unitPrice         Int         // Precio al momento de la compra
  subtotal          Int         // quantity * unitPrice
}
```

## Operaciones Principales

### Queries

- `getUserOrder` - Obtener orden por ID (público si buyerId es null)
- `checkTicketAvailability` - Verificar disponibilidad de tickets

### Actions

- `createPurchaseOrder` - Crear orden y sesión de Stripe
- `processFreeOrder` - Procesar orden gratuita
- `refundOrder` - Reembolsar orden (completo o parcial)
- `createTicketAtDoor` - Crear ticket con pago en puerta

## Estructura de Archivos

```
src/events/
├── operations.ts          # Actions de pagos
├── utils.ts               # Utilidades (reservas, disponibilidad)
└── validation.ts          # Schemas de validación

src/payment/
├── stripe/
│   ├── stripeClient.ts    # Cliente de Stripe
│   ├── checkoutUtils.ts   # Utilidades de checkout
│   └── webhook.ts         # Webhook handler
└── webhook.ts             # Router de webhooks
```

## Flujo de Uso

### 1. Compra con Pago (Stripe)

1. Usuario selecciona tickets en página pública
2. Completa formulario de checkout (email, nombre, teléfono)
3. Click en "Proceder al Pago"
4. Se llama a `createPurchaseOrder`:
   - Valida disponibilidad de tickets
   - Libera reservas expiradas
   - Reserva temporalmente los tickets
   - Calcula total
   - Crea `Order` con estado `pending`
   - Crea `OrderItem` para cada tipo
   - Crea sesión de checkout en Stripe
5. Usuario es redirigido a Stripe
6. Completa el pago en Stripe
7. Stripe llama al webhook
8. Webhook verifica y actualiza orden a `paid`
9. Se genera `generateTicketsForOrder`
10. Se envían tickets por email

### 2. Compra Gratuita

1. Usuario selecciona tickets gratuitos
2. Completa formulario
3. Click en "Confirmar Entradas Gratis"
4. Se llama a `processFreeOrder`:
   - Valida disponibilidad
   - Crea `Order` con `totalAmount: 0`
   - Marca como `paid` directamente
   - Genera tickets
   - Envía email

### 3. Reembolso

1. Organizador accede al dashboard
2. Ve lista de órdenes
3. Click en "Reembolsar"
4. Selecciona reembolso completo o parcial
5. Ingresa razón (opcional)
6. Se llama a `refundOrder`:
   - Verifica estado de pago
   - Crea reembolso en Stripe
   - Actualiza `Order.paymentStatus`
   - Actualiza `Ticket.status` a `refunded`
   - Actualiza `TicketType.quantitySold`
   - Envía email de confirmación

### 4. Venta en Puerta

1. Staff accede a "Registro en Entrada"
2. Pestaña "Venta en Puerta"
3. Completa formulario:
   - Nombre, email, teléfono
   - Tipo de entrada
   - Método de pago (efectivo/tarjeta)
   - Referencia de pago (si tarjeta)
4. Se llama a `createTicketAtDoor`:
   - Valida disponibilidad
   - Crea `Order` sin Stripe
   - Si es tarjeta: requiere referencia
   - Si es efectivo/gratis: referencia opcional
   - Genera ticket inmediatamente
   - Actualiza cantidad vendida

## Ejemplo de Código

### Crear Orden con Stripe

```typescript
export const createPurchaseOrder: CreatePurchaseOrder<...> = async (rawArgs, context) => {
  const data = ensureArgsSchemaOrThrowHttpError(createPurchaseOrderSchema, rawArgs);
  
  // Validar disponibilidad
  for (const item of data.items) {
    const availability = await checkTicketAvailability(item.ticketTypeId, item.quantity);
    if (!availability.available) {
      throw new HttpError(400, availability.message);
    }
  }
  
  // Liberar reservas expiradas
  await releaseExpiredReservations();
  
  // Calcular total
  const total = await calculateOrderTotal(data.items);
  
  // Crear orden
  const order = await context.entities.Order.create({
    data: {
      orderNumber: generateOrderNumber(),
      eventId: data.eventId,
      buyerId: context.user?.id,
      buyerEmail: data.buyerEmail,
      buyerName: data.buyerName,
      buyerPhone: data.buyerPhone,
      totalAmount: total,
      paymentStatus: 'pending',
      orderItems: {
        create: data.items.map(item => ({
          ticketTypeId: item.ticketTypeId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.quantity * item.unitPrice
        }))
      }
    }
  });
  
  // Reservar tickets temporalmente
  for (const item of data.items) {
    await context.entities.TicketType.update({
      where: { id: item.ticketTypeId },
      data: { quantityReserved: { increment: item.quantity } }
    });
  }
  
  // Crear sesión de Stripe
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: data.items.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.ticketTypeName },
        unit_amount: item.unitPrice
      },
      quantity: item.quantity
    })),
    mode: 'payment',
    success_url: `${baseUrl}/purchase-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/e/${event.slug}`,
    metadata: { orderId: order.id }
  });
  
  await context.entities.Order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id }
  });
  
  return { orderId: order.id, sessionId: session.id, url: session.url };
};
```

### Procesar Webhook

```typescript
// En payment/stripe/webhook.ts
export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const order = await prisma.order.findUnique({
      where: { stripeSessionId: session.id }
    });
    
    if (order && order.paymentStatus === 'pending') {
      await prisma.order.update({
        where: { id: order.id },
        data: { 
          paymentStatus: 'paid',
          stripePaymentIntentId: session.payment_intent
        }
      });
      
      // Generar tickets
      await generateTicketsForOrder({ orderId: order.id }, context);
    }
  }
  
  res.json({ received: true });
}
```

### Reembolsar Orden

```typescript
export const refundOrder: RefundOrder<...> = async (rawArgs, context) => {
  const data = ensureArgsSchemaOrThrowHttpError(refundOrderSchema, rawArgs);
  
  const order = await context.entities.Order.findUnique({
    where: { id: data.orderId },
    include: { tickets: true, orderItems: true, event: true }
  });
  
  // Verificar permisos
  if (order.event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso');
  }
  
  // Crear reembolso en Stripe
  const refund = await stripe.refunds.create({
    payment_intent: order.stripePaymentIntentId!,
    amount: data.amount || order.totalAmount,
    reason: data.reason || 'requested_by_customer'
  });
  
  // Actualizar orden
  const newStatus = data.amount && data.amount < order.totalAmount 
    ? 'partially_refunded' 
    : 'refunded';
  
  await context.entities.Order.update({
    where: { id: order.id },
    data: { paymentStatus: newStatus }
  });
  
  // Actualizar tickets
  await context.entities.Ticket.updateMany({
    where: { orderId: order.id },
    data: { status: 'refunded' }
  });
  
  // Actualizar cantidad vendida
  for (const item of order.orderItems) {
    await context.entities.TicketType.update({
      where: { id: item.ticketTypeId },
      data: { quantitySold: { decrement: item.quantity } }
    });
  }
  
  return order;
};
```

## Cómo Modificar

### Cambiar Moneda

1. Actualizar `currency` en `Order` (default: "usd")
2. Actualizar creación de sesión Stripe
3. Actualizar formateo de precios en UI

### Agregar Método de Pago

1. Agregar campo a `Order`:
```prisma
model Order {
  paymentMethod String? // 'stripe' | 'cash' | 'card' | 'transfer'
}
```

2. Actualizar `createPurchaseOrder` o crear nueva acción
3. Actualizar validación

### Cambiar Tiempo de Reserva

Editar `RESERVATION_EXPIRY_MINUTES` en `utils.ts`:

```typescript
const RESERVATION_EXPIRY_MINUTES = 15; // Cambiar aquí
```

## Validaciones

- El total debe coincidir con la suma de items
- Solo órdenes `pending` pueden ser pagadas
- Solo órdenes `paid` pueden ser reembolsadas
- La cantidad disponible debe ser suficiente
- Los tickets deben estar activos y en venta

## Estados de Pago

- `pending` - Orden creada, esperando pago
- `paid` - Pago completado
- `failed` - Pago fallido
- `refunded` - Reembolsado completamente
- `partially_refunded` - Reembolsado parcialmente

