/**
 * Contador regresivo hasta el evento
 */

import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../../components/ui/card';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  targetDate: Date | string;
}

export function CountdownTimer({ targetDate }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    const target = typeof targetDate === 'string' ? new Date(targetDate) : targetDate;

    const updateTimer = () => {
      const now = new Date();
      const difference = target.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
        isPast: false,
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  if (timeLeft.isPast) {
    return (
      <Card>
        <CardContent className='pt-6'>
          <div className='flex items-center justify-center gap-2 text-muted-foreground'>
            <Clock className='h-5 w-5' />
            <p>El evento ya comenzó o ha finalizado</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className='pt-6'>
        <div className='flex items-center justify-center gap-2 mb-4'>
          <Clock className='h-5 w-5 text-primary' />
          <p className='font-semibold'>El evento comienza en:</p>
        </div>
        <div className='grid grid-cols-4 gap-4 text-center'>
          <div>
            <div className='text-3xl font-bold text-primary'>{timeLeft.days}</div>
            <div className='text-xs text-muted-foreground uppercase'>Días</div>
          </div>
          <div>
            <div className='text-3xl font-bold text-primary'>{timeLeft.hours}</div>
            <div className='text-xs text-muted-foreground uppercase'>Horas</div>
          </div>
          <div>
            <div className='text-3xl font-bold text-primary'>{timeLeft.minutes}</div>
            <div className='text-xs text-muted-foreground uppercase'>Minutos</div>
          </div>
          <div>
            <div className='text-3xl font-bold text-primary'>{timeLeft.seconds}</div>
            <div className='text-xs text-muted-foreground uppercase'>Segundos</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


