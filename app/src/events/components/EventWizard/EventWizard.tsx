/**
 * Wizard multi-paso para crear eventos
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAction } from 'wasp/client/operations';
import { createEvent } from 'wasp/client/operations';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Progress } from '../../../components/ui/progress';
import { Loader2, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { BasicInfoStep } from './steps/BasicInfoStep';
import { LocationStep } from './steps/LocationStep';
import { TicketTypesStep } from './steps/TicketTypesStep';
import { ReviewStep } from './steps/ReviewStep';

export interface EventWizardData {
  // Información básica
  name: string;
  description: string;
  shortDescription: string;
  startDate: string;
  endDate: string;
  timezone: string;
  category: string;
  tags: string[];
  
  // Ubicación
  isOnline: boolean;
  locationName: string;
  address: string;
  city: string;
  country: string;
  onlineUrl: string;
  
  // Configuración
  isPublic: boolean;
  requireRegistration: boolean;
  
  // Tipos de entrada (se agregarán en el paso 3)
  ticketTypes: Array<{
    name: string;
    description: string;
    price: number;
    quantityAvailable: number | null;
    saleStartDate: string;
    saleEndDate: string;
    maxPerOrder: number | null;
    minPerOrder: number;
    isActive: boolean;
  }>;
}

const STEPS = [
  { id: 'basic', title: 'Información Básica', component: BasicInfoStep },
  { id: 'location', title: 'Ubicación', component: LocationStep },
  { id: 'tickets', title: 'Tipos de Entrada', component: TicketTypesStep },
  { id: 'review', title: 'Revisar', component: ReviewStep },
];

export function EventWizard() {
  const navigate = useNavigate();
  const createEventFn = useAction(createEvent);
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<EventWizardData>({
    name: '',
    description: '',
    shortDescription: '',
    startDate: '',
    endDate: '',
    timezone: 'UTC',
    category: '',
    tags: [],
    isOnline: false,
    locationName: '',
    address: '',
    city: '',
    country: '',
    onlineUrl: '',
    isPublic: true,
    requireRegistration: false,
    ticketTypes: [],
  });

  const CurrentStepComponent = STEPS[currentStep].component;
  const progress = ((currentStep + 1) / STEPS.length) * 100;

  const updateFormData = (updates: Partial<EventWizardData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // Crear el evento primero
      const event = await createEventFn({
        name: formData.name,
        description: formData.description || undefined,
        shortDescription: formData.shortDescription || undefined,
        startDate: new Date(formData.startDate),
        endDate: formData.endDate ? new Date(formData.endDate) : null,
        timezone: formData.timezone,
        isOnline: formData.isOnline,
        locationName: formData.locationName || undefined,
        address: formData.address || undefined,
        city: formData.city || undefined,
        country: formData.country || undefined,
        onlineUrl: formData.onlineUrl || undefined,
        isPublic: formData.isPublic,
        requireRegistration: formData.requireRegistration,
        tags: formData.tags,
        category: formData.category || undefined,
        status: 'draft',
        galleryUrls: [],
      });

      // TODO: Crear los tipos de entrada después (esto se hará en una acción separada)
      // Por ahora solo creamos el evento

      toast.success('Evento creado exitosamente');
      navigate(`/event/${event.id}/dashboard`);
    } catch (error: any) {
      toast.error(error.message || 'Error al crear el evento');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-4xl px-6 lg:px-8'>
        <div className='mb-8'>
          <h1 className='text-3xl font-bold text-foreground'>Crear Nuevo Evento</h1>
          <p className='text-muted-foreground mt-2'>Completa los pasos para crear tu evento</p>
        </div>

        {/* Progress Bar */}
        <div className='mb-8'>
          <div className='flex items-center justify-between mb-2'>
            <span className='text-sm font-medium text-foreground'>
              Paso {currentStep + 1} de {STEPS.length}
            </span>
            <span className='text-sm text-muted-foreground'>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className='h-2' />
        </div>

        {/* Step Indicators */}
        <div className='flex items-center justify-between mb-8'>
          {STEPS.map((step, index) => (
            <div key={step.id} className='flex items-center flex-1'>
              <div className='flex flex-col items-center flex-1'>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    index < currentStep
                      ? 'bg-primary text-primary-foreground'
                      : index === currentStep
                      ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {index < currentStep ? <Check className='w-5 h-5' /> : index + 1}
                </div>
                <span
                  className={`mt-2 text-xs text-center ${
                    index <= currentStep ? 'text-foreground font-medium' : 'text-muted-foreground'
                  }`}
                >
                  {step.title}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 ${
                    index < currentStep ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card>
          <CardHeader>
            <CardTitle>{STEPS[currentStep].title}</CardTitle>
          </CardHeader>
          <CardContent>
            <CurrentStepComponent
              formData={formData}
              updateFormData={updateFormData}
            />
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className='flex justify-between mt-6'>
          <Button
            type='button'
            variant='outline'
            onClick={currentStep === 0 ? () => navigate('/events') : handleBack}
            disabled={isLoading}
          >
            <ChevronLeft className='mr-2 h-4 w-4' />
            {currentStep === 0 ? 'Cancelar' : 'Atrás'}
          </Button>

          {currentStep < STEPS.length - 1 ? (
            <Button type='button' onClick={handleNext} disabled={isLoading}>
              Siguiente
              <ChevronRight className='ml-2 h-4 w-4' />
            </Button>
          ) : (
            <Button type='button' onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  Creando...
                </>
              ) : (
                'Crear Evento'
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}


