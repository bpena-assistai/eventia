import { useQuery } from 'wasp/client/operations';
import { getOrganizerEvents } from 'wasp/client/operations';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Link } from 'react-router-dom';
import { Plus, Calendar, MapPin, Users } from 'lucide-react';
import type { Event } from 'wasp/entities';

export default function EventsListPage() {
  const { data: events, isLoading, error } = useQuery(getOrganizerEvents);

  if (isLoading) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>Cargando eventos...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center text-red-500'>Error al cargar eventos: {error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-7xl px-6 lg:px-8'>
        <div className='mb-8 flex items-center justify-between'>
          <h1 className='text-3xl font-bold text-foreground'>Mis Eventos</h1>
          <Link to='/event/new'>
            <Button>
              <Plus className='mr-2 h-4 w-4' />
              Crear Nuevo Evento
            </Button>
          </Link>
        </div>

        {events && events.length === 0 ? (
          <Card>
            <CardContent className='py-12 text-center'>
              <p className='text-muted-foreground mb-4'>No tienes eventos creados aún.</p>
              <Link to='/event/new'>
                <Button>Crear tu primer evento</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {events?.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EventCard({ event }: { event: Event }) {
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
    <Card className='hover:shadow-lg transition-shadow'>
      <CardHeader>
        <div className='flex items-start justify-between'>
          <CardTitle className='text-xl'>{event.name}</CardTitle>
          <span className={`px-2 py-1 text-xs text-white rounded ${statusColors[event.status] || 'bg-gray-500'}`}>
            {statusLabels[event.status] || event.status}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {event.shortDescription && <p className='text-sm text-muted-foreground mb-4 line-clamp-2'>{event.shortDescription}</p>}
        <div className='space-y-2 text-sm text-muted-foreground'>
          <div className='flex items-center'>
            <Calendar className='mr-2 h-4 w-4' />
            {new Date(event.startDate).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
          {event.locationName && (
            <div className='flex items-center'>
              <MapPin className='mr-2 h-4 w-4' />
              {event.locationName}
            </div>
          )}
        </div>
        <div className='mt-4 flex gap-2'>
          <Link to={`/event/${event.id}/dashboard`} className='flex-1'>
            <Button variant='outline' className='w-full'>
              Ver Dashboard
            </Button>
          </Link>
          {event.status === 'published' && (
            <Link to={`/e/${event.slug}`} target='_blank' className='flex-1'>
              <Button variant='outline' className='w-full'>
                Ver Página
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

