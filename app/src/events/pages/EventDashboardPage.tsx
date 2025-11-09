import { useParams } from 'react-router-dom';
import { useQuery } from 'wasp/client/operations';
import { getEventDashboard, getEventAttendees } from 'wasp/client/operations';
import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Tabs as FilterTabs, TabsList as FilterTabsList, TabsTrigger as FilterTabsTrigger } from '../../components/ui/tabs';
import { Search, X } from 'lucide-react';
import { EventDashboardHeader } from '../components/EventDashboard/EventDashboardHeader';
import { EventStatsCards } from '../components/EventDashboard/EventStatsCards';
import { AnalyticsTab } from '../components/EventDashboard/AnalyticsTab';
import { SettingsTab } from '../components/EventDashboard/SettingsTab';
import { TicketTypesManager } from '../components/EventDashboard/TicketTypesManager';
import { CollaboratorsTab } from '../components/EventDashboard/CollaboratorsTab';
import { ImportTicketsTab } from '../components/EventDashboard/ImportTicketsTab';

export default function EventDashboardPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { data: dashboard, isLoading, error } = useQuery(getEventDashboard, { eventId: eventId! });
  const [activeTab, setActiveTab] = useState('analytics');

  if (isLoading) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>Cargando dashboard...</div>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center text-red-500'>Error al cargar dashboard: {error?.message}</div>
        </div>
      </div>
    );
  }

  const { event, stats, revenueByTicketType, salesByDate } = dashboard;

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-7xl px-6 lg:px-8'>
        <EventDashboardHeader event={event} onSettingsClick={() => setActiveTab('settings')} />
        <EventStatsCards stats={stats} />

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
          <TabsList>
            <TabsTrigger value='analytics'>Analytics</TabsTrigger>
            <TabsTrigger value='attendees'>Asistentes</TabsTrigger>
            <TabsTrigger value='tickets'>Tipos de Entrada</TabsTrigger>
            <TabsTrigger value='import'>Importar</TabsTrigger>
            <TabsTrigger value='collaborators'>Colaboradores</TabsTrigger>
            <TabsTrigger value='settings'>Configuración</TabsTrigger>
          </TabsList>

          <TabsContent value='analytics' className='mt-6'>
            <AnalyticsTab revenueByTicketType={revenueByTicketType} salesByDate={salesByDate} />
          </TabsContent>

          <TabsContent value='attendees' className='mt-6'>
            <AttendeesTab eventId={eventId!} event={event} />
          </TabsContent>

          <TabsContent value='tickets' className='mt-6'>
            <TicketTypesManager eventId={eventId!} />
          </TabsContent>

          <TabsContent value='import' className='mt-6'>
            <ImportTicketsTab eventId={eventId!} event={event} />
          </TabsContent>

          <TabsContent value='collaborators' className='mt-6'>
            <CollaboratorsTab eventId={eventId!} event={event} />
          </TabsContent>

          <TabsContent value='settings' className='mt-6'>
            <SettingsTab event={event} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}


function AttendeesTab({ eventId, event }: { eventId: string; event: any }) {
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'all' | 'attended'>('all');
  const [search, setSearch] = useState('');
  const [ticketTypeId, setTicketTypeId] = useState<string>('all');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce para la búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset a la primera página cuando cambia la búsqueda
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // Reset página cuando cambian otros filtros
  useEffect(() => {
    setPage(1);
  }, [viewMode, ticketTypeId]);

  // Construir filtros
  const filters: any = {
    eventId,
    page,
    pageSize: 20,
  };

  if (viewMode === 'attended') {
    filters.status = 'used';
  }

  if (debouncedSearch) {
    filters.search = debouncedSearch;
  }

  if (ticketTypeId && ticketTypeId !== 'all') {
    filters.ticketTypeId = ticketTypeId;
  }

  const { data, isLoading, error } = useQuery(getEventAttendees, filters);

  const handleClearFilters = () => {
    setViewMode('all');
    setSearch('');
    setTicketTypeId('all');
    setPage(1);
  };

  const hasActiveFilters = viewMode === 'attended' || debouncedSearch || (ticketTypeId && ticketTypeId !== 'all');

  if (isLoading) {
    return (
      <Card>
        <CardContent className='py-10'>
          <div className='text-center text-muted-foreground'>Cargando asistentes...</div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className='py-10'>
          <div className='text-center text-red-500'>
            Error al cargar asistentes: {error.message || 'Error desconocido'}
          </div>
        </CardContent>
      </Card>
    );
  }

  const emptyMessage = viewMode === 'attended'
    ? 'No hay asistentes registrados aún'
    : 'No hay compradores registrados aún';

  if (!data || !data.tickets || data.tickets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle>{viewMode === 'attended' ? 'Asistentes' : 'Compradores'}</CardTitle>
            <Button variant='outline' size='sm'>
              Exportar CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filtros */}
          <div className='mb-6 space-y-4'>
            <FilterTabs value={viewMode} onValueChange={(value) => setViewMode(value as 'all' | 'attended')}>
              <FilterTabsList>
                <FilterTabsTrigger value='all'>Todos los Compradores</FilterTabsTrigger>
                <FilterTabsTrigger value='attended'>Solo Asistentes</FilterTabsTrigger>
              </FilterTabsList>
            </FilterTabs>

            <div className='flex gap-4 flex-wrap'>
              <div className='flex-1 min-w-[200px]'>
                <div className='relative'>
                  <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                  <Input
                    placeholder='Buscar por nombre, email o ticket...'
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className='pl-9'
                  />
                </div>
              </div>

              <div className='w-[200px]'>
                <Select value={ticketTypeId} onValueChange={setTicketTypeId}>
                  <SelectTrigger>
                    <SelectValue placeholder='Tipo de entrada' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>Todos los tipos</SelectItem>
                    {event.ticketTypes?.map((tt: any) => (
                      <SelectItem key={tt.id} value={tt.id}>
                        {tt.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {hasActiveFilters && (
                <Button variant='outline' size='sm' onClick={handleClearFilters} className='gap-2'>
                  <X className='h-4 w-4' />
                  Limpiar Filtros
                </Button>
              )}
            </div>
          </div>

          <div className='py-10'>
            <div className='text-center text-muted-foreground'>{emptyMessage}</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <CardTitle>
            {viewMode === 'attended' ? 'Asistentes' : 'Compradores'} ({data.pagination.total})
          </CardTitle>
          <Button variant='outline' size='sm'>
            Exportar CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filtros */}
        <div className='mb-6 space-y-4'>
          <FilterTabs value={viewMode} onValueChange={(value) => setViewMode(value as 'all' | 'attended')}>
            <TabsList>
              <FilterTabsTrigger value='all'>Todos los Compradores</FilterTabsTrigger>
              <FilterTabsTrigger value='attended'>Solo Asistentes</FilterTabsTrigger>
            </TabsList>
          </FilterTabs>

          <div className='flex gap-4 flex-wrap'>
            <div className='flex-1 min-w-[200px]'>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                <Input
                  placeholder='Buscar por nombre, email o ticket...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className='pl-9'
                />
              </div>
            </div>

            <div className='w-[200px]'>
              <Select value={ticketTypeId} onValueChange={setTicketTypeId}>
                <SelectTrigger>
                  <SelectValue placeholder='Tipo de entrada' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Todos los tipos</SelectItem>
                  {event.ticketTypes?.map((tt: any) => (
                    <SelectItem key={tt.id} value={tt.id}>
                      {tt.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {hasActiveFilters && (
              <Button variant='outline' size='sm' onClick={handleClearFilters} className='gap-2'>
                <X className='h-4 w-4' />
                Limpiar Filtros
              </Button>
            )}
          </div>
        </div>

        {/* Lista de tickets */}
        <div className='space-y-4'>
          {data.tickets.map((ticket: any) => (
            <div key={ticket.id} className='flex items-center justify-between border-b pb-4'>
              <div>
                <p className='font-medium'>{ticket.attendeeName || ticket.owner?.email || 'Sin nombre'}</p>
                <p className='text-sm text-muted-foreground'>
                  {ticket.attendeeEmail || ticket.owner?.email} - {ticket.ticketType?.name || 'N/A'}
                </p>
                <p className='text-xs text-muted-foreground'>Ticket: {ticket.ticketNumber}</p>
                {ticket.checkedInAt && (
                  <p className='text-xs text-muted-foreground mt-1'>
                    Check-in: {new Date(ticket.checkedInAt).toLocaleString('es-ES')}
                  </p>
                )}
              </div>
              <div className='text-right'>
                <span
                  className={`px-2 py-1 text-xs rounded ${
                    ticket.status === 'used' ? 'bg-green-500 text-white' : 'bg-gray-200'
                  }`}
                >
                  {ticket.status === 'used' ? 'Usado' : 'Válido'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Paginación */}
        {data.pagination.totalPages > 1 && (
          <div className='mt-4 flex justify-between items-center'>
            <Button variant='outline' disabled={page === 1} onClick={() => setPage(page - 1)}>
              Anterior
            </Button>
            <span className='text-sm text-muted-foreground'>
              Página {page} de {data.pagination.totalPages}
            </span>
            <Button variant='outline' disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>
              Siguiente
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


