import { Link as WaspRouterLink, routes } from 'wasp/client/router';
import { Button } from '../../components/ui/button';
import { Sparkles, ArrowRight, Check } from 'lucide-react';

export default function Hero() {
  return (
    <section className='pt-32 pb-20 px-4'>
      <div className='container mx-auto'>
        <div className='grid lg:grid-cols-2 gap-12 items-center'>
          <div>
            <div className='inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-primary/80 mb-4 bg-primary/10 text-primary border-primary/20'>
              <Sparkles className='w-3 h-3 mr-1' />
              La Mejor Plataforma de Eventos
            </div>
            <h1 className='text-5xl lg:text-6xl font-bold mb-6 leading-tight'>
              Gestiona Eventos<span className='block bg-gradient-primary bg-clip-text text-transparent'>Inolvidables</span>
            </h1>
            <p className='text-xl text-muted-foreground mb-8 leading-relaxed'>
              Crea páginas de eventos profesionales, vende entradas y gestiona asistentes con códigos QR. Todo en una
              plataforma simple y poderosa.
            </p>
            <div className='flex flex-col sm:flex-row gap-4'>
              <Button className='bg-gradient-primary text-white hover:opacity-90 shadow-medium hover:shadow-large h-16 rounded-lg px-12 text-lg' asChild>
                <WaspRouterLink to={routes.SignupRoute.to}>
                  Empezar Gratis <ArrowRight className='ml-2' />
                </WaspRouterLink>
              </Button>
              <Button variant='outline' className='h-16 rounded-lg px-12 text-lg' asChild>
                <WaspRouterLink to={routes.SignupRoute.to}>Ver Demo</WaspRouterLink>
              </Button>
            </div>
            <div className='mt-8 flex items-center gap-6 text-sm text-muted-foreground'>
              <div className='flex items-center gap-2'>
                <Check className='w-4 h-4 text-secondary' />
                Sin tarjeta requerida
              </div>
              <div className='flex items-center gap-2'>
                <Check className='w-4 h-4 text-secondary' />
                Configuración en 5 minutos
              </div>
            </div>
          </div>
          <div className='relative'>
            <div className='absolute inset-0 bg-gradient-hero opacity-20 blur-3xl rounded-full'></div>
            <img
              src='/public-banner.webp'
              alt='Event Management'
              className='relative rounded-2xl shadow-large w-full'
            />
          </div>
        </div>
      </div>
    </section>
  );
}
