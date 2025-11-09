/**
 * Componente de feedback visual para escaneo QR
 */

import { useEffect, useState, useRef } from 'react';
import { CheckCircle2, XCircle, Loader2, User, Ticket, Hash } from 'lucide-react';
import type { Ticket as TicketEntity } from 'wasp/entities';

interface ScanFeedbackProps {
  isVisible: boolean;
  isValid: boolean | null; // null = procesando, true = válido, false = inválido
  message?: string;
  ticket?: TicketEntity & {
    ticketType?: { name: string };
    attendeeName?: string | null;
    attendeeEmail?: string | null;
    ticketNumber?: string;
  };
  onAnimationComplete?: () => void;
}

export function ScanFeedback({ isVisible, isValid, message, ticket, onAnimationComplete }: ScanFeedbackProps) {
  const [shouldRender, setShouldRender] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Limpiar timeout anterior si existe
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (isVisible) {
      setShouldRender(true);
      
      // Solo configurar timeout si no está procesando (isValid no es null)
      if (isValid !== null) {
        // Auto-ocultar después de 7 segundos si es válido, 8 si es inválido
        timeoutRef.current = setTimeout(() => {
          setShouldRender(false);
          if (onAnimationComplete) {
            setTimeout(() => {
              if (onAnimationComplete) {
                onAnimationComplete();
              }
            }, 300); // Esperar a que termine la animación
          }
        }, isValid === true ? 7000 : 8000);
      }
    } else {
      setShouldRender(false);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [isVisible, isValid, onAnimationComplete]);

  if (!shouldRender) return null;

  const isProcessing = isValid === null;
  const isSuccess = isValid === true;
  const isError = isValid === false;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
        shouldRender ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      onClick={(e) => {
        // Permitir cerrar haciendo click fuera
        if (e.target === e.currentTarget && !isProcessing) {
          setShouldRender(false);
          if (onAnimationComplete) {
            setTimeout(onAnimationComplete, 300);
          }
        }
      }}
    >
      <div
        className={`relative bg-background rounded-2xl shadow-2xl p-10 max-w-lg w-full mx-4 transform transition-all duration-500 ease-out ${
          shouldRender ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-4'
        }`}
      >
        {/* Indicador de estado */}
        <div className='flex flex-col items-center justify-center space-y-4'>
          {isProcessing && (
            <>
              <div className='relative'>
                <Loader2 className='h-24 w-24 text-primary animate-spin' />
                <div className='absolute inset-0 flex items-center justify-center'>
                  <div className='h-20 w-20 rounded-full border-4 border-primary/20 border-t-primary animate-spin' />
                </div>
              </div>
              <p className='text-xl font-bold text-foreground'>Procesando código QR...</p>
              <p className='text-sm text-muted-foreground'>Verificando ticket...</p>
            </>
          )}

          {isSuccess && (
            <>
              <div className='relative mb-6'>
                <div className='absolute inset-0 bg-green-500/20 rounded-full animate-ping' />
                <div className='absolute inset-0 bg-green-500/10 rounded-full animate-pulse' />
                <CheckCircle2 
                  className='relative h-28 w-28 text-green-500 transition-all duration-500 ease-out' 
                  style={{ 
                    animation: 'scaleIn 0.5s ease-out',
                    transform: 'scale(1)'
                  }}
                />
              </div>
              <div className='text-center space-y-4'>
                <p 
                  className='text-3xl font-bold text-green-600 dark:text-green-400 transition-all duration-500'
                  style={{ animation: 'fadeInUp 0.5s ease-out 0.1s both' }}
                >
                  ¡CHECK-IN EXITOSO!
                </p>
                
                {ticket && (
                  <div 
                    className='bg-green-50 dark:bg-green-950/30 rounded-lg p-4 space-y-3 mt-4 border border-green-200 dark:border-green-800'
                    style={{ animation: 'fadeInUp 0.5s ease-out 0.3s both' }}
                  >
                    {ticket.attendeeName && (
                      <div className='flex items-center justify-center gap-2 text-green-800 dark:text-green-200'>
                        <User className='h-5 w-5' />
                        <span className='font-semibold text-lg'>{ticket.attendeeName}</span>
                      </div>
                    )}
                    {ticket.ticketType && (
                      <div className='flex items-center justify-center gap-2 text-green-700 dark:text-green-300'>
                        <Ticket className='h-5 w-5' />
                        <span className='font-medium'>{ticket.ticketType.name}</span>
                      </div>
                    )}
                    {ticket.ticketNumber && (
                      <div className='flex items-center justify-center gap-2 text-green-600 dark:text-green-400 text-sm'>
                        <Hash className='h-4 w-4' />
                        <span className='font-mono'>{ticket.ticketNumber}</span>
                      </div>
                    )}
                  </div>
                )}
                
                {message && (
                  <p 
                    className='text-base text-muted-foreground font-medium transition-all duration-500 mt-2'
                    style={{ animation: 'fadeInUp 0.5s ease-out 0.4s both' }}
                  >
                    {message}
                  </p>
                )}
              </div>
            </>
          )}

          {isError && (
            <>
              <div className='relative mb-6'>
                <div className='absolute inset-0 bg-red-500/20 rounded-full animate-ping' />
                <XCircle 
                  className='relative h-28 w-28 text-red-500 transition-all duration-500 ease-out'
                  style={{ 
                    animation: 'scaleIn 0.5s ease-out',
                    transform: 'scale(1)'
                  }}
                />
              </div>
              <div className='text-center space-y-4'>
                <p 
                  className='text-3xl font-bold text-red-600 dark:text-red-400 transition-all duration-500'
                  style={{ animation: 'fadeInUp 0.5s ease-out 0.1s both' }}
                >
                  CHECK-IN INVÁLIDO
                </p>
                {message && (
                  <div 
                    className='bg-red-50 dark:bg-red-950/30 rounded-lg p-4 mt-4 border border-red-200 dark:border-red-800'
                    style={{ animation: 'fadeInUp 0.5s ease-out 0.2s both' }}
                  >
                    <p className='text-base text-red-800 dark:text-red-200 font-medium'>
                      {message}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Barra de progreso animada para procesamiento */}
        {isProcessing && (
          <div className='mt-6 w-full bg-muted rounded-full h-2 overflow-hidden'>
            <div className='h-full bg-primary rounded-full animate-pulse' style={{ width: '100%' }} />
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes scaleIn {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

