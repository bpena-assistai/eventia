import { useParams } from 'react-router-dom';
import { useQuery, useAction } from 'wasp/client/operations';
import { getPublicEvent, createPurchaseOrder } from 'wasp/client/operations';
import { useState } from 'react';
import { EventHero } from '../components/PublicEvent/EventHero';
import { EventDetails } from '../components/PublicEvent/EventDetails';
import { EventLocation } from '../components/PublicEvent/EventLocation';
import { TicketTypesList } from '../components/PublicEvent/TicketTypesList';
import { CountdownTimer } from '../components/PublicEvent/CountdownTimer';
import { SocialShare } from '../components/PublicEvent/SocialShare';
import toast from 'react-hot-toast';

export default function PublicEventPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: event, isLoading, error } = useQuery(getPublicEvent, { slug: slug! });
  const createPurchaseOrderFn = useAction(createPurchaseOrder);
  const [selectedTickets, setSelectedTickets] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  if (isLoading) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>Cargando evento...</div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>
            <h1 className='text-2xl font-bold text-foreground mb-2'>Evento no encontrado</h1>
            <p className='text-muted-foreground mb-4'>
              {error?.message || 'El evento que buscas no existe o no está disponible públicamente.'}
            </p>
            <p className='text-sm text-muted-foreground'>
              Si eres el organizador, asegúrate de que el evento esté publicado y sea público.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (ticketTypeId: string, quantity: number) => {
    setSelectedTickets((prev) => ({
      ...prev,
      [ticketTypeId]: quantity > 0 ? quantity : 0,
    }));
  };

  const handleCheckout = async (buyerData: { email: string; name?: string; phone?: string }) => {
    const ticketTypes = Object.entries(selectedTickets)
      .filter(([_, quantity]) => quantity > 0)
      .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity }));

    if (ticketTypes.length === 0) {
      toast.error('Selecciona al menos una entrada');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await createPurchaseOrderFn({
        eventId: event.id,
        ticketTypes,
        buyerEmail: buyerData.email,
        buyerName: buyerData.name,
        buyerPhone: buyerData.phone,
      });

      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      } else {
        // Orden gratuita procesada
        window.location.href = `/order/${result.orderId}/success`;
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al procesar la compra');
    } finally {
      setIsProcessing(false);
    }
  };

  const eventUrl = `${window.location.origin}/e/${event.slug}`;

  return (
    <div className='min-h-screen bg-background'>
      <EventHero event={event} />

      <div className='mx-auto max-w-7xl px-6 lg:px-8 py-10'>
        <div className='mb-6'>
          <SocialShare eventName={event.name} eventUrl={eventUrl} eventDescription={event.shortDescription || undefined} />
        </div>

        <div className='grid gap-8 lg:grid-cols-3'>
          {/* Event Details */}
          <div className='lg:col-span-2 space-y-6'>
            <CountdownTimer targetDate={event.startDate} />
            <EventDetails event={event} />
            <EventLocation event={event} />
          </div>

          {/* Ticket Selection */}
          <div className='lg:col-span-1'>
            <TicketTypesList
              ticketTypes={event.ticketTypes}
              selectedTickets={selectedTickets}
              onQuantityChange={handleQuantityChange}
              onCheckout={handleCheckout}
              isLoading={isProcessing}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
