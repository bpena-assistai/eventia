/**
 * Componente para seleccionar tipos de entrada
 */

import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Minus, Plus } from 'lucide-react';
import { formatPrice } from '../../utils';
import type { TicketType } from 'wasp/entities';

interface TicketSelectorProps {
  ticketTypes: TicketType[];
  selectedTickets: Record<string, number>;
  onQuantityChange: (ticketTypeId: string, quantity: number) => void;
}

export function TicketSelector({ ticketTypes, selectedTickets, onQuantityChange }: TicketSelectorProps) {
  const calculateTotal = () => {
    return ticketTypes.reduce((total, ticketType) => {
      const quantity = selectedTickets[ticketType.id] || 0;
      return total + ticketType.price * quantity;
    }, 0);
  };

  if (ticketTypes.length === 0) {
    return (
      <div className='text-center py-8'>
        <p className='text-muted-foreground'>No hay entradas disponibles</p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      {ticketTypes.map((ticketType) => {
        const quantity = selectedTickets[ticketType.id] || 0;
        const available =
          ticketType.quantityAvailable === null
            ? Infinity
            : ticketType.quantityAvailable - ticketType.quantitySold - ticketType.quantityReserved;

        return (
          <div key={ticketType.id} className='border rounded-lg p-4 hover:border-primary transition-colors'>
            <div className='flex justify-between items-start mb-3'>
              <div className='flex-1'>
                <p className='font-semibold text-lg'>{ticketType.name}</p>
                {ticketType.description && (
                  <p className='text-sm text-muted-foreground mt-1'>{ticketType.description}</p>
                )}
                {available !== Infinity && (
                  <p className='text-xs text-muted-foreground mt-1'>
                    {available > 0 ? `${available} disponibles` : 'Agotado'}
                  </p>
                )}
              </div>
              <div className='text-right ml-4'>
                <p className='text-xl font-bold'>{formatPrice(ticketType.price)}</p>
              </div>
            </div>

            <div className='flex items-center gap-3'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => onQuantityChange(ticketType.id, Math.max(0, quantity - 1))}
                disabled={quantity === 0}
                className='h-9 w-9 p-0'
              >
                <Minus className='h-4 w-4' />
              </Button>
              <Input
                type='number'
                min='0'
                max={available}
                value={quantity}
                onChange={(e) => {
                  const newQuantity = parseInt(e.target.value) || 0;
                  const clampedQuantity = Math.min(Math.max(0, newQuantity), available);
                  onQuantityChange(ticketType.id, clampedQuantity);
                }}
                className='w-20 text-center font-semibold'
                disabled={available === 0}
              />
              <Button
                variant='outline'
                size='sm'
                onClick={() => onQuantityChange(ticketType.id, quantity + 1)}
                disabled={available !== Infinity && quantity >= available}
                className='h-9 w-9 p-0'
              >
                <Plus className='h-4 w-4' />
              </Button>
              {quantity > 0 && (
                <div className='ml-auto text-right'>
                  <p className='text-sm text-muted-foreground'>Subtotal</p>
                  <p className='font-semibold'>{formatPrice(ticketType.price * quantity)}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {Object.values(selectedTickets).some((qty) => qty > 0) && (
        <div className='border-t pt-4 mt-4'>
          <div className='flex justify-between items-center'>
            <span className='text-lg font-semibold'>Total</span>
            <span className='text-2xl font-bold text-primary'>{formatPrice(calculateTotal())}</span>
          </div>
        </div>
      )}
    </div>
  );
}


