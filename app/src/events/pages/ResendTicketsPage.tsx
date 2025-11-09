/**
 * Página para solicitar reenvío de entradas por correo
 */

import { useState } from 'react';
import { useAction, useQuery } from 'wasp/client/operations';
import { resendTicketsByEmail, getTicketsByEmail } from 'wasp/client/operations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Loader2, Mail, CheckCircle2, Ticket, Calendar, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResendTicketsPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const resendTicketsFn = useAction(resendTicketsByEmail);
  
  const { data: ticketsData, isLoading: isLoadingTickets, refetch } = useQuery(
    getTicketsByEmail,
    email.trim().length > 0 && email.includes('@') ? { email: email.trim() } : undefined,
    { enabled: false } // No buscar automáticamente, solo cuando se presione el botón
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !email.includes('@')) {
      toast.error('Por favor ingresa un correo electrónico válido');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await resendTicketsFn({ email: email.trim() });
      setLastResult(result);
      toast.success(result.message);
      // Refrescar datos para mostrar las entradas encontradas
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Error al enviar las entradas');
      setLastResult(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckTickets = async () => {
    if (!email.trim() || !email.includes('@')) {
      toast.error('Por favor ingresa un correo electrónico válido');
      return;
    }

    try {
      await refetch();
      if (ticketsData && ticketsData.length > 0) {
        toast.success(`Se encontraron ${ticketsData.length} orden${ticketsData.length !== 1 ? 'es' : ''} con entradas`);
      } else {
        toast.error('No se encontraron entradas para este correo');
      }
    } catch (error: any) {
      toast.error('Error al buscar entradas');
    }
  };

  const totalTickets = ticketsData?.reduce((sum: number, order: any) => sum + order.tickets.length, 0) || 0;

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-4xl px-6 lg:px-8'>
        <div className='mb-8 text-center'>
          <Mail className='mx-auto h-12 w-12 text-primary mb-4' />
          <h1 className='text-3xl font-bold text-foreground mb-2'>Reenviar Entradas por Correo</h1>
          <p className='text-muted-foreground'>
            Ingresa tu correo electrónico para recibir todas tus entradas
          </p>
        </div>

        <Card className='mb-6'>
          <CardHeader>
            <CardTitle>Solicitar Reenvío</CardTitle>
            <CardDescription>
              Te enviaremos todas las entradas asociadas a este correo electrónico
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <Label htmlFor='email'>Correo Electrónico</Label>
                <Input
                  id='email'
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='tu@email.com'
                  required
                  className='mt-1'
                />
                <p className='text-xs text-muted-foreground mt-1'>
                  Ingresa el correo que usaste al comprar las entradas
                </p>
              </div>

              <div className='flex gap-2'>
                <Button
                  type='button'
                  variant='outline'
                  onClick={handleCheckTickets}
                  disabled={isSubmitting || !email.trim() || !email.includes('@')}
                >
                  {isLoadingTickets ? (
                    <>
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                      Buscando...
                    </>
                  ) : (
                    'Verificar Entradas'
                  )}
                </Button>
                <Button type='submit' className='flex-1' disabled={isSubmitting || !email.trim() || !email.includes('@')}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Mail className='mr-2 h-4 w-4' />
                      Enviar Entradas
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Resultado del envío */}
        {lastResult && (
          <Card className='mb-6 border-green-500'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-green-600'>
                <CheckCircle2 className='h-5 w-5' />
                Entradas Enviadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-sm'>{lastResult.message}</p>
              <p className='text-xs text-muted-foreground mt-2'>
                Revisa tu bandeja de entrada (y spam) para descargar tus entradas en PDF
              </p>
            </CardContent>
          </Card>
        )}

        {/* Entradas encontradas */}
        {ticketsData && ticketsData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Ticket className='h-5 w-5' />
                Entradas Encontradas ({totalTickets})
              </CardTitle>
              <CardDescription>
                {ticketsData.length} orden{ticketsData.length !== 1 ? 'es' : ''} con entradas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {ticketsData.map((order: any) => (
                  <div key={order.id} className='border rounded-lg p-4'>
                    <div className='flex items-start justify-between mb-3'>
                      <div>
                        <h3 className='font-semibold text-lg'>{order.event.name}</h3>
                        <p className='text-sm text-muted-foreground'>
                          Orden: {order.orderNumber}
                        </p>
                      </div>
                      <span className='px-2 py-1 text-xs rounded bg-green-100 text-green-800'>
                        {order.tickets.length} entrada{order.tickets.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    
                    <div className='space-y-2 text-sm'>
                      {order.event.startDate && (
                        <div className='flex items-center gap-2 text-muted-foreground'>
                          <Calendar className='h-4 w-4' />
                          <span>
                            {new Date(order.event.startDate).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      )}
                      {order.event.locationName && (
                        <div className='flex items-center gap-2 text-muted-foreground'>
                          <MapPin className='h-4 w-4' />
                          <span>{order.event.locationName}</span>
                        </div>
                      )}
                    </div>

                    <div className='mt-3 pt-3 border-t'>
                      <p className='text-xs font-medium mb-2'>Tickets:</p>
                      <div className='space-y-1'>
                        {order.tickets.map((ticket: any) => (
                          <div key={ticket.id} className='flex items-center justify-between text-xs'>
                            <span className='font-mono'>{ticket.ticketNumber}</span>
                            <span className='text-muted-foreground'>{ticket.ticketType.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {ticketsData && ticketsData.length === 0 && email.trim() && (
          <Card>
            <CardContent className='py-8 text-center'>
              <p className='text-muted-foreground'>No se encontraron entradas para este correo electrónico</p>
              <p className='text-xs text-muted-foreground mt-2'>
                Verifica que hayas ingresado el correo correcto o contacta con soporte
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

