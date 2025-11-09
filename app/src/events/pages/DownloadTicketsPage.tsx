/**
 * Página para descargar tickets por email (sin autenticación)
 */

import { useParams, useSearchParams } from 'react-router-dom';
import { useAction } from 'wasp/client/operations';
import { downloadTicketsByEmail } from 'wasp/client/operations';
import { useEffect, useState } from 'react';
import { Loader2, Download, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';

export default function DownloadTicketsPage() {
  const { token } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email');
  const eventId = searchParams.get('eventId');
  const downloadTicketsFn = useAction(downloadTicketsByEmail);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const downloadTickets = async () => {
      if (!email || !eventId) {
        setError('Parámetros inválidos');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const result = await downloadTicketsFn({ email, eventId }) as { pdfBase64: string; filename: string };

        // Crear un blob del PDF y descargarlo
        const binaryString = atob(result.pdfBase64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        // Redirigir después de un momento
        setTimeout(() => {
          window.location.href = '/resend-tickets?success=true';
        }, 2000);
      } catch (err: any) {
        setError(err.message || 'Error al descargar las entradas');
        setIsLoading(false);
      }
    };

    downloadTickets();
  }, [email, eventId, downloadTicketsFn]);

  if (isLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <Card className='max-w-md w-full'>
          <CardContent className='py-12 text-center'>
            <Loader2 className='h-8 w-8 animate-spin mx-auto mb-4 text-primary' />
            <p className='text-muted-foreground'>Preparando descarga de entradas...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <Card className='max-w-md w-full'>
          <CardContent className='py-12 text-center'>
            <AlertCircle className='h-8 w-8 mx-auto mb-4 text-red-500' />
            <h2 className='text-xl font-semibold mb-2'>Error</h2>
            <p className='text-muted-foreground mb-4'>{error}</p>
            <a href='/resend-tickets' className='text-primary hover:underline'>
              Solicitar nuevo envío
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}

