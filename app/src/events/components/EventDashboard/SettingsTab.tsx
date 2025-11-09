/**
 * Componente de Configuración/Edición del Evento
 */

import { useState, useEffect } from 'react';
import { useAction } from 'wasp/client/operations';
import { updateEvent, publishEvent, cancelEvent } from 'wasp/client/operations';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Switch } from '../../../components/ui/switch';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { Loader2, Save, AlertCircle, Eye, X as XIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Event } from 'wasp/entities';

interface SettingsTabProps {
  event: Event;
  onEventUpdated?: (event: Event) => void;
}

export function SettingsTab({ event, onEventUpdated }: SettingsTabProps) {
  const updateEventFn = useAction(updateEvent);
  const publishEventFn = useAction(publishEvent);
  const cancelEventFn = useAction(cancelEvent);
  const [isLoading, setIsLoading] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [formData, setFormData] = useState({
    name: event.name,
    description: event.description || '',
    shortDescription: event.shortDescription || '',
    startDate: event.startDate ? new Date(event.startDate).toISOString().slice(0, 16) : '',
    endDate: event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : '',
    timezone: event.timezone || 'UTC',
    category: event.category || '',
    tags: event.tags || [],
    isOnline: event.isOnline,
    locationName: event.locationName || '',
    address: event.address || '',
    city: event.city || '',
    country: event.country || '',
    onlineUrl: event.onlineUrl || '',
    isPublic: event.isPublic,
    requireRegistration: event.requireRegistration,
  });

  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const updatePayload: any = {
        id: event.id,
      };

      // Solo incluir campos que han cambiado
      if (formData.name !== event.name) updatePayload.name = formData.name;
      if (formData.description !== (event.description || '')) updatePayload.description = formData.description || null;
      if (formData.shortDescription !== (event.shortDescription || '')) updatePayload.shortDescription = formData.shortDescription || null;
      if (formData.startDate !== (event.startDate ? new Date(event.startDate).toISOString().slice(0, 16) : '')) {
        updatePayload.startDate = new Date(formData.startDate);
      }
      if (formData.endDate !== (event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : '')) {
        updatePayload.endDate = formData.endDate ? new Date(formData.endDate) : null;
      }
      if (formData.timezone !== (event.timezone || 'UTC')) updatePayload.timezone = formData.timezone;
      if (formData.category !== (event.category || '')) updatePayload.category = formData.category || null;
      if (JSON.stringify(formData.tags) !== JSON.stringify(event.tags || [])) updatePayload.tags = formData.tags;
      if (formData.isOnline !== event.isOnline) updatePayload.isOnline = formData.isOnline;
      if (formData.locationName !== (event.locationName || '')) updatePayload.locationName = formData.locationName || null;
      if (formData.address !== (event.address || '')) updatePayload.address = formData.address || null;
      if (formData.city !== (event.city || '')) updatePayload.city = formData.city || null;
      if (formData.country !== (event.country || '')) updatePayload.country = formData.country || null;
      if (formData.onlineUrl !== (event.onlineUrl || '')) updatePayload.onlineUrl = formData.onlineUrl || null;
      if (formData.isPublic !== event.isPublic) updatePayload.isPublic = formData.isPublic;
      if (formData.requireRegistration !== event.requireRegistration) updatePayload.requireRegistration = formData.requireRegistration;

      const updatedEvent = await updateEventFn(updatePayload);
      toast.success('Evento actualizado exitosamente');
      if (onEventUpdated) {
        onEventUpdated(updatedEvent);
      }
      // Recargar la página para reflejar los cambios
      window.location.reload();
    } catch (error: any) {
      toast.error(error.message || 'Error al actualizar el evento');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      await publishEventFn({ id: event.id });
      toast.success('Evento publicado exitosamente');
      if (onEventUpdated) {
        // Recargar para obtener el evento actualizado
        window.location.reload();
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al publicar el evento');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('¿Estás seguro de que quieres cancelar este evento? Esta acción no se puede deshacer.')) {
      return;
    }
    setIsCancelling(true);
    try {
      await cancelEventFn({ id: event.id });
      toast.success('Evento cancelado');
      if (onEventUpdated) {
        window.location.reload();
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al cancelar el evento');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className='space-y-6'>
        {/* Información Básica */}
        <Card>
          <CardHeader>
            <CardTitle>Información Básica</CardTitle>
            <CardDescription>Datos principales del evento</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <Label htmlFor='name'>Nombre del Evento *</Label>
              <Input
                id='name'
                value={formData.name}
                onChange={(e) => updateFormData({ name: e.target.value })}
                placeholder='Ej: Conferencia de Tecnología 2024'
                required
              />
            </div>

            <div>
              <Label htmlFor='shortDescription'>Descripción Corta</Label>
              <Input
                id='shortDescription'
                value={formData.shortDescription}
                onChange={(e) => updateFormData({ shortDescription: e.target.value })}
                placeholder='Una breve descripción para previews (máx. 500 caracteres)'
                maxLength={500}
              />
              <p className='text-xs text-muted-foreground mt-1'>
                {formData.shortDescription.length}/500 caracteres
              </p>
            </div>

            <div>
              <Label htmlFor='description'>Descripción Completa</Label>
              <Textarea
                id='description'
                value={formData.description}
                onChange={(e) => updateFormData({ description: e.target.value })}
                rows={6}
                placeholder='Describe tu evento en detalle...'
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div>
                <Label htmlFor='startDate'>Fecha de Inicio *</Label>
                <Input
                  id='startDate'
                  type='datetime-local'
                  value={formData.startDate}
                  onChange={(e) => updateFormData({ startDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor='endDate'>Fecha de Fin</Label>
                <Input
                  id='endDate'
                  type='datetime-local'
                  value={formData.endDate}
                  onChange={(e) => updateFormData({ endDate: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor='category'>Categoría</Label>
              <Input
                id='category'
                value={formData.category}
                onChange={(e) => updateFormData({ category: e.target.value })}
                placeholder='Ej: Concierto, Conferencia, Taller, etc.'
              />
            </div>

            <div>
              <Label htmlFor='tags'>Tags (separados por comas)</Label>
              <Input
                id='tags'
                value={formData.tags.join(', ')}
                onChange={(e) => {
                  const tags = e.target.value
                    .split(',')
                    .map((tag) => tag.trim())
                    .filter((tag) => tag.length > 0);
                  updateFormData({ tags });
                }}
                placeholder='tecnología, innovación, networking'
              />
              <p className='text-xs text-muted-foreground mt-1'>
                Usa tags para ayudar a los usuarios a encontrar tu evento
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Ubicación */}
        <Card>
          <CardHeader>
            <CardTitle>Ubicación</CardTitle>
            <CardDescription>Configura la ubicación del evento</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex items-center space-x-2 p-4 bg-muted rounded-lg'>
              <Switch
                id='isOnline'
                checked={formData.isOnline}
                onCheckedChange={(checked) => updateFormData({ isOnline: checked })}
              />
              <Label htmlFor='isOnline' className='text-base font-medium'>
                Este es un evento online
              </Label>
            </div>

            {!formData.isOnline ? (
              <>
                <div>
                  <Label htmlFor='locationName'>Nombre del Lugar</Label>
                  <Input
                    id='locationName'
                    value={formData.locationName}
                    onChange={(e) => updateFormData({ locationName: e.target.value })}
                    placeholder='Ej: Centro de Convenciones'
                  />
                </div>

                <div>
                  <Label htmlFor='address'>Dirección</Label>
                  <Input
                    id='address'
                    value={formData.address}
                    onChange={(e) => updateFormData({ address: e.target.value })}
                    placeholder='Calle y número'
                  />
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label htmlFor='city'>Ciudad</Label>
                    <Input
                      id='city'
                      value={formData.city}
                      onChange={(e) => updateFormData({ city: e.target.value })}
                      placeholder='Ciudad'
                    />
                  </div>
                  <div>
                    <Label htmlFor='country'>País</Label>
                    <Input
                      id='country'
                      value={formData.country}
                      onChange={(e) => updateFormData({ country: e.target.value })}
                      placeholder='País'
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <Label htmlFor='onlineUrl'>URL del Evento Online</Label>
                <Input
                  id='onlineUrl'
                  type='url'
                  value={formData.onlineUrl}
                  onChange={(e) => updateFormData({ onlineUrl: e.target.value })}
                  placeholder='https://zoom.us/j/... o https://meet.google.com/...'
                />
                <p className='text-xs text-muted-foreground mt-1'>
                  Proporciona el enlace donde se realizará el evento online
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Configuración */}
        <Card>
          <CardHeader>
            <CardTitle>Configuración</CardTitle>
            <CardDescription>Opciones de visibilidad y registro</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex items-center justify-between p-4 border rounded-lg'>
              <div className='space-y-0.5'>
                <Label htmlFor='isPublic' className='text-base font-medium'>
                  Evento Público
                </Label>
                <p className='text-sm text-muted-foreground'>
                  Si está activado, el evento será visible públicamente
                </p>
              </div>
              <Switch
                id='isPublic'
                checked={formData.isPublic}
                onCheckedChange={(checked) => updateFormData({ isPublic: checked })}
              />
            </div>

            <div className='flex items-center justify-between p-4 border rounded-lg'>
              <div className='space-y-0.5'>
                <Label htmlFor='requireRegistration' className='text-base font-medium'>
                  Requerir Registro
                </Label>
                <p className='text-sm text-muted-foreground'>
                  Los usuarios deben registrarse para asistir
                </p>
              </div>
              <Switch
                id='requireRegistration'
                checked={formData.requireRegistration}
                onCheckedChange={(checked) => updateFormData({ requireRegistration: checked })}
              />
            </div>

            <Separator />

            <div className='p-4 bg-muted rounded-lg'>
              <div className='flex items-center gap-2 mb-2'>
                <AlertCircle className='h-4 w-4 text-muted-foreground' />
                <span className='text-sm font-medium'>Estado del Evento</span>
              </div>
              <div className='flex items-center gap-2'>
                <Badge variant={event.status === 'published' ? 'default' : 'secondary'}>
                  {event.status === 'published' ? 'Publicado' : event.status === 'draft' ? 'Borrador' : 'Cancelado'}
                </Badge>
                <span className='text-sm text-muted-foreground'>
                  El estado del evento se gestiona desde el dashboard principal
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Acciones del Evento */}
        <Card>
          <CardHeader>
            <CardTitle>Acciones del Evento</CardTitle>
            <CardDescription>Gestiona el estado de tu evento</CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
            {event.status !== 'published' && (
              <Button
                onClick={handlePublish}
                className='w-full'
                variant='default'
                disabled={isPublishing || isCancelling}
              >
                {isPublishing ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    Publicando...
                  </>
                ) : (
                  <>
                    <Eye className='mr-2 h-4 w-4' />
                    Publicar Evento
                  </>
                )}
              </Button>
            )}
            {event.status !== 'cancelled' && (
              <Button
                onClick={handleCancel}
                className='w-full'
                variant='destructive'
                disabled={isPublishing || isCancelling}
              >
                {isCancelling ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    Cancelando...
                  </>
                ) : (
                  <>
                    <XIcon className='mr-2 h-4 w-4' />
                    Cancelar Evento
                  </>
                )}
              </Button>
            )}
            {event.status === 'published' && (
              <div className='p-3 bg-green-50 dark:bg-green-950 rounded-lg'>
                <p className='text-sm text-green-900 dark:text-green-100'>
                  ✓ Tu evento está publicado y visible públicamente en: <br />
                  <a
                    href={`/e/${event.slug}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='underline font-medium'
                  >
                    {window.location.origin}/e/{event.slug}
                  </a>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Botones de Acción del Formulario */}
        <div className='flex justify-end gap-4'>
          <Button
            type='button'
            variant='outline'
            onClick={() => window.location.reload()}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button type='submit' disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                Guardando...
              </>
            ) : (
              <>
                <Save className='mr-2 h-4 w-4' />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}

