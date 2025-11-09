/**
 * Componente de detalles del evento
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import type { Event } from 'wasp/entities';

interface EventDetailsProps {
  event: Event;
}

export function EventDetails({ event }: EventDetailsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Acerca del Evento</CardTitle>
      </CardHeader>
      <CardContent>
        {event.description ? (
          <div
            className='prose max-w-none dark:prose-invert'
            dangerouslySetInnerHTML={{ __html: event.description }}
          />
        ) : (
          <p className='text-muted-foreground'>No hay descripción disponible para este evento.</p>
        )}

        {event.tags && event.tags.length > 0 && (
          <div className='mt-6 flex flex-wrap gap-2'>
            {event.tags.map((tag, index) => (
              <Badge key={index} variant='secondary'>
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {event.category && (
          <div className='mt-4'>
            <Badge variant='outline'>{event.category}</Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


