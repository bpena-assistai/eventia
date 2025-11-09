# Check-in y Verificación

## ¿Qué hace esta sección?

El sistema de check-in permite verificar y registrar la asistencia de los compradores de tickets mediante escaneo de códigos QR, búsqueda manual o venta en la entrada.

## Funcionalidades Principales

- ✅ **Escaneo QR** - Escanear códigos QR de tickets
- ✅ **Búsqueda manual** - Buscar tickets por código, nombre, email o teléfono
- ✅ **Venta en puerta** - Vender tickets en la entrada del evento
- ✅ **Verificación de tickets** - Validar que el ticket es válido y pertenece al evento
- ✅ **Historial de check-ins** - Ver todos los check-ins realizados
- ✅ **Estadísticas** - Métricas de check-ins, válidos, inválidos, tasa de asistencia

## Modelos de Base de Datos

### CheckIn

```prisma
model CheckIn {
  id                String      @id @default(uuid())
  createdAt         DateTime    @default(now())
  
  ticketId          String
  ticket            Ticket      @relation(...)
  staffId           String
  staff             User        @relation("CheckInStaff", ...)
  
  location          String?     // "Puerta Principal", "Entrada VIP"
  notes             String?
  deviceInfo        String?    // Info del dispositivo
}
```

### Ticket (campos relevantes)

```prisma
model Ticket {
  // ... otros campos
  status            String      @default("valid") 
  checkedInAt       DateTime?
  checkedInById     String?
  checkedInBy       User?       @relation("TicketCheckedInBy", ...)
  checkIns          CheckIn[]
}
```

## Operaciones Principales

### Queries

- `verifyTicketQR` - Verificar ticket por código QR
- `getCheckInHistory` - Historial de check-ins de un evento
- `getCheckInStats` - Estadísticas de check-ins
- `searchEventTickets` - Buscar tickets de un evento

### Actions

- `verifyTicketQR` - Verificar y registrar check-in
- `createTicketAtDoor` - Crear ticket en la entrada

## Estructura de Archivos

```
src/events/
├── pages/
│   ├── EventEntryPage.tsx      # Página unificada de entrada
│   ├── CheckInSelectEventPage.tsx
│   └── CheckInScannerPage.tsx
├── components/
│   ├── CheckIn/
│   │   ├── QRScanner.tsx        # Escáner QR
│   │   ├── CheckInResult.tsx    # Resultado del escaneo
│   │   ├── CheckInHistory.tsx   # Historial
│   │   ├── CheckInStats.tsx    # Estadísticas
│   │   └── sounds.ts            # Sonidos de feedback
│   └── EventEntry/
│       ├── DoorSaleTab.tsx      # Venta en puerta
│       ├── QRScanTab.tsx        # Escaneo QR
│       ├── TicketSearchTab.tsx  # Búsqueda manual
│       └── EntryStatsTab.tsx   # Estadísticas
└── operations.ts
```

## Flujo de Uso

### 1. Check-in por QR

1. Staff accede a "Registro en Entrada" → pestaña "Escanear QR"
2. Se activa la cámara del dispositivo
3. Usuario muestra el código QR del ticket
4. Se escanea el código
5. Se llama a `verifyTicketQR`:
   - Busca ticket por `qrCode`
   - Verifica que pertenece al evento
   - Verifica que no está cancelado/reembolsado
   - Verifica que no está ya usado
   - Crea registro `CheckIn`
   - Actualiza `Ticket.status` a `used`
   - Actualiza `Ticket.checkedInAt` y `checkedInById`
6. Se muestra resultado (válido/inválido)
7. Se reproduce sonido de feedback

### 2. Búsqueda Manual

1. Staff accede a "Buscar Ticket"
2. Escribe código, nombre, email o teléfono (búsqueda en tiempo real)
3. Se muestran resultados con:
   - Número de ticket
   - Nombre del asistente
   - Tipo de entrada
   - Estado (válido/usado/cancelado)
4. Click en "Hacer Check-in" en un ticket válido
5. Se ejecuta el mismo proceso que QR

### 3. Venta en Puerta

1. Staff accede a "Venta en Puerta"
2. Completa formulario:
   - Nombre completo
   - Email
   - Teléfono
   - Tipo de entrada
   - Método de pago (efectivo/tarjeta)
   - Referencia de pago (si tarjeta)
3. Se crea ticket inmediatamente
4. Se puede hacer check-in inmediatamente

### 4. Ver Estadísticas

1. Accede a pestaña "Estadísticas"
2. Se muestran:
   - Total de escaneos
   - Check-ins válidos
   - Check-ins inválidos
   - Tasa de asistencia
   - Check-ins de hoy
   - Historial reciente

## Ejemplo de Código

### Verificar Ticket QR

```typescript
export const verifyTicketQR: VerifyTicketQR<...> = async (rawArgs, context) => {
  const data = ensureArgsSchemaOrThrowHttpError(verifyTicketQRSchema, rawArgs);
  
  // Buscar ticket
  const ticket = await context.entities.Ticket.findUnique({
    where: { qrCode: data.qrCode },
    include: { event: true, ticketType: true, owner: true }
  });
  
  if (!ticket) {
    return { valid: false, message: 'Ticket no encontrado' };
  }
  
  // Verificar evento
  if (ticket.eventId !== data.eventId) {
    return { valid: false, message: 'Este ticket no pertenece a este evento' };
  }
  
  // Verificar permisos
  const isOrganizer = ticket.event.organizerId === context.user.id;
  const isCollaborator = await context.entities.EventCollaborator.findUnique({
    where: { eventId_userId: { eventId: data.eventId, userId: context.user.id } }
  });
  
  if (!isOrganizer && !isCollaborator && !context.user.isAdmin) {
    throw new HttpError(403, 'No tienes permiso');
  }
  
  // Verificar estado
  if (ticket.status === 'cancelled' || ticket.status === 'refunded') {
    return { valid: false, message: 'Ticket cancelado o reembolsado' };
  }
  
  if (ticket.status === 'used') {
    return { valid: false, message: 'Este ticket ya fue usado' };
  }
  
  // Registrar check-in
  const checkIn = await context.entities.CheckIn.create({
    data: {
      ticketId: ticket.id,
      staffId: context.user.id,
      location: data.location,
      notes: data.notes
    }
  });
  
  // Actualizar ticket
  await context.entities.Ticket.update({
    where: { id: ticket.id },
    data: {
      status: 'used',
      checkedInAt: new Date(),
      checkedInById: context.user.id
    }
  });
  
  return { 
    valid: true, 
    ticket, 
    message: 'Check-in exitoso',
    checkIn 
  };
};
```

### Escáner QR (Frontend)

```typescript
// En QRScanner.tsx
import { Html5Qrcode } from 'html5-qrcode';

export function QRScanner({ eventId, onScanSuccess }: Props) {
  const qrCodeRef = useRef<Html5Qrcode | null>(null);
  
  useEffect(() => {
    const qrCode = new Html5Qrcode("qr-reader");
    
    qrCode.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: { width: 250, height: 250 }
      },
      (decodedText) => {
        onScanSuccess(decodedText);
      },
      (errorMessage) => {
        // Ignorar errores de escaneo
      }
    );
    
    qrCodeRef.current = qrCode;
    
    return () => {
      qrCode.stop().catch(() => {});
    };
  }, []);
  
  return <div id="qr-reader" />;
}
```

### Obtener Estadísticas

```typescript
export const getCheckInStats = async (rawArgs: { eventId: string }, context: any) => {
  const { eventId } = rawArgs;
  
  const [totalCheckedIn, checkedInToday, totalTickets, totalCheckIns] = await Promise.all([
    // Total check-ins válidos
    context.entities.Ticket.count({
      where: { eventId, status: 'used' }
    }),
    // Check-ins de hoy
    context.entities.Ticket.count({
      where: {
        eventId,
        status: 'used',
        checkedInAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      }
    }),
    // Total de tickets
    context.entities.Ticket.count({
      where: { eventId, status: { not: 'cancelled' } }
    }),
    // Total de intentos de check-in
    context.entities.CheckIn.count({
      where: { ticket: { eventId } }
    })
  ]);
  
  return {
    totalCheckedIn,
    checkedInToday,
    totalTickets,
    pendingCheckIns: totalTickets - totalCheckedIn,
    totalCheckIns,
    invalidCheckIns: totalCheckIns - totalCheckedIn,
    checkInRate: totalTickets > 0 ? (totalCheckedIn / totalTickets) * 100 : 0
  };
};
```

## Cómo Modificar

### Agregar Campo al CheckIn

1. Actualizar schema:
```prisma
model CheckIn {
  // ... campos existentes
  nuevoCampo String?
}
```

2. Ejecutar migración
3. Actualizar `verifyTicketQR` para incluir el campo

### Cambiar Validaciones

Editar `verifyTicketQR` en `operations.ts`:

```typescript
// Agregar nuevas validaciones antes de crear CheckIn
if (ticket.event.startDate > new Date()) {
  return { valid: false, message: 'El evento aún no ha comenzado' };
}
```

### Personalizar Sonidos

Editar `sounds.ts`:

```typescript
export function playSuccessSound() {
  const audioContext = new AudioContext();
  // Modificar frecuencia, duración, etc.
}
```

## Validaciones

- El ticket debe existir
- El ticket debe pertenecer al evento
- El ticket no debe estar cancelado/reembolsado
- El ticket no debe estar ya usado
- Solo organizador/colaborador puede hacer check-in
- El QR code debe ser válido (UUID)

## Estados de Check-in

- **Válido** - Ticket válido, check-in exitoso
- **Ya usado** - Ticket ya fue escaneado
- **No encontrado** - QR code no existe
- **Evento incorrecto** - Ticket de otro evento
- **Cancelado** - Ticket fue cancelado
- **Reembolsado** - Ticket fue reembolsado

