/**
 * Lista de tipos de entrada para el evento público
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Ticket } from 'lucide-react';
import { TicketSelector } from '../TicketSelector/TicketSelector';
import { CheckoutForm } from '../CheckoutForm/CheckoutForm';
import type { TicketType } from 'wasp/entities';

interface TicketTypesListProps {
  ticketTypes: TicketType[];
  selectedTickets: Record<string, number>;
  onQuantityChange: (ticketTypeId: string, quantity: number) => void;
  onCheckout: (buyerData: { email: string; name?: string; phone?: string }) => Promise<void>;
  isLoading?: boolean;
}

export function TicketTypesList({
  ticketTypes,
  selectedTickets,
  onQuantityChange,
  onCheckout,
  isLoading = false,
}: TicketTypesListProps) {
  const calculateTotal = () => {
    return ticketTypes.reduce((total, ticketType) => {
      const quantity = selectedTickets[ticketType.id] || 0;
      return total + ticketType.price * quantity;
    }, 0);
  };

  const selectedTicketsCount = Object.values(selectedTickets).reduce((sum, qty) => sum + qty, 0);

  return (
    <Card className='sticky top-4'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Ticket className='h-5 w-5' />
          Entradas
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-6'>
        <TicketSelector
          ticketTypes={ticketTypes}
          selectedTickets={selectedTickets}
          onQuantityChange={onQuantityChange}
        />

        {selectedTicketsCount > 0 && (
          <CheckoutForm
            total={calculateTotal()}
            selectedTicketsCount={selectedTicketsCount}
            onSubmit={onCheckout}
            isLoading={isLoading}
          />
        )}
      </CardContent>
    </Card>
  );
}


