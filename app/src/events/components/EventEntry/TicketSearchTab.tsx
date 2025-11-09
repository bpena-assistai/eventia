/**
 * Componente para búsqueda manual de tickets
 */

import { useState, useEffect } from 'react';
import { useQuery, useAction } from 'wasp/client/operations';
import { searchEventTickets, verifyTicketQR } from 'wasp/client/operations';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Search, Loader2, CheckCircle2, XCircle, User, Mail, Phone, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { playSuccessSound, playErrorSound } from '../CheckIn/sounds';

interface TicketSearchTabProps {
  eventId: string;
}

export function TicketSearchTab({ eventId }: TicketSearchTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const verifyTicketQRFn = useAction(verifyTicketQR);

  // Debounce para búsqueda en tiempo real
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: tickets, isLoading } = useQuery(
    searchEventTickets,
    debouncedSearch.length >= 2 ? { eventId, search: debouncedSearch } : undefined,
    { enabled: debouncedSearch.length >= 2 }
  );

  const handleCheckIn = async (ticket: any) => {
    if (ticket.status === 'used') {
      toast.error('Este ticket ya fue usado');
      return;
    }

    if (ticket.status === 'cancelled' || ticket.status === 'refunded') {
      toast.error('Este ticket ha sido cancelado o reembolsado');
      return;
    }

    try {
      const result = await verifyTicketQRFn({
        qrCode: ticket.qrCode,
        eventId,
        location: 'Entrada Principal',
        deviceInfo: navigator.userAgent,
      });

      if (result.valid) {
        toast.success(result.message);
        playSuccessSound();
        // Recargar resultados
        setDebouncedSearch(debouncedSearch);
      } else {
        toast.error(result.message);
        playErrorSound();
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al hacer check-in');
      playErrorSound();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'valid':
        return <Badge variant='default'>Válido</Badge>;
      case 'used':
        return <Badge variant='secondary'>Usado</Badge>;
      case 'cancelled':
        return <Badge variant='destructive'>Cancelado</Badge>;
      case 'refunded':
        return <Badge variant='destructive'>Reembolsado</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle>Buscar Ticket</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
            <Input
              placeholder='Buscar por número de ticket, nombre, email o teléfono...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='pl-9'
            />
          </div>
          <p className='text-xs text-muted-foreground mt-2'>
            Escribe al menos 2 caracteres para buscar
          </p>
        </CardContent>
      </Card>

      {isLoading && debouncedSearch.length >= 2 && (
        <div className='text-center py-8'>
          <Loader2 className='h-6 w-6 animate-spin mx-auto mb-2 text-muted-foreground' />
          <p className='text-muted-foreground'>Buscando tickets...</p>
        </div>
      )}

      {!isLoading && debouncedSearch.length >= 2 && tickets && (
        <>
          {tickets.length === 0 ? (
            <Card>
              <CardContent className='py-8 text-center'>
                <p className='text-muted-foreground'>No se encontraron tickets</p>
              </CardContent>
            </Card>
          ) : (
            <div className='space-y-4'>
              <p className='text-sm text-muted-foreground'>
                {tickets.length} ticket{tickets.length !== 1 ? 's' : ''} encontrado{tickets.length !== 1 ? 's' : ''}
              </p>
              {tickets.map((ticket: any) => (
                <Card key={ticket.id}>
                  <CardContent className='pt-6'>
                    <div className='flex items-start justify-between mb-4'>
                      <div className='flex-1'>
                        <div className='flex items-center gap-2 mb-2'>
                          <Ticket className='h-4 w-4 text-muted-foreground' />
                          <span className='font-mono text-sm font-semibold'>{ticket.ticketNumber}</span>
                          {getStatusBadge(ticket.status)}
                        </div>
                        <div className='space-y-1 text-sm'>
                          {ticket.attendeeName && (
                            <div className='flex items-center gap-2'>
                              <User className='h-3 w-3 text-muted-foreground' />
                              <span>{ticket.attendeeName}</span>
                            </div>
                          )}
                          {ticket.attendeeEmail && (
                            <div className='flex items-center gap-2'>
                              <Mail className='h-3 w-3 text-muted-foreground' />
                              <span>{ticket.attendeeEmail}</span>
                            </div>
                          )}
                          {ticket.attendeePhone && (
                            <div className='flex items-center gap-2'>
                              <Phone className='h-3 w-3 text-muted-foreground' />
                              <span>{ticket.attendeePhone}</span>
                            </div>
                          )}
                          <div className='pt-2 border-t mt-2'>
                            <span className='text-muted-foreground'>Tipo: </span>
                            <span className='font-medium'>{ticket.ticketType.name}</span>
                          </div>
                          {ticket.checkedInAt && (
                            <div className='text-xs text-muted-foreground'>
                              Check-in: {new Date(ticket.checkedInAt).toLocaleString('es-ES')}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className='flex flex-col gap-2'>
                        {ticket.status === 'valid' ? (
                          <Button
                            size='sm'
                            onClick={() => handleCheckIn(ticket)}
                            className='gap-2'
                          >
                            <CheckCircle2 className='h-4 w-4' />
                            Check-in
                          </Button>
                        ) : ticket.status === 'used' ? (
                          <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                            <XCircle className='h-4 w-4' />
                            Ya usado
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {debouncedSearch.length < 2 && (
        <Card>
          <CardContent className='py-8 text-center'>
            <p className='text-muted-foreground'>
              Escribe al menos 2 caracteres para buscar tickets
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

