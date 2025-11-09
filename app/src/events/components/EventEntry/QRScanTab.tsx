/**
 * Componente para escanear QR codes en la entrada
 */

import { useState } from 'react';
import { useAction } from 'wasp/client/operations';
import { verifyTicketQR } from 'wasp/client/operations';
import { QRScanner } from '../CheckIn/QRScanner';
import { CheckInResult } from '../CheckIn/CheckInResult';
import { ScanFeedback } from '../CheckIn/ScanFeedback';
import { playSuccessSound, playErrorSound } from '../CheckIn/sounds';
import { Loader2 } from 'lucide-react';

interface QRScanTabProps {
  eventId: string;
}

export function QRScanTab({ eventId }: QRScanTabProps) {
  const verifyTicketQRFn = useAction(verifyTicketQR);
  const [lastResult, setLastResult] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<boolean | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');

  const handleQRScan = async (qrCode: string) => {
    console.log('handleQRScan llamado con:', { qrCode, eventId });
    setIsProcessing(true);
    
    // Mostrar feedback de procesamiento
    setShowFeedback(true);
    setFeedbackStatus(null);
    setFeedbackMessage('Verificando ticket...');
    
    try {
      console.log('Llamando a verifyTicketQR...');
      const result = await verifyTicketQRFn({
        qrCode,
        eventId,
        location: 'Entrada Principal',
        deviceInfo: navigator.userAgent,
      });

      console.log('Resultado de verifyTicketQR:', result);

      setLastResult({
        ...result,
        timestamp: new Date(),
      });

      // Actualizar feedback visual
      setFeedbackStatus(result.valid);
      setFeedbackMessage(result.message);

      if (result.valid) {
        console.log('Ticket válido, mostrando éxito');
        // No mostrar toast para no duplicar el feedback
        playSuccessSound();
      } else {
        console.log('Ticket inválido:', result.message);
        // No mostrar toast para no duplicar el feedback
        playErrorSound();
      }
    } catch (error: any) {
      console.error('Error en handleQRScan:', error);
      const errorMessage = error.message || 'Error al verificar el ticket';
      
      // Guardar el error como resultado para mostrarlo
      setLastResult({
        valid: false,
        message: errorMessage,
        ticket: undefined,
        timestamp: new Date(),
      });
      
      setFeedbackStatus(false);
      setFeedbackMessage(errorMessage);
      playErrorSound();
    } finally {
      console.log('Finalizando handleQRScan');
      setIsProcessing(false);
    }
  };

  const handleFeedbackComplete = () => {
    // Pequeño delay para asegurar que la animación de cierre termine
    setTimeout(() => {
      setShowFeedback(false);
      setFeedbackStatus(null);
      setFeedbackMessage('');
    }, 100);
  };

  return (
    <>
      {/* Feedback visual overlay */}
      <ScanFeedback
        isVisible={showFeedback}
        isValid={feedbackStatus}
        message={feedbackMessage}
        ticket={lastResult?.ticket}
        onAnimationComplete={handleFeedbackComplete}
      />
      
      {/* Layout responsivo: grid en desktop, columna en móvil */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Escáner QR - más pequeño */}
        <div className='order-1 lg:order-1'>
          <QRScanner onScan={handleQRScan} isProcessing={isProcessing} compact />
        </div>
        
        {/* Resultado detallado */}
        <div className='order-2 lg:order-2'>
          {lastResult && !showFeedback ? (
            <CheckInResult
              valid={lastResult.valid}
              message={lastResult.message}
              ticket={lastResult.ticket}
              timestamp={lastResult.timestamp}
            />
          ) : lastResult && showFeedback ? (
            // Mostrar un indicador de que se está procesando el resultado
            <div className='min-h-[400px] lg:min-h-full flex items-center justify-center p-8 border border-dashed rounded-lg bg-muted/50'>
              <div className='text-center text-muted-foreground'>
                <Loader2 className='h-8 w-8 animate-spin mx-auto mb-4' />
                <p className='text-lg font-medium mb-2'>Procesando resultado...</p>
              </div>
            </div>
          ) : (
            <div className='min-h-[400px] lg:min-h-full flex items-center justify-center p-8 border border-dashed rounded-lg bg-muted/50'>
              <div className='text-center text-muted-foreground'>
                <p className='text-lg font-medium mb-2'>Esperando escaneo...</p>
                <p className='text-sm'>El resultado del último check-in aparecerá aquí</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

