/**
 * Tab de Analytics con gráficos
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { formatPrice } from '../../utils';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';

interface AnalyticsTabProps {
  revenueByTicketType: Array<{
    ticketTypeId: string;
    ticketTypeName: string;
    sold: number;
    available: number | null;
    revenue: number;
  }>;
  salesByDate: Array<{
    date: string;
    count: number;
    revenue: number;
  }>;
}

export function AnalyticsTab({ revenueByTicketType, salesByDate }: AnalyticsTabProps) {
  // Gráfico de Revenue por Tipo de Entrada
  const revenueChartOptions: ApexOptions = {
    chart: {
      type: 'bar' as const,
      toolbar: { show: false },
    },
    xaxis: {
      categories: revenueByTicketType.map((item) => item.ticketTypeName),
    },
    yaxis: {
      labels: {
        formatter: (value: number) => formatPrice(value),
      },
    },
    dataLabels: {
      enabled: false,
    },
    colors: ['#056047'],
  };

  const revenueChartSeries = [
    {
      name: 'Revenue',
      data: revenueByTicketType.map((item) => item.revenue),
    },
  ];

  // Gráfico de Ventas por Fecha
  const salesChartOptions: ApexOptions = {
    chart: {
      type: 'line' as const,
      toolbar: { show: false },
    },
    xaxis: {
      categories: salesByDate.map((item) => {
        const date = new Date(item.date);
        return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
      }),
    },
    yaxis: {
      labels: {
        formatter: (value: number) => `$${value.toFixed(0)}`,
      },
    },
    stroke: {
      curve: 'smooth' as const,
      width: 2,
    },
    colors: ['#056047'],
  };

  const salesChartSeries = [
    {
      name: 'Revenue',
      data: salesByDate.map((item) => item.revenue / 100),
    },
    {
      name: 'Órdenes',
      data: salesByDate.map((item) => item.count),
    },
  ];

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle>Revenue por Tipo de Entrada</CardTitle>
        </CardHeader>
        <CardContent>
          {revenueByTicketType.length === 0 ? (
            <p className='text-sm text-muted-foreground text-center py-4'>
              No hay datos de revenue aún
            </p>
          ) : (
            <>
              <div className='h-64'>
                <Chart
                  options={revenueChartOptions}
                  series={revenueChartSeries}
                  type='bar'
                  height='100%'
                />
              </div>
              <div className='mt-4 space-y-2'>
                {revenueByTicketType.map((item) => (
                  <div key={item.ticketTypeId} className='flex items-center justify-between p-2 border rounded'>
                    <div>
                      <p className='font-medium'>{item.ticketTypeName}</p>
                      <p className='text-sm text-muted-foreground'>
                        {item.sold} vendidas {item.available !== null && `(${item.available} disponibles)`}
                      </p>
                    </div>
                    <p className='text-lg font-bold'>{formatPrice(item.revenue)}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ventas por Fecha</CardTitle>
        </CardHeader>
        <CardContent>
          {salesByDate.length === 0 ? (
            <p className='text-sm text-muted-foreground text-center py-4'>
              No hay datos de ventas aún
            </p>
          ) : (
            <div className='h-64'>
              <Chart
                options={salesChartOptions}
                series={salesChartSeries}
                type='line'
                height='100%'
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

