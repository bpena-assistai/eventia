/**
 * Página de entrada del evento - Registro en la puerta
 * Permite: venta en puerta, escaneo QR, y búsqueda manual de tickets
 */

import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from 'wasp/client/operations';
import { getEventDashboard } from 'wasp/client/operations';
import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Loader2, ShoppingCart, QrCode, Search, BarChart3 } from 'lucide-react';
import { DoorSaleTab } from '../components/EventEntry/DoorSaleTab';
import { QRScanTab } from '../components/EventEntry/QRScanTab';
import { TicketSearchTab } from '../components/EventEntry/TicketSearchTab';
import { EntryStatsTab } from '../components/EventEntry/EntryStatsTab';

export default function EventEntryPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams] = useSearchParams();
  const { data: dashboard, isLoading, error } = useQuery(getEventDashboard, { eventId: eventId! });
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'sale');

  // Sincronizar tab con query param
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['sale', 'qr', 'search', 'stats'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>
            <Loader2 className='h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground' />
            <p className='text-muted-foreground'>Cargando evento...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center text-red-500'>
            Error al cargar evento: {error?.message || 'Evento no encontrado'}
          </div>
        </div>
      </div>
    );
  }

  const { event } = dashboard;

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-7xl px-6 lg:px-8'>
        <div className='mb-8'>
          <h1 className='text-3xl font-bold text-foreground mb-2'>Registro en la Entrada</h1>
          <p className='text-muted-foreground'>
            {event.name} - {new Date(event.startDate).toLocaleDateString('es-ES')}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
          <TabsList className='grid w-full grid-cols-4'>
            <TabsTrigger value='sale' className='flex items-center gap-2'>
              <ShoppingCart className='h-4 w-4' />
              Venta en Puerta
            </TabsTrigger>
            <TabsTrigger value='qr' className='flex items-center gap-2'>
              <QrCode className='h-4 w-4' />
              Escanear QR
            </TabsTrigger>
            <TabsTrigger value='search' className='flex items-center gap-2'>
              <Search className='h-4 w-4' />
              Buscar Ticket
            </TabsTrigger>
            <TabsTrigger value='stats' className='flex items-center gap-2'>
              <BarChart3 className='h-4 w-4' />
              Estadísticas
            </TabsTrigger>
          </TabsList>

          <TabsContent value='sale' className='mt-6'>
            <DoorSaleTab eventId={eventId!} event={event} />
          </TabsContent>

          <TabsContent value='qr' className='mt-6'>
            <QRScanTab eventId={eventId!} />
          </TabsContent>

          <TabsContent value='search' className='mt-6'>
            <TicketSearchTab eventId={eventId!} />
          </TabsContent>

          <TabsContent value='stats' className='mt-6'>
            <EntryStatsTab eventId={eventId!} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

