/**
 * Formulario de checkout para comprar entradas
 */

import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Loader2, CreditCard, Lock } from 'lucide-react';
import { formatPrice } from '../../utils';
import toast from 'react-hot-toast';

interface CheckoutFormProps {
  total: number;
  selectedTicketsCount: number;
  onSubmit: (buyerData: { email: string; name?: string; phone?: string }) => Promise<void>;
  isLoading?: boolean;
}

export function CheckoutForm({ total, selectedTicketsCount, onSubmit, isLoading = false }: CheckoutFormProps) {
  const [buyerData, setBuyerData] = useState({ email: '', name: '', phone: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!buyerData.email) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerData.email)) {
      newErrors.email = 'Email inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    if (selectedTicketsCount === 0) {
      toast.error('Selecciona al menos una entrada');
      return;
    }

    await onSubmit({
      email: buyerData.email,
      name: buyerData.name || undefined,
      phone: buyerData.phone || undefined,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center justify-between'>
          <span>Información de Compra</span>
          <div className='flex items-center gap-2 text-sm text-muted-foreground'>
            <Lock className='h-4 w-4' />
            <span>Pago Seguro</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <Label htmlFor='email'>
              Email <span className='text-destructive'>*</span>
            </Label>
            <Input
              id='email'
              type='email'
              value={buyerData.email}
              onChange={(e) => {
                setBuyerData({ ...buyerData, email: e.target.value });
                if (errors.email) setErrors({ ...errors, email: '' });
              }}
              placeholder='tu@email.com'
              required
              className={errors.email ? 'border-destructive' : ''}
            />
            {errors.email && <p className='text-sm text-destructive mt-1'>{errors.email}</p>}
          </div>

          <div>
            <Label htmlFor='name'>Nombre Completo</Label>
            <Input
              id='name'
              value={buyerData.name}
              onChange={(e) => setBuyerData({ ...buyerData, name: e.target.value })}
              placeholder='Juan Pérez'
            />
            <p className='text-xs text-muted-foreground mt-1'>
              Opcional, pero recomendado para el check-in
            </p>
          </div>

          <div>
            <Label htmlFor='phone'>Teléfono</Label>
            <Input
              id='phone'
              type='tel'
              value={buyerData.phone}
              onChange={(e) => setBuyerData({ ...buyerData, phone: e.target.value })}
              placeholder='+1 234 567 8900'
            />
            <p className='text-xs text-muted-foreground mt-1'>
              Opcional, para notificaciones importantes
            </p>
          </div>

          <div className='border-t pt-4'>
            <div className='flex justify-between items-center mb-4'>
              <span className='text-lg font-semibold'>Total a Pagar</span>
              <span className='text-2xl font-bold text-primary'>{formatPrice(total)}</span>
            </div>

            <Button
              type='submit'
              className='w-full'
              size='lg'
              disabled={isLoading || selectedTicketsCount === 0}
            >
              {isLoading ? (
                <>
                  <Loader2 className='mr-2 h-5 w-5 animate-spin' />
                  Procesando...
                </>
              ) : (
                <>
                  <CreditCard className='mr-2 h-5 w-5' />
                  {total === 0 ? 'Confirmar Entradas Gratis' : 'Proceder al Pago'}
                </>
              )}
            </Button>

            <p className='text-xs text-center text-muted-foreground mt-3'>
              Al continuar, serás redirigido a Stripe para completar el pago de forma segura
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}


