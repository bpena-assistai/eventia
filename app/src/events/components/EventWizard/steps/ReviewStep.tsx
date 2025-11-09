/**
 * Paso 4: Revisar y Confirmar
 */

import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Badge } from '../../../../components/ui/badge';
import { Calendar, MapPin, Globe, Ticket, DollarSign } from 'lucide-react';
import { formatPrice } from '../../../utils';
import type { EventWizardData } from '../EventWizard';

interface ReviewStepProps {
  formData: EventWizardData;
  updateFormData: (updates: Partial<EventWizardData>) => void;
}

export function ReviewStep({ formData }: ReviewStepProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return 'No especificada';
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className='space-y-6'>
      <div className='p-4 bg-green-50 dark:bg-green-950 rounded-lg'>
        <p className='text-sm text-green-900 dark:text-green-100'>
          ✅ <strong>¡Casi listo!</strong> Revisa la información de tu evento antes de crearlo.
        </p>
      </div>

      {/* Información Básica */}
      <Card>
        <CardHeader>
          <CardTitle>Información Básica</CardTitle>
        </CardHeader>
        <CardContent className='space-y-3'>
          <div>
            <p className='text-sm font-medium text-muted-foreground'>Nombre</p>
            <p className='text-base font-semibold'>{formData.name || 'No especificado'}</p>
          </div>
          {formData.shortDescription && (
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Descripción Corta</p>
              <p className='text-base'>{formData.shortDescription}</p>
            </div>
          )}
          {formData.description && (
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Descripción</p>
              <p className='text-base'>{formData.description}</p>
            </div>
          )}
          <div className='flex items-center gap-2 text-sm'>
            <Calendar className='h-4 w-4 text-muted-foreground' />
            <span className='font-medium text-muted-foreground'>Inicio:</span>
            <span>{formatDate(formData.startDate)}</span>
          </div>
          {formData.endDate && (
            <div className='flex items-center gap-2 text-sm'>
              <Calendar className='h-4 w-4 text-muted-foreground' />
              <span className='font-medium text-muted-foreground'>Fin:</span>
              <span>{formatDate(formData.endDate)}</span>
            </div>
          )}
          {formData.category && (
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Categoría</p>
              <Badge variant='secondary'>{formData.category}</Badge>
            </div>
          )}
          {formData.tags.length > 0 && (
            <div>
              <p className='text-sm font-medium text-muted-foreground'>Tags</p>
              <div className='flex flex-wrap gap-2 mt-1'>
                {formData.tags.map((tag, index) => (
                  <Badge key={index} variant='outline'>
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ubicación */}
      <Card>
        <CardHeader>
          <CardTitle>Ubicación</CardTitle>
        </CardHeader>
        <CardContent>
          {formData.isOnline ? (
            <div className='flex items-center gap-2'>
              <Globe className='h-4 w-4 text-muted-foreground' />
              <div>
                <p className='font-medium'>Evento Online</p>
                <p className='text-sm text-muted-foreground'>{formData.onlineUrl || 'No especificado'}</p>
              </div>
            </div>
          ) : (
            <div className='space-y-2'>
              <div className='flex items-center gap-2'>
                <MapPin className='h-4 w-4 text-muted-foreground' />
                <span className='font-medium'>{formData.locationName || 'No especificado'}</span>
              </div>
              <p className='text-sm text-muted-foreground pl-6'>
                {[formData.address, formData.city, formData.country].filter(Boolean).join(', ') || 'No especificado'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tipos de Entrada */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Ticket className='h-5 w-5' />
            Tipos de Entrada ({formData.ticketTypes.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {formData.ticketTypes.length === 0 ? (
            <p className='text-sm text-muted-foreground'>No hay tipos de entrada definidos</p>
          ) : (
            <div className='space-y-3'>
              {formData.ticketTypes.map((ticketType, index) => (
                <div key={index} className='p-3 border rounded-lg'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='font-medium'>{ticketType.name || `Tipo ${index + 1}`}</p>
                      {ticketType.description && (
                        <p className='text-sm text-muted-foreground'>{ticketType.description}</p>
                      )}
                    </div>
                    <div className='text-right'>
                      <p className='font-semibold text-lg'>
                        {ticketType.price === 0 ? 'Gratis' : formatPrice(ticketType.price)}
                      </p>
                      {ticketType.quantityAvailable !== null && (
                        <p className='text-xs text-muted-foreground'>
                          {ticketType.quantityAvailable} disponibles
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Configuración */}
      <Card>
        <CardHeader>
          <CardTitle>Configuración</CardTitle>
        </CardHeader>
        <CardContent className='space-y-2'>
          <div className='flex items-center justify-between'>
            <span className='text-sm'>Evento Público</span>
            <Badge variant={formData.isPublic ? 'default' : 'secondary'}>
              {formData.isPublic ? 'Sí' : 'No'}
            </Badge>
          </div>
          <div className='flex items-center justify-between'>
            <span className='text-sm'>Requerir Registro</span>
            <Badge variant={formData.requireRegistration ? 'default' : 'secondary'}>
              {formData.requireRegistration ? 'Sí' : 'No'}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


