import { Ticket, Users, QrCode } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';

const steps = [
  {
    number: '1',
    title: 'Crea tu Evento',
    description: 'Diseña tu página de evento con toda la información: fecha, ubicación, descripción y tipos de entradas.',
    icon: Ticket,
  },
  {
    number: '2',
    title: 'Vende Entradas',
    description: 'Comparte el link de tu evento. Los asistentes compran entradas fácilmente y reciben su QR por email.',
    icon: Users,
  },
  {
    number: '3',
    title: 'Escanea QR',
    description: 'Tu equipo escanea los códigos QR en la entrada con nuestra app mobile. Feedback instantáneo y control total.',
    icon: QrCode,
  },
];

export default function HowItWorks() {
  return (
    <section id='how-it-works' className='py-20 px-4 bg-muted/30'>
      <div className='container mx-auto'>
        <div className='text-center mb-16'>
          <h2 className='text-4xl font-bold mb-4'>Cómo Funciona</h2>
          <p className='text-xl text-muted-foreground'>Tres simples pasos para gestionar tus eventos</p>
        </div>
        <div className='grid md:grid-cols-3 gap-8'>
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.number} className='border-2 hover:border-primary/50 transition-all hover:shadow-medium'>
                <div className='flex flex-col space-y-1.5 p-6'>
                  <div className='w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mb-4'>
                    <Icon className='w-6 h-6 text-white' />
                  </div>
                  <h3 className='text-2xl font-semibold leading-none tracking-tight'>{step.number}. {step.title}</h3>
                  <p className='text-sm text-muted-foreground'>{step.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

