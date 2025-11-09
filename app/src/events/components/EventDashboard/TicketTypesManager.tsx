/**
 * Componente para gestionar tipos de tickets de un evento
 */

import { useState } from 'react';
import { useAction, useQuery } from 'wasp/client/operations';
import { createTicketType, updateTicketType, deleteTicketType } from 'wasp/client/operations';
import { getEventDashboard } from 'wasp/client/operations';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Switch } from '../../../components/ui/switch';
import { Badge } from '../../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../components/ui/dialog';
import { Loader2, Plus, Edit, Trash2, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Event, TicketType } from 'wasp/entities';

interface TicketTypesManagerProps {
  eventId: string;
}

export function TicketTypesManager({ eventId }: TicketTypesManagerProps) {
  const { data: dashboard, isLoading: isLoadingDashboard } = useQuery(getEventDashboard, { eventId });
  const createTicketTypeFn = useAction(createTicketType);
  const updateTicketTypeFn = useAction(updateTicketType);
  const deleteTicketTypeFn = useAction(deleteTicketType);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTicketType, setEditingTicketType] = useState<TicketType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const event = dashboard?.event;
  const ticketTypes = event?.ticketTypes || [];

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0, // En dólares para el formulario
    quantityAvailable: null as number | null,
    saleStartDate: '',
    saleEndDate: '',
    maxPerOrder: null as number | null,
    minPerOrder: 1,
    isActive: true,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: 0,
      quantityAvailable: null,
      saleStartDate: '',
      saleEndDate: '',
      maxPerOrder: null,
      minPerOrder: 1,
      isActive: true,
    });
    setEditingTicketType(null);
  };

  const handleOpenCreateDialog = () => {
    resetForm();
    setIsCreateDialogOpen(true);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setIsCreateDialogOpen(open);
    if (!open) {
      resetForm();
    }
  };

  const handleOpenEditDialog = (ticketType: TicketType) => {
    setFormData({
      name: ticketType.name,
      description: ticketType.description || '',
      price: ticketType.price / 100, // Convertir de centavos a dólares
      quantityAvailable: ticketType.quantityAvailable,
      saleStartDate: ticketType.saleStartDate
        ? new Date(ticketType.saleStartDate).toISOString().slice(0, 16)
        : '',
      saleEndDate: ticketType.saleEndDate ? new Date(ticketType.saleEndDate).toISOString().slice(0, 16) : '',
      maxPerOrder: ticketType.maxPerOrder,
      minPerOrder: ticketType.minPerOrder,
      isActive: ticketType.isActive,
    });
    setEditingTicketType(ticketType);
    setIsCreateDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload: any = {
        eventId,
        name: formData.name,
        description: formData.description || null,
        price: Math.round(formData.price * 100), // Convertir a centavos
        quantityAvailable: formData.quantityAvailable || null,
        saleStartDate: formData.saleStartDate ? new Date(formData.saleStartDate) : null,
        saleEndDate: formData.saleEndDate ? new Date(formData.saleEndDate) : null,
        maxPerOrder: formData.maxPerOrder || null,
        minPerOrder: formData.minPerOrder,
        isActive: formData.isActive,
      };

      if (editingTicketType) {
        await updateTicketTypeFn({ id: editingTicketType.id, ...payload });
        toast.success('Tipo de entrada actualizado exitosamente');
      } else {
        await createTicketTypeFn(payload);
        toast.success('Tipo de entrada creado exitosamente');
      }

      setIsCreateDialogOpen(false);
      resetForm();
      // Recargar para actualizar la lista
      window.location.reload();
    } catch (error: any) {
      toast.error(error.message || 'Error al guardar el tipo de entrada');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (ticketType: TicketType) => {
    if (!confirm(`¿Estás seguro de que quieres eliminar "${ticketType.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setIsDeleting(ticketType.id);
    try {
      await deleteTicketTypeFn({ id: ticketType.id });
      toast.success('Tipo de entrada eliminado exitosamente');
      window.location.reload();
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar el tipo de entrada');
    } finally {
      setIsDeleting(null);
    }
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  if (isLoadingDashboard) {
    return <div className='text-center text-muted-foreground'>Cargando tipos de entrada...</div>;
  }

  return (
    <div className='space-y-6'>
      <Dialog open={isCreateDialogOpen} onOpenChange={handleDialogOpenChange}>
        <div className='flex items-center justify-between'>
          <div>
            <h3 className='text-lg font-semibold'>Tipos de Entrada</h3>
            <p className='text-sm text-muted-foreground'>Gestiona los tipos de entrada disponibles para tu evento</p>
          </div>
          <DialogTrigger asChild>
            <Button size='sm'>
              <Plus className='mr-2 h-4 w-4' />
              Nuevo Tipo
            </Button>
          </DialogTrigger>
        </div>
        <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
            <DialogHeader>
              <DialogTitle>{editingTicketType ? 'Editar Tipo de Entrada' : 'Nuevo Tipo de Entrada'}</DialogTitle>
              <DialogDescription>
                {editingTicketType
                  ? 'Modifica los detalles del tipo de entrada'
                  : 'Crea un nuevo tipo de entrada para tu evento'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className='space-y-4 py-4'>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label htmlFor='name'>Nombre *</Label>
                    <Input
                      id='name'
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder='Ej: General, VIP, Early Bird'
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor='price'>Precio (USD) *</Label>
                    <Input
                      id='price'
                      type='number'
                      min='0'
                      step='0.01'
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                      placeholder='0.00'
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor='description'>Descripción</Label>
                  <Textarea
                    id='description'
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder='Descripción del tipo de entrada...'
                  />
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label htmlFor='quantityAvailable'>Cantidad Disponible</Label>
                    <Input
                      id='quantityAvailable'
                      type='number'
                      min='1'
                      value={formData.quantityAvailable || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          quantityAvailable: e.target.value ? parseInt(e.target.value) : null,
                        })
                      }
                      placeholder='Ilimitado (dejar vacío)'
                    />
                    <p className='text-xs text-muted-foreground mt-1'>
                      Deja vacío para entradas ilimitadas
                    </p>
                  </div>
                  <div>
                    <Label htmlFor='maxPerOrder'>Máximo por Orden</Label>
                    <Input
                      id='maxPerOrder'
                      type='number'
                      min='1'
                      value={formData.maxPerOrder || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          maxPerOrder: e.target.value ? parseInt(e.target.value) : null,
                        })
                      }
                      placeholder='Sin límite (dejar vacío)'
                    />
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label htmlFor='saleStartDate'>Inicio de Venta</Label>
                    <Input
                      id='saleStartDate'
                      type='datetime-local'
                      value={formData.saleStartDate}
                      onChange={(e) => setFormData({ ...formData, saleStartDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor='saleEndDate'>Fin de Venta</Label>
                    <Input
                      id='saleEndDate'
                      type='datetime-local'
                      value={formData.saleEndDate}
                      onChange={(e) => setFormData({ ...formData, saleEndDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className='flex items-center space-x-2 p-4 bg-muted rounded-lg'>
                  <Switch
                    id='isActive'
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <Label htmlFor='isActive' className='text-base font-medium'>
                    Tipo de entrada activo
                  </Label>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => {
                    setIsCreateDialogOpen(false);
                    resetForm();
                  }}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button type='submit' disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className='mr-2 h-4 w-4' />
                      {editingTicketType ? 'Actualizar' : 'Crear'}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

      {ticketTypes.length === 0 ? (
        <Card className='border-dashed'>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <p className='text-muted-foreground mb-4'>No hay tipos de entrada definidos</p>
            <DialogTrigger asChild>
              <Button variant='outline'>
                <Plus className='mr-2 h-4 w-4' />
                Crear Primer Tipo de Entrada
              </Button>
            </DialogTrigger>
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-4'>
          {ticketTypes.map((ticketType: TicketType) => {
            const available = ticketType.quantityAvailable
              ? ticketType.quantityAvailable - ticketType.quantitySold - ticketType.quantityReserved
              : null;

            return (
              <Card key={ticketType.id}>
                <CardHeader>
                  <div className='flex items-start justify-between'>
                    <div className='flex-1'>
                      <div className='flex items-center gap-2 mb-2'>
                        <CardTitle className='text-lg'>{ticketType.name}</CardTitle>
                        <Badge variant={ticketType.isActive ? 'default' : 'secondary'}>
                          {ticketType.isActive ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </div>
                      {ticketType.description && (
                        <p className='text-sm text-muted-foreground mb-2'>{ticketType.description}</p>
                      )}
                      <div className='flex flex-wrap gap-4 text-sm'>
                        <div>
                          <span className='font-medium'>Precio:</span>{' '}
                          <span className='text-muted-foreground'>${formatPrice(ticketType.price)}</span>
                        </div>
                        {ticketType.quantityAvailable !== null ? (
                          <div>
                            <span className='font-medium'>Disponibles:</span>{' '}
                            <span className='text-muted-foreground'>
                              {available !== null ? available : 0} de {ticketType.quantityAvailable}
                            </span>
                          </div>
                        ) : (
                          <div>
                            <span className='font-medium'>Disponibles:</span>{' '}
                            <span className='text-muted-foreground'>Ilimitado</span>
                          </div>
                        )}
                        <div>
                          <span className='font-medium'>Vendidas:</span>{' '}
                          <span className='text-muted-foreground'>{ticketType.quantitySold}</span>
                        </div>
                        {ticketType.maxPerOrder && (
                          <div>
                            <span className='font-medium'>Máx. por orden:</span>{' '}
                            <span className='text-muted-foreground'>{ticketType.maxPerOrder}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className='flex gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleOpenEditDialog(ticketType)}
                        disabled={isDeleting === ticketType.id}
                      >
                        <Edit className='h-4 w-4' />
                      </Button>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleDelete(ticketType)}
                        disabled={isDeleting === ticketType.id}
                        className='text-destructive hover:text-destructive'
                      >
                        {isDeleting === ticketType.id ? (
                          <Loader2 className='h-4 w-4 animate-spin' />
                        ) : (
                          <Trash2 className='h-4 w-4' />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

