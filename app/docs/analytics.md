# Analytics y Estadísticas

## ¿Qué hace esta sección?

El módulo de analytics proporciona métricas y visualizaciones sobre las ventas, ingresos y asistencia de los eventos, ayudando a los organizadores a tomar decisiones informadas.

## Funcionalidades Principales

- ✅ **Estadísticas generales** - Ingresos, tickets vendidos, asistentes
- ✅ **Ingresos por tipo de entrada** - Gráfico de barras
- ✅ **Ventas por fecha** - Gráfico de líneas temporal
- ✅ **Estadísticas de check-in** - Tasa de asistencia, check-ins del día
- ✅ **Exportación** - Exportar lista de asistentes a CSV

## Modelos de Base de Datos

No hay modelos específicos para analytics. Se calculan a partir de:

- `Event` - Información del evento
- `Order` - Órdenes y pagos
- `Ticket` - Tickets vendidos y usados
- `TicketType` - Tipos de entrada y precios
- `CheckIn` - Registros de asistencia

## Operaciones Principales

### Queries

- `getEventDashboard` - Dashboard completo con estadísticas
- `getCheckInStats` - Estadísticas de check-ins
- `exportEventAttendees` - Exportar asistentes a CSV

## Estructura de Archivos

```
src/events/
├── components/
│   └── EventDashboard/
│       ├── EventStatsCards.tsx    # Tarjetas de estadísticas
│       ├── AnalyticsTab.tsx       # Gráficos de analytics
│       └── EntryStatsTab.tsx      # Estadísticas de check-in
├── queries.ts                     # Cálculos de estadísticas
└── pages/
    └── EventDashboardPage.tsx     # Dashboard principal
```

## Flujo de Uso

### 1. Ver Dashboard

1. Organizador accede al dashboard del evento
2. Se muestran tarjetas con:
   - **Ingresos Totales** - Suma de órdenes pagadas
   - **Tickets Vendidos** - Total de tickets
   - **Asistentes** - Tickets usados (check-in)
   - **Tasa de Asistencia** - Porcentaje de asistencia

### 2. Ver Analytics

1. Pestaña "Analytics"
2. Se muestran dos gráficos:
   - **Ingresos por Tipo de Entrada** (barras)
     - Muestra ingresos de cada tipo
     - Ordenado por mayor a menor
   - **Ventas por Fecha** (líneas)
     - Muestra tickets vendidos por día
     - Rango desde creación hasta hoy

### 3. Ver Estadísticas de Check-in

1. Pestaña "Estadísticas" (en Registro en Entrada)
2. Se muestran:
   - Total de escaneos
   - Check-ins válidos
   - Check-ins inválidos
   - Tasa de asistencia
   - Check-ins de hoy
   - Historial reciente

### 4. Exportar Asistentes

1. Pestaña "Asistentes"
2. Click en "Exportar CSV"
3. Se genera archivo CSV con:
   - Número de ticket
   - Nombre del asistente
   - Email
   - Teléfono
   - Tipo de entrada
   - Estado
   - Check-in (sí/no)
   - Fecha de check-in
   - Staff que hizo check-in
   - Fecha de compra
   - Número de orden

## Ejemplo de Código

### Calcular Estadísticas

```typescript
// En queries.ts - getEventDashboard
export const getEventDashboard: GetEventDashboard<...> = async (rawArgs, context) => {
  const { eventId } = rawArgs;
  
  const event = await context.entities.Event.findUnique({
    where: { id: eventId },
    include: {
      orders: { include: { orderItems: { include: { ticketType: true } } } },
      tickets: { include: { ticketType: true, owner: true } },
      ticketTypes: true
    }
  });
  
  // Ingresos totales
  const totalRevenue = event.orders
    .filter(order => order.paymentStatus === 'paid')
    .reduce((sum, order) => sum + order.totalAmount, 0);
  
  // Tickets vendidos
  const totalTicketsSold = event.tickets.length;
  
  // Tickets usados
  const totalTicketsUsed = event.tickets.filter(t => t.status === 'used').length;
  
  // Ingresos por tipo de entrada
  const revenueByTicketType = event.ticketTypes.map(ticketType => {
    const orders = event.orders.filter(order => 
      order.paymentStatus === 'paid' &&
      order.orderItems.some(item => item.ticketTypeId === ticketType.id)
    );
    
    const revenue = orders.reduce((sum, order) => {
      const items = order.orderItems.filter(item => item.ticketTypeId === ticketType.id);
      return sum + items.reduce((s, item) => s + item.subtotal, 0);
    }, 0);
    
    return {
      name: ticketType.name,
      revenue: revenue / 100 // Convertir centavos a dólares
    };
  }).sort((a, b) => b.revenue - a.revenue);
  
  // Ventas por fecha
  const salesByDate = [];
  const salesMap = new Map();
  
  event.tickets.forEach(ticket => {
    const date = new Date(ticket.createdAt).toISOString().split('T')[0];
    salesMap.set(date, (salesMap.get(date) || 0) + 1);
  });
  
  // Rellenar fechas faltantes
  const startDate = new Date(event.createdAt);
  const today = new Date();
  for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    salesByDate.push({
      date: dateStr,
      tickets: salesMap.get(dateStr) || 0
    });
  }
  
  return {
    event,
    stats: {
      totalRevenue: totalRevenue / 100,
      totalTicketsSold,
      totalTicketsUsed,
      attendanceRate: totalTicketsSold > 0 
        ? (totalTicketsUsed / totalTicketsSold) * 100 
        : 0
    },
    revenueByTicketType,
    salesByDate
  };
};
```

### Estadísticas de Check-in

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
        checkedInAt: { 
          gte: new Date(new Date().setHours(0, 0, 0, 0)) 
        }
      }
    }),
    // Total de tickets
    context.entities.Ticket.count({
      where: { eventId, status: { not: 'cancelled' } }
    }),
    // Total de intentos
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
    checkInRate: totalTickets > 0 
      ? (totalCheckedIn / totalTickets) * 100 
      : 0
  };
};
```

### Exportar CSV

```typescript
export const exportEventAttendees = async (
  rawArgs: { eventId: string; format?: 'csv' | 'excel' },
  context: any
): Promise<string> => {
  const { eventId } = rawArgs;
  
  const tickets = await context.entities.Ticket.findMany({
    where: { eventId, status: { not: 'cancelled' } },
    include: {
      ticketType: true,
      owner: true,
      checkIns: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: { staff: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
  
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
    'Order Number'
  ];
  
  const rows = tickets.map(ticket => {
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
      ticket.orderId || 'N/A'
    ];
  });
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  return csvContent;
};
```

## Cómo Modificar

### Agregar Nueva Métrica

1. En `getEventDashboard`, agregar cálculo:
```typescript
const nuevaMetrica = event.orders
  .filter(order => /* condición */)
  .reduce((sum, order) => sum + order.totalAmount, 0);

return {
  // ... otros datos
  stats: {
    // ... otras métricas
    nuevaMetrica
  }
};
```

2. Actualizar `EventStatsCards.tsx` para mostrar la nueva métrica

### Cambiar Período de Ventas por Fecha

Modificar el rango en `getEventDashboard`:

```typescript
// Mostrar solo últimos 30 días
const startDate = new Date();
startDate.setDate(startDate.getDate() - 30);
```

### Agregar Filtros

En `AnalyticsTab.tsx`, agregar controles:

```typescript
const [dateRange, setDateRange] = useState<'7d' | '30d' | 'all'>('all');

// Filtrar salesByDate según dateRange
const filteredSales = useMemo(() => {
  if (dateRange === 'all') return salesByDate;
  const days = dateRange === '7d' ? 7 : 30;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return salesByDate.filter(s => new Date(s.date) >= cutoff);
}, [salesByDate, dateRange]);
```

## Visualizaciones

### Gráfico de Barras (ApexCharts)

```typescript
import Chart from 'react-apexcharts';

<Chart
  type="bar"
  series={[{ data: revenueByTicketType.map(t => t.revenue) }]}
  options={{
    xaxis: { categories: revenueByTicketType.map(t => t.name) },
    yaxis: { title: { text: 'Ingresos ($)' } }
  }}
/>
```

### Gráfico de Líneas

```typescript
<Chart
  type="line"
  series={[{ data: salesByDate.map(d => d.tickets) }]}
  options={{
    xaxis: { categories: salesByDate.map(d => d.date) },
    yaxis: { title: { text: 'Tickets Vendidos' } }
  }}
/>
```

## Consideraciones de Rendimiento

- Las estadísticas se calculan en tiempo real
- Para eventos muy grandes, considerar cachear resultados
- Los gráficos usan ApexCharts (librería optimizada)
- La exportación CSV se genera en memoria (considerar streaming para grandes volúmenes)

