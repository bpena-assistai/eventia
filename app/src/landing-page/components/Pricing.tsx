import { Link as WaspRouterLink, routes } from 'wasp/client/router';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Gratis',
    price: '$0',
    period: '/mes',
    description: 'Perfecto para eventos pequeños y probar la plataforma',
    features: [
      '1 evento activo',
      'Hasta 50 entradas vendidas',
      'Códigos QR básicos',
      'Check-in mobile',
      'Soporte por email',
    ],
    cta: 'Empezar Ahora',
    variant: 'outline' as const,
    popular: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/mes',
    description: 'Para organizadores que gestionan eventos regularmente',
    features: [
      'Eventos ilimitados',
      'Entradas ilimitadas',
      'Branding personalizado',
      'Analíticas avanzadas',
      'Exportación de datos',
      'Soporte prioritario',
    ],
    cta: 'Empezar Ahora',
    variant: 'default' as const,
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'Para organizaciones grandes con necesidades especiales',
    features: [
      'Todo en Pro',
      'API personalizada',
      'Manager de cuenta dedicado',
      'Integración con sistemas',
      'SLA garantizado',
      'Onboarding personalizado',
    ],
    cta: 'Empezar Ahora',
    variant: 'outline' as const,
    popular: false,
  },
];

export default function Pricing() {
  return (
    <section id='pricing' className='py-20 px-4 bg-muted/30'>
      <div className='container mx-auto'>
        <div className='text-center mb-16'>
          <h2 className='text-4xl font-bold mb-4'>Precios Simples</h2>
          <p className='text-xl text-muted-foreground'>Comienza gratis, crece a tu ritmo</p>
        </div>
        <div className='grid md:grid-cols-3 gap-8 max-w-6xl mx-auto'>
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.popular ? 'border-2 border-primary shadow-large' : 'shadow-sm'}
            >
              <CardHeader>
                {plan.popular && (
                  <div className='inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 w-fit mb-2 bg-primary text-primary-foreground'>
                    Más Popular
                  </div>
                )}
                <CardTitle className='text-2xl'>{plan.name}</CardTitle>
                <div className='mt-4'>
                  <span className='text-4xl font-bold'>{plan.price}</span>
                  <span className='text-muted-foreground'>{plan.period}</span>
                </div>
                <p className='text-sm text-muted-foreground mt-4'>{plan.description}</p>
              </CardHeader>
              <CardContent>
                <ul className='space-y-3 mb-6'>
                  {plan.features.map((feature) => (
                    <li key={feature} className='flex items-start gap-2'>
                      <Check className='w-5 h-5 text-secondary mt-0.5 flex-shrink-0' />
                      <span className='text-sm'>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className={
                    plan.popular
                      ? 'w-full bg-gradient-primary text-white hover:opacity-90 shadow-medium hover:shadow-large h-14'
                      : 'w-full h-14'
                  }
                  variant={plan.variant}
                  asChild
                >
                  <WaspRouterLink to={routes.SignupRoute.to}>{plan.cta}</WaspRouterLink>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}


