/**
 * Paso 2: Ubicación del Evento
 */

import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Switch } from '../../../../components/ui/switch';
import type { EventWizardData } from '../EventWizard';

interface LocationStepProps {
  formData: EventWizardData;
  updateFormData: (updates: Partial<EventWizardData>) => void;
}

export function LocationStep({ formData, updateFormData }: LocationStepProps) {
  return (
    <div className='space-y-6'>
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
            <Label htmlFor='locationName'>Nombre del Lugar *</Label>
            <Input
              id='locationName'
              value={formData.locationName}
              onChange={(e) => updateFormData({ locationName: e.target.value })}
              placeholder='Ej: Centro de Convenciones'
              required
            />
          </div>

          <div>
            <Label htmlFor='address'>Dirección *</Label>
            <Input
              id='address'
              value={formData.address}
              onChange={(e) => updateFormData({ address: e.target.value })}
              placeholder='Calle y número'
              required
            />
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <Label htmlFor='city'>Ciudad *</Label>
              <Input
                id='city'
                value={formData.city}
                onChange={(e) => updateFormData({ city: e.target.value })}
                placeholder='Ciudad'
                required
              />
            </div>
            <div>
              <Label htmlFor='country'>País *</Label>
              <Input
                id='country'
                value={formData.country}
                onChange={(e) => updateFormData({ country: e.target.value })}
                placeholder='País'
                required
              />
            </div>
          </div>
        </>
      ) : (
        <div>
          <Label htmlFor='onlineUrl'>URL del Evento Online *</Label>
          <Input
            id='onlineUrl'
            type='url'
            value={formData.onlineUrl}
            onChange={(e) => updateFormData({ onlineUrl: e.target.value })}
            placeholder='https://zoom.us/j/... o https://meet.google.com/...'
            required
          />
          <p className='text-xs text-muted-foreground mt-1'>
            Proporciona el enlace donde se realizará el evento online
          </p>
        </div>
      )}

      <div className='p-4 bg-blue-50 dark:bg-blue-950 rounded-lg'>
        <p className='text-sm text-blue-900 dark:text-blue-100'>
          💡 <strong>Tip:</strong> Los asistentes podrán ver la ubicación en un mapa interactivo
          {formData.isOnline && ' o acceder directamente al enlace del evento online'}
        </p>
      </div>
    </div>
  );
}


