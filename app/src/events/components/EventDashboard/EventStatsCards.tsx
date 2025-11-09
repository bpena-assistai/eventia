/**
 * Tarjetas de Estadísticas del Dashboard
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { DollarSign, Users, Ticket, CheckCircle } from 'lucide-react';
import { formatPrice } from '../../utils';

interface EventStats {
  totalRevenue: number;
  totalTicketsSold: number;
  totalTicketsUsed: number;
  paidOrders: number;
  totalOrders: number;
}

interface EventStatsCardsProps {
  stats: EventStats;
}

export function EventStatsCards({ stats }: EventStatsCardsProps) {
  return (
    <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8'>
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Revenue Total</CardTitle>
          <DollarSign className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{formatPrice(stats.totalRevenue)}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Entradas Vendidas</CardTitle>
          <Ticket className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.totalTicketsSold}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Check-ins</CardTitle>
          <CheckCircle className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.totalTicketsUsed}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Órdenes</CardTitle>
          <Users className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.paidOrders} / {stats.totalOrders}</div>
          <p className='text-xs text-muted-foreground'>Pagadas / Total</p>
        </CardContent>
      </Card>
    </div>
  );
}


