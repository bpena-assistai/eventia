/**
 * Componente para mostrar estadísticas de check-in
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Users, CheckCircle, XCircle, TrendingUp } from 'lucide-react';

interface CheckInStatsProps {
  totalScans: number;
  validScans: number;
  invalidScans: number;
}

export function CheckInStats({ totalScans, validScans, invalidScans }: CheckInStatsProps) {
  const successRate = totalScans > 0 ? Math.round((validScans / totalScans) * 100) : 0;

  return (
    <div className='grid gap-4 md:grid-cols-3'>
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Total Escaneos</CardTitle>
          <Users className='h-4 w-4 text-muted-foreground' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{totalScans}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Check-ins Válidos</CardTitle>
          <CheckCircle className='h-4 w-4 text-green-500' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold text-green-600'>{validScans}</div>
          <p className='text-xs text-muted-foreground mt-1'>{successRate}% éxito</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Check-ins Inválidos</CardTitle>
          <XCircle className='h-4 w-4 text-red-500' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold text-red-600'>{invalidScans}</div>
          <p className='text-xs text-muted-foreground mt-1'>{100 - successRate}% error</p>
        </CardContent>
      </Card>
    </div>
  );
}


