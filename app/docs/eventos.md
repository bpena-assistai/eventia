# Gestión de Eventos

## ¿Qué hace esta sección?

El módulo de eventos es el núcleo de Eventia. Permite a los organizadores crear, editar, publicar y gestionar eventos completos con toda su información, tipos de entrada, ubicaciones y configuraciones.

## Funcionalidades Principales

- ✅ **Creación de eventos** - Wizard multi-paso para crear eventos
- ✅ **Edición de eventos** - Modificar información, fechas, ubicación
- ✅ **Publicación/Cancelación** - Control del estado del evento
- ✅ **Gestión de tipos de entrada** - Crear, editar y eliminar tipos de entrada
- ✅ **Dashboard del evento** - Vista completa con estadísticas y gestión
- ✅ **Vista pública** - Página pública para que los usuarios vean y compren entradas

## Modelos de Base de Datos

### Event

```prisma
model Event {
  id                String      @id @default(uuid())
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt
  
  organizerId       String
  organizer         User        @relation("EventOrganizer", ...)
  
  name              String
  slug              String      @unique
  description       String?     @db.Text
  shortDescription  String?
  
  startDate         DateTime
  endDate           DateTime?
  timezone          String      @default("UTC")
  
  isOnline          Boolean     @default(false)
  locationName      String?
  address           String?
  city              String?
  country           String?
  latitude          Float?
  longitude         Float?
  onlineUrl         String?
  
  flyerUrl          String?
  bannerUrl         String?
  galleryUrls       String[]
  
  status            String      @default("draft") // 'draft' | 'published' | 'cancelled' | 'completed'
  isPublic          Boolean     @default(true)
  requireRegistration Boolean  @default(false)
  maxCapacity       Int?
  
  tags              String[]
  category          String?
  
  ticketTypes       TicketType[]
  orders            Order[]
  tickets           Ticket[]
  collaborators     EventCollaborator[]
}
```

### TicketType

```prisma
model TicketType {
  id                String      @id @default(uuid())
  eventId           String
  event             Event       @relation(...)
  
  name              String
  description       String?
  price             Int         @default(0) // En centavos
  quantityAvailable Int?        // null = ilimitado
  quantitySold      Int         @default(0)
  quantityReserved  Int         @default(0)
  
  saleStartDate     DateTime?
  saleEndDate       DateTime?
  maxPerOrder       Int?
  minPerOrder       Int         @default(1)
  isActive          Boolean     @default(true)
  
  tickets           Ticket[]
  orderItems        OrderItem[]
}
```

## Operaciones Principales

### Queries

- `getOrganizerEvents` - Lista todos los eventos del organizador
- `getEventDashboard` - Dashboard completo con estadísticas
- `getPublicEvent` - Evento público para compra de entradas
- `getEventAttendees` - Lista de asistentes con filtros
- `getEventTicketTypes` - Tipos de entrada del evento

### Actions

- `createEvent` - Crear nuevo evento
- `updateEvent` - Actualizar evento existente
- `deleteEvent` - Eliminar evento (soft delete)
- `publishEvent` - Publicar evento
- `cancelEvent` - Cancelar evento
- `createTicketType` - Crear tipo de entrada
- `updateTicketType` - Actualizar tipo de entrada
- `deleteTicketType` - Eliminar tipo de entrada
- `toggleTicketTypeStatus` - Activar/desactivar tipo de entrada

## Estructura de Archivos

```
src/events/
├── pages/
│   ├── NewEventPage.tsx          # Crear nuevo evento
│   ├── EventDashboardPage.tsx    # Dashboard del evento
│   ├── EventsListPage.tsx        # Lista de eventos
│   └── PublicEventPage.tsx       # Vista pública
├── components/
│   ├── EventWizard/               # Wizard de creación
│   ├── EventDashboard/            # Componentes del dashboard
│   ├── PublicEvent/               # Componentes de vista pública
│   └── TicketSelector/           # Selector de tickets
├── operations.ts                  # Actions del servidor
├── queries.ts                     # Queries del servidor
├── validation.ts                  # Schemas de validación
└── utils.ts                       # Utilidades
```

## Flujo de Uso

### 1. Crear un Evento

1. El organizador accede a "Mis Eventos" → "Crear Evento"
2. Se abre el wizard multi-paso:
   - **Paso 1: Información Básica** - Nombre, descripción, fechas
   - **Paso 2: Ubicación** - Física u online, dirección, mapa
   - **Paso 3: Tipos de Entrada** - Crear tipos con precios y cantidades
   - **Paso 4: Revisión** - Confirmar y crear
3. El evento se crea con estado `draft`
4. Se genera un slug único automáticamente

### 2. Configurar Tipos de Entrada

1. En el dashboard del evento, pestaña "Tipos de Entrada"
2. Click en "Crear Tipo de Entrada"
3. Configurar:
   - Nombre y descripción
   - Precio (0 para gratis)
   - Cantidad disponible (opcional)
   - Fechas de venta (opcional)
   - Límites por orden
4. Guardar

### 3. Publicar Evento

1. En el dashboard, pestaña "Configuración"
2. Click en "Publicar Evento"
3. El estado cambia a `published`
4. El evento es visible públicamente en `/e/{slug}`

### 4. Ver Dashboard

El dashboard muestra:
- **Estadísticas**: Ingresos, tickets vendidos, asistentes
- **Analytics**: Gráficos de ingresos por tipo y ventas por fecha
- **Asistentes**: Lista filtrable de compradores/asistentes
- **Tipos de Entrada**: Gestión de tipos
- **Colaboradores**: Gestión de colaboradores
- **Configuración**: Editar evento, publicar, cancelar

## Ejemplo de Código

### Crear un Evento

```typescript
import { createEvent } from 'wasp/client/operations';

const newEvent = await createEvent({
  name: "Concierto de Verano",
  description: "Un evento increíble...",
  startDate: new Date("2024-07-15T20:00:00Z"),
  endDate: new Date("2024-07-15T23:00:00Z"),
  isOnline: false,
  locationName: "Parque Central",
  address: "Calle Principal 123",
  city: "Madrid",
  country: "España",
  ticketTypes: [
    {
      name: "General",
      price: 5000, // €50.00
      quantityAvailable: 100
    }
  ]
});
```

### Obtener Dashboard

```typescript
import { useQuery } from 'wasp/client/operations';
import { getEventDashboard } from 'wasp/client/operations';

const { data: dashboard } = useQuery(getEventDashboard, { 
  eventId: "event-id-here" 
});

// dashboard contiene:
// - event: Event completo
// - stats: Estadísticas
// - revenueByTicketType: Ingresos por tipo
// - salesByDate: Ventas por fecha
```

## Cómo Modificar

### Agregar un Nuevo Campo al Evento

1. **Actualizar el schema** (`schema.prisma`):
```prisma
model Event {
  // ... campos existentes
  nuevoCampo String?
}
```

2. **Ejecutar migración**:
```bash
wasp db migrate-dev
```

3. **Actualizar validación** (`validation.ts`):
```typescript
export const createEventSchema = z.object({
  // ... campos existentes
  nuevoCampo: z.string().optional(),
});
```

4. **Actualizar operaciones** (`operations.ts`):
```typescript
export const createEvent: CreateEvent<CreateEventInput, Event> = async (rawArgs, context) => {
  const data = ensureArgsSchemaOrThrowHttpError(createEventSchema, rawArgs);
  // ... usar data.nuevoCampo
};
```

### Agregar un Nuevo Estado

1. Actualizar el schema para usar enum (recomendado) o mantener string
2. Actualizar validación
3. Actualizar lógica de negocio en operaciones
4. Actualizar UI para mostrar el nuevo estado

## Validaciones Importantes

- El slug debe ser único
- Las fechas de inicio deben ser futuras (al crear)
- Los tipos de entrada deben tener precio >= 0
- La cantidad disponible debe ser > 0 o null
- Solo el organizador puede editar/publicar/cancelar

## Permisos

- **Organizador**: Acceso completo
- **Colaborador**: Puede ver dashboard, hacer check-in, ver asistentes
- **Público**: Solo puede ver eventos publicados

