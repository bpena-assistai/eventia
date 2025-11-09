import { useQuery } from 'wasp/client/operations';
import { getOrganizerDashboard } from 'wasp/client/operations';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Plus, Calendar, DollarSign, Ticket, Users, TrendingUp, Clock } from 'lucide-react';
import { formatPrice } from '../utils';

export default function DashboardPage() {
  const { data: dashboard, isLoading, error } = useQuery(getOrganizerDashboard);

  if (isLoading) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>Cargando dashboard...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center text-red-500'>Error al cargar dashboard: {error.message}</div>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return null;
  }

  const { stats, recentEvents, upcomingEvents } = dashboard;

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-7xl px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-8 flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold text-foreground'>Dashboard</h1>
            <p className='text-muted-foreground mt-1'>Bienvenido de vuelta. Aquí está el resumen de tus eventos.</p>
          </div>
          <Link to='/event/new'>
            <Button className='bg-gradient-primary text-white hover:opacity-90'>
              <Plus className='mr-2 h-4 w-4' />
              Crear Nuevo Evento
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Total Eventos</CardTitle>
              <Calendar className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{stats.totalEvents}</div>
              <p className='text-xs text-muted-foreground'>
                {stats.publishedEvents} publicados, {stats.draftEvents} borradores
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Ingresos Totales</CardTitle>
              <DollarSign className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{formatPrice(stats.totalRevenue)}</div>
              <p className='text-xs text-muted-foreground'>De todos tus eventos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Entradas Vendidas</CardTitle>
              <Ticket className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{stats.totalTicketsSold}</div>
              <p className='text-xs text-muted-foreground'>{stats.totalTicketsUsed} ya utilizadas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Tasa de Check-in</CardTitle>
              <TrendingUp className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {stats.totalTicketsSold > 0
                  ? Math.round((stats.totalTicketsUsed / stats.totalTicketsSold) * 100)
                  : 0}
                %
              </div>
              <p className='text-xs text-muted-foreground'>
                {stats.totalTicketsUsed} de {stats.totalTicketsSold} entradas
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Events and Upcoming Events */}
        <div className='grid gap-6 md:grid-cols-2'>
          {/* Próximos Eventos */}
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle className='flex items-center gap-2'>
                  <Clock className='h-5 w-5' />
                  Próximos Eventos
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingEvents.length === 0 ? (
                <p className='text-sm text-muted-foreground text-center py-4'>No hay eventos próximos</p>
              ) : (
                <div className='space-y-4'>
                  {upcomingEvents.map((event: { id: string; name: string; startDate: Date; slug: string; ticketsSold: number; revenue: number }) => (
                    <div key={event.id} className='flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors'>
                      <div className='flex-1'>
                        <Link to={`/event/${event.id}/dashboard`} className='font-semibold hover:text-primary transition-colors'>
                          {event.name}
                        </Link>
                        <p className='text-sm text-muted-foreground'>
                          {new Date(event.startDate).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                        <p className='text-xs text-muted-foreground mt-1'>
                          {event.ticketsSold} entradas • {formatPrice(event.revenue)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Eventos Recientes */}
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle className='flex items-center gap-2'>
                  <Calendar className='h-5 w-5' />
                  Eventos Recientes
                </CardTitle>
                <Link to='/events'>
                  <Button variant='ghost' size='sm'>
                    Ver todos
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentEvents.length === 0 ? (
                <div className='text-center py-4'>
                  <p className='text-sm text-muted-foreground mb-4'>No has creado eventos aún</p>
                  <Link to='/event/new'>
                    <Button size='sm'>Crear tu primer evento</Button>
                  </Link>
                </div>
              ) : (
                <div className='space-y-4'>
                  {recentEvents.map((event: { id: string; name: string; status: string; startDate: Date; slug: string; ticketsSold: number; revenue: number }) => {
                    const statusColors: Record<string, string> = {
                      draft: 'bg-gray-500',
                      published: 'bg-green-500',
                      cancelled: 'bg-red-500',
                      completed: 'bg-blue-500',
                    };

                    const statusLabels: Record<string, string> = {
                      draft: 'Borrador',
                      published: 'Publicado',
                      cancelled: 'Cancelado',
                      completed: 'Completado',
                    };

                    return (
                      <div key={event.id} className='flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors'>
                        <div className='flex-1'>
                          <div className='flex items-center gap-2 mb-1'>
                            <Link to={`/event/${event.id}/dashboard`} className='font-semibold hover:text-primary transition-colors'>
                              {event.name}
                            </Link>
                            <span
                              className={`px-2 py-0.5 text-xs text-white rounded ${statusColors[event.status] || 'bg-gray-500'}`}
                            >
                              {statusLabels[event.status] || event.status}
                            </span>
                          </div>
                          <p className='text-xs text-muted-foreground'>
                            {event.ticketsSold} entradas • {formatPrice(event.revenue)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


