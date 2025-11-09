import { Ticket, QrCode, Users, Check, Sparkles, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';

const features = [
  {
    name: 'Páginas de Evento Personalizadas',
    description: 'Crea páginas hermosas y profesionales para tus eventos en minutos.',
    icon: Ticket,
  },
  {
    name: 'Códigos QR Únicos',
    description: 'Cada entrada genera un QR único para control de acceso seguro.',
    icon: QrCode,
  },
  {
    name: 'Gestión de Asistentes',
    description: 'Lista completa de asistentes con búsqueda y exportación a CSV.',
    icon: Users,
  },
  {
    name: 'Check-in en Tiempo Real',
    description: 'App mobile para tu equipo con feedback instantáneo en la puerta.',
    icon: Check,
  },
  {
    name: 'Analíticas Detalladas',
    description: 'Métricas de ventas, asistencia y comportamiento en un dashboard.',
    icon: Sparkles,
  },
  {
    name: 'Entradas Gratuitas o de Pago',
    description: 'Soporta eventos gratuitos y pagos con Stripe integrado.',
    icon: ArrowRight,
  },
];

export default function Features() {
  return (
    <section id='features' className='py-20 px-4'>
      <div className='container mx-auto'>
        <div className='text-center mb-16'>
          <h2 className='text-4xl font-bold mb-4'>Características Poderosas</h2>
          <p className='text-xl text-muted-foreground'>Todo lo que necesitas para eventos exitosos</p>
        </div>
        <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.name} className='hover:shadow-medium transition-all'>
                <div className='flex flex-col space-y-1.5 p-6'>
                  <div className='w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-3'>
                    <Icon className='w-5 h-5 text-primary' />
                  </div>
                  <h3 className='font-semibold tracking-tight text-lg'>{feature.name}</h3>
                  <p className='text-sm text-muted-foreground'>{feature.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
