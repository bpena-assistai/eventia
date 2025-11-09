/**
 * Componente de ubicación del evento con Google Maps
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { MapPin, Globe, ExternalLink } from 'lucide-react';
import type { Event } from 'wasp/entities';

interface EventLocationProps {
  event: Event;
}

export function EventLocation({ event }: EventLocationProps) {
  if (event.isOnline) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Globe className='h-5 w-5' />
            Evento Online
          </CardTitle>
        </CardHeader>
        <CardContent>
          {event.onlineUrl ? (
            <div>
              <p className='text-sm text-muted-foreground mb-2'>
                Este evento se realizará online. Únete usando el siguiente enlace:
              </p>
              <a
                href={event.onlineUrl}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-2 text-primary hover:underline font-medium'
              >
                {event.onlineUrl}
                <ExternalLink className='h-4 w-4' />
              </a>
            </div>
          ) : (
            <p className='text-muted-foreground'>El enlace del evento online se proporcionará más cerca de la fecha.</p>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!event.locationName && !event.address) {
    return null;
  }

  const address = [event.address, event.city, event.country].filter(Boolean).join(', ');
  const mapUrl = event.latitude && event.longitude
    ? `https://www.google.com/maps?q=${event.latitude},${event.longitude}`
    : address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <MapPin className='h-5 w-5' />
          Ubicación
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div>
          {event.locationName && (
            <p className='font-semibold text-lg mb-1'>{event.locationName}</p>
          )}
          {event.address && (
            <p className='text-muted-foreground'>{event.address}</p>
          )}
          {(event.city || event.country) && (
            <p className='text-muted-foreground'>
              {[event.city, event.country].filter(Boolean).join(', ')}
            </p>
          )}
        </div>

        {mapUrl && (
          <div className='mt-4'>
            <a
              href={mapUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium'
            >
              Ver en Google Maps
              <ExternalLink className='h-4 w-4' />
            </a>
            {event.latitude && event.longitude && (
              <div className='mt-4 rounded-lg overflow-hidden border'>
                <iframe
                  width='100%'
                  height='300'
                  style={{ border: 0 }}
                  loading='lazy'
                  allowFullScreen
                  referrerPolicy='no-referrer-when-downgrade'
                  src={`https://www.google.com/maps/embed/v1/place?key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY || ''}&q=${event.latitude},${event.longitude}`}
                />
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}


