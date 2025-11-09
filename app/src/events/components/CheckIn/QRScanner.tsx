/**
 * Componente de escáner QR para check-in
 */

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Loader2, Camera, CameraOff } from 'lucide-react';
import toast from 'react-hot-toast';

// Importación de html5-qrcode
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerProps {
  onScan: (qrCode: string) => Promise<void>;
  isProcessing?: boolean;
  compact?: boolean; // Para hacer el escáner más pequeño
}

export function QRScanner({ onScan, isProcessing = false, compact = false }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerRef = useRef<HTMLDivElement>(null);
  const isProcessingRef = useRef(false);
  const containerIdRef = useRef(`scanner-container-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const isMountedRef = useRef(true);

  // Limpiar el escáner cuando el componente se desmonte
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // Limpiar el escáner cuando el componente se desmonte
      if (scannerRef.current) {
        const scanner = scannerRef.current;
        scannerRef.current = null; // Limpiar referencia inmediatamente
        
        // Detener el escáner de forma asíncrona para evitar conflictos con React
        // Usar una función auxiliar para verificar el estado antes de detener
        const cleanup = async () => {
          try {
            // Verificar si el escáner está corriendo antes de intentar detenerlo
            // html5-qrcode no expone un método para verificar el estado, así que
            // simplemente intentamos detener y manejamos el error si no está corriendo
            await scanner.stop().catch((error: any) => {
              // Ignorar errores específicos que indican que el escáner no está corriendo
              if (
                error?.message?.includes('not running') ||
                error?.message?.includes('not paused') ||
                error?.message?.includes('scanner is not running')
              ) {
                // El escáner ya está detenido, esto es normal
                return;
              }
              // Re-lanzar otros errores para que se manejen en el finally
              throw error;
            });
          } catch (error) {
            // Ignorar todos los errores al detener durante el cleanup
            // Es seguro ignorar errores durante el desmontaje
          } finally {
            try {
              scanner.clear();
            } catch (e) {
              // Ignorar errores al limpiar
            }
          }
        };
        
        // Ejecutar cleanup de forma asíncrona
        cleanup();
      }
    };
  }, []);

  const startScanning = async () => {
    // Verificar que Html5Qrcode está disponible
    if (typeof Html5Qrcode === 'undefined' || !Html5Qrcode) {
      toast.error('Biblioteca de escáner QR no disponible. Por favor, recarga la página.');
      return;
    }

    // Si ya hay un escáner activo, detenerlo primero
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop().catch((error: any) => {
          // Ignorar errores específicos que indican que el escáner no está corriendo
          if (
            error?.message?.includes('not running') ||
            error?.message?.includes('not paused') ||
            error?.message?.includes('scanner is not running')
          ) {
            // El escáner ya está detenido, esto es normal
            return;
          }
          // Re-lanzar otros errores
          throw error;
        });
        await scannerRef.current.clear();
      } catch (error) {
        // Ignorar errores al limpiar (puede que ya esté detenido)
      } finally {
        scannerRef.current = null;
      }
    }

    // Primero establecer isScanning para que React renderice el contenedor
    setIsScanning(true);

    // Esperar a que React renderice el contenedor
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Verificar que el elemento existe en el DOM
    const containerElement = document.getElementById(containerIdRef.current);
    if (!containerElement) {
      toast.error('No se pudo encontrar el contenedor del escáner');
      setIsScanning(false);
      return;
    }

    try {
      const scanner = new Html5Qrcode(containerIdRef.current);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: compact ? { width: 200, height: 200 } : { width: 250, height: 250 },
          aspectRatio: 1.0,
          disableFlip: false,
        },
        async (decodedText) => {
          console.log('QR Code escaneado:', decodedText);
          
          if (isProcessingRef.current) {
            console.log('Ya se está procesando un QR, ignorando...');
            return;
          }
          
          isProcessingRef.current = true;
          
          // Mostrar feedback visual
          toast.loading('Procesando código QR...', { id: 'qr-scan' });
          
          // Detener el escáner antes de procesar
          const currentScanner = scannerRef.current;
          if (currentScanner) {
            try {
              await currentScanner.stop().catch((error: any) => {
                // Ignorar errores específicos que indican que el escáner no está corriendo
                if (
                  error?.message?.includes('not running') ||
                  error?.message?.includes('not paused') ||
                  error?.message?.includes('scanner is not running')
                ) {
                  // El escáner ya está detenido, esto es normal
                  return;
                }
                // Re-lanzar otros errores
                throw error;
              });
              await currentScanner.clear();
            } catch (error) {
              // Ignorar errores al detener (puede que ya esté detenido)
              // No loguear errores esperados
            } finally {
              setIsScanning(false);
            }
          }
          
          try {
            console.log('Llamando a onScan con:', decodedText);
            await onScan(decodedText);
            toast.dismiss('qr-scan');
            
            // Reiniciar después de procesar exitosamente
            setTimeout(() => {
              if (isMountedRef.current && !isProcessingRef.current && scannerContainerRef.current) {
                console.log('Reiniciando escáner...');
                startScanning();
              }
            }, 1500);
          } catch (error) {
            console.error('Error en onScan:', error);
            toast.dismiss('qr-scan');
            // Error manejado por el componente padre
            setTimeout(() => {
              if (isMountedRef.current && !isProcessingRef.current && scannerContainerRef.current) {
                console.log('Reiniciando escáner después de error...');
                startScanning();
              }
            }, 2000);
          } finally {
            setTimeout(() => {
              if (isMountedRef.current) {
                isProcessingRef.current = false;
              }
            }, 2000);
          }
        },
        (errorMessage) => {
          // Ignorar errores de escaneo continuo (son normales mientras busca)
          // Solo loguear si no es un error común
          if (!errorMessage.includes('NotFoundException') && !errorMessage.includes('No QR code')) {
            console.debug('Error de escaneo (normal):', errorMessage);
          }
        }
      );
    } catch (error: any) {
      console.error('Error al iniciar el escáner:', error);
      let errorMessage = 'Error al iniciar el escáner';
      
      if (error.message) {
        if (error.message.includes('Permission denied') || error.message.includes('NotAllowedError')) {
          errorMessage = 'Permiso de cámara denegado. Por favor, permite el acceso a la cámara en la configuración del navegador.';
        } else if (error.message.includes('NotFoundError') || error.message.includes('No camera')) {
          errorMessage = 'No se encontró ninguna cámara. Asegúrate de tener una cámara conectada.';
        } else {
          errorMessage = `Error al iniciar el escáner: ${error.message}`;
        }
      }
      
      toast.error(errorMessage);
      setIsScanning(false);
      
      // Limpiar referencia si falló
      if (scannerRef.current) {
        scannerRef.current = null;
      }
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop().catch((error: any) => {
          // Ignorar errores específicos que indican que el escáner no está corriendo
          if (
            error?.message?.includes('not running') ||
            error?.message?.includes('not paused') ||
            error?.message?.includes('scanner is not running')
          ) {
            // El escáner ya está detenido, esto es normal
            return;
          }
          // Re-lanzar otros errores
          throw error;
        });
        await scannerRef.current.clear();
      } catch (error) {
        // Ignorar errores al detener (puede que ya esté detenido)
        // No loguear errores esperados durante el cleanup
      } finally {
        scannerRef.current = null;
      }
    }
    
    setIsScanning(false);
    isProcessingRef.current = false;
  };

  return (
    <Card className={compact ? 'h-full flex flex-col' : ''}>
      <CardHeader className={compact ? 'pb-3 flex-shrink-0' : ''}>
        <CardTitle className={`flex items-center gap-2 ${compact ? 'text-base' : ''}`}>
          <Camera className={`${compact ? 'h-4 w-4' : 'h-5 w-5'}`} />
          Escáner QR
        </CardTitle>
      </CardHeader>
      <CardContent className={`${compact ? 'p-4 flex-1 flex flex-col' : ''}`}>
        <div className={`w-full ${compact ? 'max-w-xs mx-auto aspect-square flex-shrink-0' : 'aspect-square'} bg-black rounded-lg mb-4 overflow-hidden relative`}>
          {!isScanning ? (
            <div className='absolute inset-0 flex items-center justify-center text-white text-center z-10'>
              <div>
                <CameraOff className={`${compact ? 'h-8 w-8' : 'h-12 w-12'} mx-auto mb-2 opacity-50`} />
                <p className={`${compact ? 'text-xs' : 'text-sm'} opacity-75`}>Presiona "Iniciar Escáner" para comenzar</p>
              </div>
            </div>
          ) : (
            <div
              key={containerIdRef.current}
              id={containerIdRef.current}
              ref={scannerContainerRef}
              className='w-full h-full'
            />
          )}
        </div>

        {!isScanning ? (
          <Button onClick={startScanning} className='w-full' disabled={isProcessing}>
            <Camera className='mr-2 h-4 w-4' />
            Iniciar Escáner
          </Button>
        ) : (
          <Button onClick={stopScanning} variant='destructive' className='w-full' disabled={isProcessing}>
            <CameraOff className='mr-2 h-4 w-4' />
            Detener Escáner
          </Button>
        )}

        {isProcessing && (
          <div className='mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground'>
            <Loader2 className='h-4 w-4 animate-spin' />
            <span>Procesando ticket...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


