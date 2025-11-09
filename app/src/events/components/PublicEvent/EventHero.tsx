/**
 * Hero section del evento público
 */

import { Calendar, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Event } from 'wasp/entities';

interface EventHeroProps {
  event: Event;
}

export function EventHero({ event }: EventHeroProps) {
  const startDate = new Date(event.startDate);
  const timeUntilEvent = formatDistanceToNow(startDate, { addSuffix: true });

  return (
    <div className='relative'>
      {event.bannerUrl ? (
        <div
          className='h-64 md:h-96 bg-cover bg-center relative'
          style={{ backgroundImage: `url(${event.bannerUrl})` }}
        >
          <div className='absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-transparent' />
          <div className='relative h-full flex items-end'>
            <div className='container mx-auto px-6 lg:px-8 pb-8'>
              <h1 className='text-4xl md:text-5xl font-bold text-foreground mb-4'>{event.name}</h1>
              {event.shortDescription && (
                <p className='text-lg text-foreground/90 max-w-2xl'>{event.shortDescription}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className='bg-gradient-primary h-64 md:h-96 flex items-center'>
          <div className='container mx-auto px-6 lg:px-8'>
            <h1 className='text-4xl md:text-5xl font-bold text-foreground mb-4'>{event.name}</h1>
            {event.shortDescription && (
              <p className='text-lg text-foreground/90 max-w-2xl'>{event.shortDescription}</p>
            )}
          </div>
        </div>
      )}

      <div className='container mx-auto px-6 lg:px-8 -mt-8 relative z-10'>
        <div className='bg-card border rounded-lg shadow-lg p-4 flex flex-wrap items-center gap-4'>
          <div className='flex items-center gap-2'>
            <Calendar className='h-5 w-5 text-primary' />
            <div>
              <p className='font-semibold'>
                {startDate.toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p className='text-sm text-muted-foreground'>
                {startDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <Clock className='h-5 w-5 text-primary' />
            <p className='text-sm text-muted-foreground'>{timeUntilEvent}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

