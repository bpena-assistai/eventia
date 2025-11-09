/**
 * Paso 1: Información Básica del Evento
 */

import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Textarea } from '../../../../components/ui/textarea';
import type { EventWizardData } from '../EventWizard';

interface BasicInfoStepProps {
  formData: EventWizardData;
  updateFormData: (updates: Partial<EventWizardData>) => void;
}

export function BasicInfoStep({ formData, updateFormData }: BasicInfoStepProps) {
  return (
    <div className='space-y-6'>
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
    </div>
  );
}


