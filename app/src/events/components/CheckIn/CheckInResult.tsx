/**
 * Componente para mostrar el resultado del check-in
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { CheckCircle, XCircle, User, Ticket, Calendar } from 'lucide-react';
import type { Ticket as TicketEntity } from 'wasp/entities';

interface CheckInResultProps {
  valid: boolean;
  message: string;
  ticket?: TicketEntity & {
    ticketType?: { name: string };
    owner?: { email?: string };
  };
  timestamp?: Date;
}

export function CheckInResult({ valid, message, ticket, timestamp }: CheckInResultProps) {
  // Mostrar el resultado si hay un mensaje, incluso si no hay ticket (para errores)
  if (!message && !ticket) {
    return null;
  }

  return (
    <Card className={valid ? 'border-green-500' : 'border-red-500'}>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          {valid ? (
            <CheckCircle className='h-5 w-5 text-green-500' />
          ) : (
            <XCircle className='h-5 w-5 text-red-500' />
          )}
          Resultado del Check-in
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className={`p-4 rounded-lg ${
            valid ? 'bg-green-50 dark:bg-green-950 border border-green-200' : 'bg-red-50 dark:bg-red-950 border border-red-200'
          }`}
        >
          <p className={`font-semibold text-lg mb-4 ${valid ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
            {message}
          </p>

          {ticket && (
            <div className='space-y-3 mt-4 pt-4 border-t border-current/20'>
              <div className='flex items-center gap-2 text-sm'>
                <User className='h-4 w-4' />
                <span className='font-medium'>Asistente:</span>
                <span>{ticket.attendeeName || ticket.owner?.email || 'Sin nombre'}</span>
              </div>

              {ticket.attendeeEmail && (
                <div className='flex items-center gap-2 text-sm'>
                  <span className='font-medium'>Email:</span>
                  <span>{ticket.attendeeEmail}</span>
                </div>
              )}

              {ticket.ticketType && (
                <div className='flex items-center gap-2 text-sm'>
                  <Ticket className='h-4 w-4' />
                  <span className='font-medium'>Tipo de Entrada:</span>
                  <span>{ticket.ticketType.name}</span>
                </div>
              )}

              <div className='flex items-center gap-2 text-sm'>
                <span className='font-medium'>Ticket #:</span>
                <span className='font-mono'>{ticket.ticketNumber}</span>
              </div>

              {timestamp && (
                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                  <Calendar className='h-4 w-4' />
                  <span>{timestamp.toLocaleString('es-ES')}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


