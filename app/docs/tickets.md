# Sistema de Tickets

## ¿Qué hace esta sección?

El sistema de tickets gestiona la generación, venta, descarga y reenvío de entradas. Cada ticket incluye un código QR único para verificación y puede ser descargado como PDF.

## Funcionalidades Principales

- ✅ **Generación automática de tickets** - Al completar una compra
- ✅ **Códigos QR únicos** - UUID para cada ticket
- ✅ **PDFs descargables** - Tickets en formato PDF con QR
- ✅ **Reenvío por email** - Sistema para reenviar tickets
- ✅ **Gestión de tickets** - Ver, descargar y gestionar tickets propios
- ✅ **Venta en puerta** - Crear tickets sin pago online

## Modelos de Base de Datos

### Ticket

```prisma
model Ticket {
  id                String      @id @default(uuid())
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt
  
  ownerId           String?     // null si fue regalado
  owner             User?       @relation("TicketOwner", ...)
  orderId           String
  order             Order       @relation(...)
  ticketTypeId      String
  ticketType        TicketType  @relation(...)
  eventId           String
  event             Event       @relation(...)
  
  ticketNumber      String      @unique // "TKT-2024-001"
  qrCode            String      @unique // UUID único
  
  status            String      @default("valid") // 'valid' | 'used' | 'cancelled' | 'refunded'
  
  attendeeName      String?
  attendeeEmail     String?
  attendeePhone     String?
  
  checkedInAt       DateTime?
  checkedInById     String?
  checkedInBy       User?       @relation("TicketCheckedInBy", ...)
  
  checkIns          CheckIn[]
}
```

## Operaciones Principales

### Queries

- `getUserTickets` - Tickets del usuario autenticado
- `getUserOrder` - Orden con tickets (por orderId)
- `getTicketsByEmail` - Buscar tickets por email
- `searchEventTickets` - Buscar tickets de un evento

### Actions

- `generateTicketsForOrder` - Generar tickets después de pago
- `downloadTicketPDF` - Descargar PDF de un ticket
- `resendTicketsByEmail` - Reenviar tickets por email
- `downloadTicketsByEmail` - Descargar todos los tickets de un email
- `createTicketAtDoor` - Crear ticket en la entrada

## Estructura de Archivos

```
src/events/
├── pages/
│   ├── MyTicketsPage.tsx        # Mis tickets
│   ├── PurchaseSuccessPage.tsx  # Éxito de compra
│   ├── ResendTicketsPage.tsx    # Reenviar tickets
│   └── DownloadTicketsPage.tsx # Descargar tickets
├── utils/
│   ├── pdf-generator.ts         # Generación de PDFs
│   └── qr-generator.ts          # Generación de QR
└── operations.ts                 # Actions relacionadas
```

## Flujo de Uso

### 1. Compra y Generación de Tickets

1. Usuario selecciona tickets en la página pública
2. Completa el checkout con email/nombre/teléfono
3. Si es pago: redirige a Stripe
4. Si es gratis: procesa directamente
5. Al confirmar pago/orden:
   - Se crea la `Order`
   - Se ejecuta `generateTicketsForOrder`
   - Se generan los `Ticket` con QR único
   - Se envía email de confirmación
   - Se generan PDFs (almacenados en memoria)

### 2. Ver Mis Tickets

1. Usuario autenticado accede a "Mis Entradas"
2. Se muestran todos sus tickets
3. Puede filtrar por evento, estado
4. Puede descargar cada ticket individualmente

### 3. Descargar Ticket

1. Click en "Descargar" en un ticket
2. Se llama a `downloadTicketPDF`
3. Se genera el PDF con:
   - Información del evento
   - Tipo de entrada
   - Número de ticket
   - Código QR
   - Información del asistente
4. Se descarga automáticamente

### 4. Reenviar Tickets por Email

1. Usuario accede a `/resend-tickets`
2. Ingresa su email
3. Click en "Enviar Entradas"
4. Sistema busca todas las órdenes con ese email
5. Agrupa tickets por evento
6. Envía un email por evento con:
   - Link de descarga del PDF
   - Lista de tickets incluidos
7. Al hacer click en el link, se descarga el PDF

## Ejemplo de Código

### Generar Tickets

```typescript
// En operations.ts
export const generateTicketsForOrder: GenerateTicketsForOrder<...> = async (rawArgs, context) => {
  const { orderId } = rawArgs;
  const order = await context.entities.Order.findUnique({
    where: { id: orderId },
    include: { orderItems: { include: { ticketType: true } }, event: true }
  });

  const tickets = [];
  for (const orderItem of order.orderItems) {
    for (let i = 0; i < orderItem.quantity; i++) {
      const ticket = await context.entities.Ticket.create({
        data: {
          ticketNumber: generateTicketNumber(),
          qrCode: randomUUID(),
          orderId: order.id,
          ticketTypeId: orderItem.ticketTypeId,
          eventId: order.eventId,
          ownerId: order.buyerId,
          attendeeEmail: order.buyerEmail,
          attendeeName: order.buyerName,
          status: 'valid'
        }
      });
      tickets.push(ticket);
    }
  }

  // Enviar email de confirmación
  await emailSender.send({...});

  return tickets;
};
```

### Generar PDF

```typescript
// En utils/pdf-generator.ts
import { PDFDocument, rgb } from 'pdf-lib';
import QRCode from 'qrcode';

export async function generateTicketPDF(data: TicketPDFData): Promise<Uint8Array> {
  const { ticket, event, ticketType } = data;
  
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([400, 600]);
  
  // Generar QR
  const qrCodeDataUrl = await QRCode.toDataURL(ticket.qrCode);
  const qrImage = await pdfDoc.embedPng(qrCodeDataUrl);
  
  // Dibujar contenido
  page.drawText(event.name, { x: 20, y: 550, size: 20 });
  page.drawText(ticketType.name, { x: 20, y: 500, size: 12 });
  page.drawText(ticket.ticketNumber, { x: 20, y: 480, size: 10 });
  page.drawImage(qrImage, { x: 150, y: 300, width: 100, height: 100 });
  
  return await pdfDoc.save();
}
```

### Reenviar Tickets

```typescript
// En operations.ts
export const resendTicketsByEmail: ResendTicketsByEmail<...> = async (rawArgs, context) => {
  const { email } = rawArgs;
  
  // Buscar órdenes
  const orders = await context.entities.Order.findMany({
    where: { buyerEmail: email, paymentStatus: 'paid' },
    include: { tickets: { include: { ticketType: true, event: true } } }
  });
  
  // Agrupar por evento
  const ticketsByEvent = new Map();
  for (const order of orders) {
    for (const ticket of order.tickets) {
      if (!ticketsByEvent.has(ticket.eventId)) {
        ticketsByEvent.set(ticket.eventId, []);
      }
      ticketsByEvent.get(ticket.eventId).push(ticket);
    }
  }
  
  // Enviar email por evento
  for (const [eventId, tickets] of ticketsByEvent.entries()) {
    const pdfBytes = await generateMultipleTicketPDFs(tickets);
    const downloadUrl = `${baseUrl}/download-tickets/${token}?email=${email}&eventId=${eventId}`;
    
    await emailSender.send({
      to: email,
      subject: `Tus entradas para ${tickets[0].event.name}`,
      html: `...`,
    });
  }
};
```

## Cómo Modificar

### Cambiar Formato del PDF

1. Editar `src/events/utils/pdf-generator.ts`
2. Modificar el diseño, colores, tamaño
3. Los cambios se aplican automáticamente

### Agregar Campos al Ticket

1. Actualizar schema:
```prisma
model Ticket {
  // ... campos existentes
  nuevoCampo String?
}
```

2. Actualizar generación en `generateTicketsForOrder`
3. Actualizar PDF generator si debe mostrarse

### Cambiar Formato del Número de Ticket

Editar función `generateTicketNumber()` en `utils.ts`:

```typescript
export function generateTicketNumber(): string {
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TKT-${year}-${random}`;
}
```

## Validaciones

- El QR code debe ser único (UUID)
- El ticket number debe ser único
- Solo tickets válidos pueden ser descargados
- Solo el dueño u organizador puede descargar

## Estados del Ticket

- `valid` - Ticket válido, no usado
- `used` - Ticket usado (check-in realizado)
- `cancelled` - Ticket cancelado
- `refunded` - Ticket reembolsado

