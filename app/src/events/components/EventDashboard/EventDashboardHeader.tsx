/**
 * Header del Dashboard del Evento
 */

import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { ExternalLink, Settings, Calendar, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Event } from 'wasp/entities';

interface EventDashboardHeaderProps {
  event: Event;
  onSettingsClick?: () => void;
}

export function EventDashboardHeader({ event, onSettingsClick }: EventDashboardHeaderProps) {
  const publicUrl = `${window.location.origin}/e/${event.slug}`;

  return (
    <div className='mb-8'>
      <div className='flex items-start justify-between'>
        <div className='flex-1'>
          <div className='flex items-center gap-3 mb-2'>
            <h1 className='text-3xl font-bold text-foreground'>{event.name}</h1>
            <Badge variant={event.status === 'published' ? 'default' : 'secondary'}>
              {event.status === 'published' ? 'Publicado' : event.status === 'draft' ? 'Borrador' : 'Cancelado'}
            </Badge>
          </div>
          <p className='text-muted-foreground'>{event.shortDescription || event.description}</p>
          <div className='flex items-center gap-4 mt-4 text-sm text-muted-foreground'>
            <div className='flex items-center gap-2'>
              <Calendar className='h-4 w-4' />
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
              <div className='flex items-center gap-2'>
                <span>{event.locationName}</span>
              </div>
            )}
          </div>
        </div>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            asChild
          >
            <Link to={`/event/${event.id}/entry`}>
              <LogIn className='mr-2 h-4 w-4' />
              Registro en Entrada
            </Link>
          </Button>
          <Button
            variant='outline'
            size='sm'
            onClick={() => window.open(publicUrl, '_blank')}
          >
            <ExternalLink className='mr-2 h-4 w-4' />
            Ver Página Pública
          </Button>
          <Button
            variant='outline'
            size='sm'
            onClick={onSettingsClick || (() => {})}
          >
            <Settings className='mr-2 h-4 w-4' />
            Configuración
          </Button>
        </div>
      </div>
    </div>
  );
}


