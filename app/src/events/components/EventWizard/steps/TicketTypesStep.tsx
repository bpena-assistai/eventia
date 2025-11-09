/**
 * Paso 3: Tipos de Entrada
 */

import { useState } from 'react';
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Textarea } from '../../../../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Plus, Trash2 } from 'lucide-react';
import type { EventWizardData } from '../EventWizard';

interface TicketTypesStepProps {
  formData: EventWizardData;
  updateFormData: (updates: Partial<EventWizardData>) => void;
}

export function TicketTypesStep({ formData, updateFormData }: TicketTypesStepProps) {
  const addTicketType = () => {
    updateFormData({
      ticketTypes: [
        ...formData.ticketTypes,
        {
          name: '',
          description: '',
          price: 0,
          quantityAvailable: null,
          saleStartDate: '',
          saleEndDate: '',
          maxPerOrder: null,
          minPerOrder: 1,
          isActive: true,
        },
      ],
    });
  };

  const removeTicketType = (index: number) => {
    const newTicketTypes = formData.ticketTypes.filter((_, i) => i !== index);
    updateFormData({ ticketTypes: newTicketTypes });
  };

  const updateTicketType = (index: number, updates: Partial<EventWizardData['ticketTypes'][0]>) => {
    const newTicketTypes = [...formData.ticketTypes];
    newTicketTypes[index] = { ...newTicketTypes[index], ...updates };
    updateFormData({ ticketTypes: newTicketTypes });
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h3 className='text-lg font-semibold'>Tipos de Entrada</h3>
          <p className='text-sm text-muted-foreground'>
            Define los diferentes tipos de entradas para tu evento
          </p>
        </div>
        <Button type='button' onClick={addTicketType} variant='outline' size='sm'>
          <Plus className='mr-2 h-4 w-4' />
          Agregar Tipo
        </Button>
      </div>

      {formData.ticketTypes.length === 0 ? (
        <Card className='border-dashed'>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <p className='text-muted-foreground mb-4'>No hay tipos de entrada definidos</p>
            <Button type='button' onClick={addTicketType} variant='outline'>
              <Plus className='mr-2 h-4 w-4' />
              Agregar Primer Tipo de Entrada
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className='space-y-4'>
          {formData.ticketTypes.map((ticketType, index) => (
            <Card key={index}>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-4'>
                <CardTitle className='text-base'>Tipo de Entrada {index + 1}</CardTitle>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={() => removeTicketType(index)}
                  className='text-destructive hover:text-destructive'
                >
                  <Trash2 className='h-4 w-4' />
                </Button>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label htmlFor={`ticket-name-${index}`}>Nombre *</Label>
                    <Input
                      id={`ticket-name-${index}`}
                      value={ticketType.name}
                      onChange={(e) => updateTicketType(index, { name: e.target.value })}
                      placeholder='Ej: General, VIP, Early Bird'
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor={`ticket-price-${index}`}>Precio (USD) *</Label>
                    <Input
                      id={`ticket-price-${index}`}
                      type='number'
                      min='0'
                      step='0.01'
                      value={ticketType.price / 100}
                      onChange={(e) =>
                        updateTicketType(index, { price: Math.round(parseFloat(e.target.value) * 100) || 0 })
                      }
                      placeholder='0.00'
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor={`ticket-description-${index}`}>Descripción</Label>
                  <Textarea
                    id={`ticket-description-${index}`}
                    value={ticketType.description}
                    onChange={(e) => updateTicketType(index, { description: e.target.value })}
                    rows={2}
                    placeholder='Descripción del tipo de entrada...'
                  />
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label htmlFor={`ticket-quantity-${index}`}>Cantidad Disponible</Label>
                    <Input
                      id={`ticket-quantity-${index}`}
                      type='number'
                      min='1'
                      value={ticketType.quantityAvailable || ''}
                      onChange={(e) =>
                        updateTicketType(index, {
                          quantityAvailable: e.target.value ? parseInt(e.target.value) : null,
                        })
                      }
                      placeholder='Ilimitado (dejar vacío)'
                    />
                  </div>
                  <div>
                    <Label htmlFor={`ticket-max-per-order-${index}`}>Máx. por Orden</Label>
                    <Input
                      id={`ticket-max-per-order-${index}`}
                      type='number'
                      min='1'
                      value={ticketType.maxPerOrder || ''}
                      onChange={(e) =>
                        updateTicketType(index, {
                          maxPerOrder: e.target.value ? parseInt(e.target.value) : null,
                        })
                      }
                      placeholder='Sin límite (dejar vacío)'
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className='p-4 bg-amber-50 dark:bg-amber-950 rounded-lg'>
        <p className='text-sm text-amber-900 dark:text-amber-100'>
          ⚠️ <strong>Nota:</strong> Puedes agregar o modificar tipos de entrada después de crear el evento desde el dashboard.
        </p>
      </div>
    </div>
  );
}


