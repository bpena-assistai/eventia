import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'wasp/client/operations';
import { getUserOrder } from 'wasp/client/operations';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { CheckCircle, Ticket, Download } from 'lucide-react';
import { formatPrice } from '../utils';

export default function PurchaseSuccessPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: order, isLoading, error } = useQuery(getUserOrder, { orderId: orderId! });

  if (isLoading) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>Cargando orden...</div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center text-red-500'>Orden no encontrada</div>
        </div>
      </div>
    );
  }

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-3xl px-6 lg:px-8'>
        <div className='text-center mb-8'>
          <CheckCircle className='mx-auto h-16 w-16 text-green-500 mb-4' />
          <h1 className='text-3xl font-bold text-foreground mb-2'>¡Compra Exitosa!</h1>
          <p className='text-muted-foreground'>Gracias por tu compra. Tu orden ha sido procesada correctamente.</p>
        </div>

        <Card className='mb-6'>
          <CardHeader>
            <CardTitle>Resumen de la Orden</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Número de Orden</span>
              <span className='font-medium'>{order.orderNumber}</span>
            </div>
            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Evento</span>
              <span className='font-medium'>{order.event.name}</span>
            </div>
            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Total</span>
              <span className='text-lg font-bold'>{formatPrice(order.totalAmount)}</span>
            </div>
          </CardContent>
        </Card>

        <Card className='mb-6'>
          <CardHeader>
            <CardTitle className='flex items-center'>
              <Ticket className='mr-2 h-5 w-5' />
              Entradas Compradas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {order.tickets.map((ticket: any) => (
                <div key={ticket.id} className='flex items-center justify-between border rounded-lg p-4'>
                  <div>
                    <p className='font-medium'>{ticket.ticketType.name}</p>
                    <p className='text-sm text-muted-foreground'>Ticket: {ticket.ticketNumber}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded ${ticket.status === 'valid' ? 'bg-green-500 text-white' : 'bg-gray-200'}`}>
                    {ticket.status === 'valid' ? 'Válido' : ticket.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className='flex gap-4 justify-center'>
          <Link to='/my-tickets'>
            <Button>
              <Ticket className='mr-2 h-4 w-4' />
              Ver Mis Entradas
            </Button>
          </Link>
          <Button variant='outline'>
            <Download className='mr-2 h-4 w-4' />
            Descargar Entradas
          </Button>
        </div>
      </div>
    </div>
  );
}

