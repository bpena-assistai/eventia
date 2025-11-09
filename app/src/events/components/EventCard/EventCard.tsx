/**
 * Componente reutilizable para mostrar una tarjeta de evento
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Calendar, MapPin, Globe, Users, ArrowRight } from 'lucide-react';
import { routes } from 'wasp/client/router';
import type { Event } from 'wasp/entities';

interface EventCardProps {
  event: Event & {
    _count?: {
      tickets?: number;
      orders?: number;
    };
  };
  showActions?: boolean;
  onView?: () => void;
  onEdit?: () => void;
}

export function EventCard({ event, showActions = true, onView, onEdit }: EventCardProps) {
  const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge variant='default'>Publicado</Badge>;
      case 'draft':
        return <Badge variant='secondary'>Borrador</Badge>;
      case 'cancelled':
        return <Badge variant='destructive'>Cancelado</Badge>;
      case 'completed':
        return <Badge variant='outline'>Completado</Badge>;
      default:
        return <Badge variant='secondary'>{status}</Badge>;
    }
  };

  return (
    <Card className='hover:shadow-lg transition-shadow'>
      <CardHeader>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <CardTitle className='text-xl mb-2'>{event.name}</CardTitle>
            {event.shortDescription && (
              <p className='text-sm text-muted-foreground line-clamp-2'>{event.shortDescription}</p>
            )}
          </div>
          {getStatusBadge(event.status)}
        </div>
      </CardHeader>
      <CardContent>
        <div className='space-y-3'>
          <div className='flex items-center gap-2 text-sm text-muted-foreground'>
            <Calendar className='h-4 w-4' />
            <span>{formatDate(event.startDate)}</span>
          </div>

          {event.isOnline ? (
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
              <Globe className='h-4 w-4' />
              <span>Evento Online</span>
            </div>
          ) : (
            event.locationName && (
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <MapPin className='h-4 w-4' />
                <span className='line-clamp-1'>{event.locationName}</span>
              </div>
            )
          )}

          {(event._count?.tickets || event._count?.orders) && (
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
              <Users className='h-4 w-4' />
              <span>
                {event._count.tickets || 0} entradas • {event._count.orders || 0} órdenes
              </span>
            </div>
          )}

          {showActions && (
            <div className='flex gap-2 pt-2'>
              <Button
                variant='outline'
                size='sm'
                className='flex-1'
                onClick={() => {
                  if (onView) {
                    onView();
                  } else {
                    window.location.href = `${routes.EventDashboardRoute.to}/${event.id}/dashboard`;
                  }
                }}
              >
                Ver Dashboard
                <ArrowRight className='ml-2 h-4 w-4' />
              </Button>
              {onEdit && (
                <Button variant='outline' size='sm' onClick={onEdit}>
                  Editar
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


