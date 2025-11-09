/**
 * Componente para mostrar el historial de check-ins recientes
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Clock } from 'lucide-react';

interface CheckInHistoryItem {
  valid: boolean;
  message: string;
  ticket?: {
    attendeeName?: string;
    owner?: { email?: string };
    ticketNumber?: string;
  };
  timestamp: Date;
}

interface CheckInHistoryProps {
  history: CheckInHistoryItem[];
  maxItems?: number;
}

export function CheckInHistory({ history, maxItems = 10 }: CheckInHistoryProps) {
  const displayHistory = history.slice(0, maxItems);

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Clock className='h-5 w-5' />
          Historial Reciente
        </CardTitle>
      </CardHeader>
      <CardContent>
        {displayHistory.length === 0 ? (
          <div className='text-center py-8'>
            <p className='text-sm text-muted-foreground'>No hay check-ins recientes</p>
            <p className='text-xs text-muted-foreground mt-1'>Los check-ins aparecerán aquí</p>
          </div>
        ) : (
          <div className='space-y-2 max-h-96 overflow-y-auto'>
            {displayHistory.map((item, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border transition-colors ${
                  item.valid
                    ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800'
                    : 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800'
                }`}
              >
                <div className='flex items-start justify-between gap-2'>
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2 mb-1'>
                      <span
                        className={`text-lg font-bold ${item.valid ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                      >
                        {item.valid ? '✓' : '✗'}
                      </span>
                      <span
                        className={`text-sm font-medium truncate ${item.valid ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}
                      >
                        {item.valid ? 'Válido' : 'Inválido'}
                      </span>
                    </div>
                    {item.ticket && (
                      <p className='text-xs text-muted-foreground truncate'>
                        {item.ticket.attendeeName || item.ticket.owner?.email || 'Sin nombre'}
                      </p>
                    )}
                    {item.ticket?.ticketNumber && (
                      <p className='text-xs font-mono text-muted-foreground mt-1'>
                        #{item.ticket.ticketNumber}
                      </p>
                    )}
                  </div>
                  <span className='text-xs text-muted-foreground whitespace-nowrap'>
                    {item.timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}


