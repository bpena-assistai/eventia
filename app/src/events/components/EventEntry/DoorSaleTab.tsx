/**
 * Componente para venta de tickets en la puerta
 */

import { useState } from 'react';
import { useAction, useQuery } from 'wasp/client/operations';
import { createTicketAtDoor } from 'wasp/client/operations';
import { getEventDashboard } from 'wasp/client/operations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatPrice } from '../../utils';
import type { Event, TicketType } from 'wasp/entities';

interface DoorSaleTabProps {
  eventId: string;
  event: Event;
}

export function DoorSaleTab({ eventId, event }: DoorSaleTabProps) {
  const { data: dashboard } = useQuery(getEventDashboard, { eventId });
  const createTicketAtDoorFn = useAction(createTicketAtDoor);
  
  const [formData, setFormData] = useState({
    ticketTypeId: '',
    attendeeName: '',
    attendeeEmail: '',
    attendeePhone: '',
    paymentMethod: 'cash' as 'cash' | 'card',
    paymentReference: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastCreatedTicket, setLastCreatedTicket] = useState<any>(null);

  const ticketTypes = dashboard?.event?.ticketTypes || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validar que se seleccionó un tipo de entrada
      if (!formData.ticketTypeId) {
        toast.error('Selecciona un tipo de entrada');
        setIsSubmitting(false);
        return;
      }

      // Validar referencia de pago si es tarjeta
      if (formData.paymentMethod === 'card' && !formData.paymentReference.trim()) {
        toast.error('El número de referencia de pago es obligatorio para pagos con tarjeta');
        setIsSubmitting(false);
        return;
      }

      const ticket = await createTicketAtDoorFn({
        eventId,
        ticketTypeId: formData.ticketTypeId,
        attendeeName: formData.attendeeName,
        attendeeEmail: formData.attendeeEmail,
        attendeePhone: formData.attendeePhone || null,
        paymentMethod: formData.paymentMethod,
        paymentReference: formData.paymentMethod === 'card' ? formData.paymentReference : null,
      });

      setLastCreatedTicket(ticket);
      toast.success('Ticket creado exitosamente');
      
      // Resetear formulario
      setFormData({
        ticketTypeId: '',
        attendeeName: '',
        attendeeEmail: '',
        attendeePhone: '',
        paymentMethod: 'cash',
        paymentReference: '',
      });
    } catch (error: any) {
      toast.error(error.message || 'Error al crear el ticket');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedTicketType = ticketTypes.find((tt: TicketType) => tt.id === formData.ticketTypeId);
  const isFree = selectedTicketType?.price === 0;

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle>Venta de Entrada en la Puerta</CardTitle>
          <CardDescription>
            Registra la venta de una entrada directamente en la entrada del evento
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Tipo de Entrada */}
            <div>
              <Label htmlFor='ticketType'>Tipo de Entrada *</Label>
              <Select
                value={formData.ticketTypeId}
                onValueChange={(value) => setFormData({ ...formData, ticketTypeId: value })}
                required
              >
                <SelectTrigger id='ticketType'>
                  <SelectValue placeholder='Selecciona un tipo de entrada' />
                </SelectTrigger>
                <SelectContent>
                  {ticketTypes
                    .filter((tt: TicketType) => tt.isActive)
                    .map((tt: TicketType) => {
                      const available = tt.quantityAvailable
                        ? tt.quantityAvailable - tt.quantitySold - (tt.quantityReserved || 0)
                        : null;
                      return (
                        <SelectItem key={tt.id} value={tt.id} disabled={available !== null && available <= 0}>
                          {tt.name} - {formatPrice(tt.price)}
                          {available !== null && ` (${available > 0 ? `${available} disp.` : 'Agotado'})`}
                        </SelectItem>
                      );
                    })}
                </SelectContent>
              </Select>
            </div>

            {/* Información del Asistente */}
            <div className='space-y-4'>
              <h3 className='font-semibold'>Información del Asistente</h3>
              
              <div>
                <Label htmlFor='attendeeName'>Nombre Completo *</Label>
                <Input
                  id='attendeeName'
                  value={formData.attendeeName}
                  onChange={(e) => setFormData({ ...formData, attendeeName: e.target.value })}
                  placeholder='Juan Pérez'
                  required
                />
              </div>

              <div>
                <Label htmlFor='attendeeEmail'>Email *</Label>
                <Input
                  id='attendeeEmail'
                  type='email'
                  value={formData.attendeeEmail}
                  onChange={(e) => setFormData({ ...formData, attendeeEmail: e.target.value })}
                  placeholder='juan@example.com'
                  required
                />
              </div>

              <div>
                <Label htmlFor='attendeePhone'>Teléfono</Label>
                <Input
                  id='attendeePhone'
                  type='tel'
                  value={formData.attendeePhone}
                  onChange={(e) => setFormData({ ...formData, attendeePhone: e.target.value })}
                  placeholder='+1 234 567 8900'
                />
              </div>
            </div>

            {/* Método de Pago */}
            {!isFree && (
              <div className='space-y-4'>
                <h3 className='font-semibold'>Método de Pago</h3>
                
                <Select
                  value={formData.paymentMethod}
                  onValueChange={(value) => setFormData({ ...formData, paymentMethod: value as 'cash' | 'card', paymentReference: '' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='cash'>Efectivo</SelectItem>
                    <SelectItem value='card'>Tarjeta</SelectItem>
                  </SelectContent>
                </Select>

                {formData.paymentMethod === 'card' && (
                  <div>
                    <Label htmlFor='paymentReference'>Número de Referencia de Pago *</Label>
                    <Input
                      id='paymentReference'
                      value={formData.paymentReference}
                      onChange={(e) => setFormData({ ...formData, paymentReference: e.target.value })}
                      placeholder='Ej: TRANS-123456'
                      required={formData.paymentMethod === 'card'}
                    />
                    <p className='text-xs text-muted-foreground mt-1'>
                      Ingresa el número de referencia de la transacción con tarjeta
                    </p>
                  </div>
                )}
              </div>
            )}

            {isFree && (
              <div className='p-4 bg-muted rounded-lg'>
                <p className='text-sm text-muted-foreground'>
                  Esta entrada es gratuita. No se requiere información de pago.
                </p>
              </div>
            )}

            <Button type='submit' className='w-full' size='lg' disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  Creando ticket...
                </>
              ) : (
                'Crear Ticket'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Ticket Creado */}
      {lastCreatedTicket && (
        <Card className='border-green-500'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-green-600'>
              <CheckCircle2 className='h-5 w-5' />
              Ticket Creado Exitosamente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-2 text-sm'>
              <p>
                <span className='font-semibold'>Número de Ticket:</span> {lastCreatedTicket.ticketNumber}
              </p>
              <p>
                <span className='font-semibold'>Asistente:</span> {lastCreatedTicket.attendeeName}
              </p>
              <p>
                <span className='font-semibold'>Email:</span> {lastCreatedTicket.attendeeEmail}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

