/**
 * Componente de estadísticas de entrada y check-in
 */

import { useQuery } from 'wasp/client/operations';
import { getCheckInStats, getCheckInHistory } from 'wasp/client/operations';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Loader2, CheckCircle2, XCircle, Users, TrendingUp, Clock, User } from 'lucide-react';
import { CheckInHistory } from '../CheckIn/CheckInHistory';

interface EntryStatsTabProps {
  eventId: string;
}

export function EntryStatsTab({ eventId }: EntryStatsTabProps) {
  const { data: stats, isLoading: statsLoading } = useQuery(getCheckInStats, { eventId });
  const { data: history, isLoading: historyLoading } = useQuery(getCheckInHistory, { eventId, limit: 20 });

  if (statsLoading || historyLoading) {
    return (
      <div className='text-center py-8'>
        <Loader2 className='h-6 w-6 animate-spin mx-auto mb-2 text-muted-foreground' />
        <p className='text-muted-foreground'>Cargando estadísticas...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className='text-center py-8'>
        <p className='text-muted-foreground'>No se pudieron cargar las estadísticas</p>
      </div>
    );
  }

  const statsData = stats as {
    totalCheckedIn: number;
    checkedInToday: number;
    totalTickets: number;
    pendingCheckIns: number;
    totalCheckIns: number;
    invalidCheckIns: number;
    checkInRate: number;
  };

  // Preparar historial para el componente CheckInHistory
  const historyData = Array.isArray(history) ? history.map((checkIn: any) => ({
    valid: checkIn.ticket?.status === 'used',
    message: checkIn.ticket?.status === 'used' 
      ? `Check-in exitoso: ${checkIn.ticket?.attendeeName || checkIn.ticket?.owner?.email || 'Invitado'}`
      : 'Check-in inválido',
    ticket: checkIn.ticket,
    timestamp: new Date(checkIn.createdAt),
  })) : [];

  return (
    <div className='space-y-6'>
      {/* Estadísticas principales */}
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total de Escaneos</CardTitle>
            <Clock className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{statsData.totalCheckIns}</div>
            <p className='text-xs text-muted-foreground'>Intentos de check-in</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Check-ins Válidos</CardTitle>
            <CheckCircle2 className='h-4 w-4 text-green-600' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-green-600'>{statsData.totalCheckedIn}</div>
            <p className='text-xs text-muted-foreground'>
              {statsData.totalTickets > 0 
                ? `${statsData.checkInRate.toFixed(1)}% del total`
                : 'Sin tickets'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Check-ins Inválidos</CardTitle>
            <XCircle className='h-4 w-4 text-red-600' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-red-600'>{statsData.invalidCheckIns}</div>
            <p className='text-xs text-muted-foreground'>Intentos fallidos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Pendientes</CardTitle>
            <Users className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{statsData.pendingCheckIns}</div>
            <p className='text-xs text-muted-foreground'>Tickets sin usar</p>
          </CardContent>
        </Card>
      </div>

      {/* Estadísticas adicionales */}
      <div className='grid gap-4 md:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <TrendingUp className='h-5 w-5' />
              Resumen del Día
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Check-ins hoy</span>
                <span className='text-lg font-semibold'>{statsData.checkedInToday}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Total de tickets</span>
                <span className='text-lg font-semibold'>{statsData.totalTickets}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Tasa de check-in</span>
                <Badge variant={statsData.checkInRate >= 80 ? 'default' : statsData.checkInRate >= 50 ? 'secondary' : 'destructive'}>
                  {statsData.checkInRate.toFixed(1)}%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <User className='h-5 w-5' />
              Estado General
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Tickets válidos</span>
                <Badge variant='default'>{statsData.totalCheckedIn}</Badge>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Tickets pendientes</span>
                <Badge variant='secondary'>{statsData.pendingCheckIns}</Badge>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>Intentos inválidos</span>
                <Badge variant='destructive'>{statsData.invalidCheckIns}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Historial reciente */}
      <Card>
        <CardHeader>
          <CardTitle>Historial Reciente de Check-ins</CardTitle>
        </CardHeader>
        <CardContent>
          {historyData.length > 0 ? (
            <CheckInHistory history={historyData} maxItems={20} />
          ) : (
            <div className='text-center py-8'>
              <p className='text-muted-foreground'>No hay historial de check-ins aún</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

