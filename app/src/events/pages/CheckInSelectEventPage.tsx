/**
 * Página para seleccionar el evento para hacer check-in
 */

import { useNavigate } from 'react-router-dom';
import { useQuery } from 'wasp/client/operations';
import { getOrganizerEvents } from 'wasp/client/operations';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { QrCode, Calendar, MapPin, Loader2 } from 'lucide-react';
import { routes } from 'wasp/client/router';

export default function CheckInSelectEventPage() {
  const navigate = useNavigate();
  const { data: events, isLoading, error } = useQuery(getOrganizerEvents);

  if (isLoading) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>
            <Loader2 className='h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground' />
            <p className='text-muted-foreground'>Cargando eventos...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center text-red-500'>
            Error al cargar eventos: {error.message}
          </div>
        </div>
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <Card>
            <CardContent className='py-12 text-center'>
              <QrCode className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
              <h2 className='text-xl font-semibold mb-2'>No tienes eventos</h2>
              <p className='text-muted-foreground mb-4'>
                Crea un evento para poder hacer check-in de asistentes
              </p>
              <Button onClick={() => navigate(routes.NewEventRoute.to)}>
                Crear Evento
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-7xl px-6 lg:px-8'>
        <div className='mb-8'>
          <h1 className='text-3xl font-bold text-foreground mb-2'>Seleccionar Evento para Check-in</h1>
          <p className='text-muted-foreground'>
            Elige el evento para el cual quieres hacer check-in de asistentes
          </p>
        </div>

        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
          {events.map((event: any) => (
            <Card key={event.id} className='hover:shadow-lg transition-shadow cursor-pointer' onClick={() => navigate(`/event/${event.id}/entry?tab=qr`)}>
              <CardHeader>
                <div className='flex items-start justify-between'>
                  <CardTitle className='text-lg'>{event.name}</CardTitle>
                  <Badge variant={event.status === 'published' ? 'default' : 'secondary'}>
                    {event.status === 'published' ? 'Publicado' : event.status === 'draft' ? 'Borrador' : event.status}
                  </Badge>
                </div>
                {event.shortDescription && (
                  <p className='text-sm text-muted-foreground mt-2 line-clamp-2'>
                    {event.shortDescription}
                  </p>
                )}
              </CardHeader>
              <CardContent>
                <div className='space-y-2 text-sm'>
                  <div className='flex items-center text-muted-foreground'>
                    <Calendar className='h-4 w-4 mr-2' />
                    <span>
                      {new Date(event.startDate).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {event.locationName && (
                    <div className='flex items-center text-muted-foreground'>
                      <MapPin className='h-4 w-4 mr-2' />
                      <span className='truncate'>{event.locationName}</span>
                    </div>
                  )}
                </div>
                <Button className='w-full mt-4' onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/event/${event.id}/entry?tab=qr`);
                }}>
                  <QrCode className='mr-2 h-4 w-4' />
                  Hacer Check-in
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

