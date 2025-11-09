import { useQuery, useAction } from 'wasp/client/operations';
import { getUserTickets, downloadTicketPDF } from 'wasp/client/operations';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Ticket, Download, Calendar, MapPin, Loader2 } from 'lucide-react';
import { formatPrice } from '../utils';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function MyTicketsPage() {
  const { data: tickets, isLoading, error } = useQuery(getUserTickets);

  if (isLoading) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center'>Cargando entradas...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <div className='text-center text-red-500'>Error al cargar entradas: {error.message}</div>
        </div>
      </div>
    );
  }

  if (!tickets || tickets.length === 0) {
    return (
      <div className='py-10'>
        <div className='mx-auto max-w-7xl px-6 lg:px-8'>
          <Card>
            <CardContent className='py-12 text-center'>
              <Ticket className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
              <p className='text-muted-foreground mb-4'>No tienes entradas compradas aún.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className='py-10'>
      <div className='mx-auto max-w-7xl px-6 lg:px-8'>
        <h1 className='text-3xl font-bold text-foreground mb-8'>Mis Entradas</h1>

        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {tickets.map((ticket: any) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TicketCard({ ticket }: { ticket: any }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const downloadTicketPDFFn = useAction(downloadTicketPDF);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const result = await downloadTicketPDFFn({ ticketId: ticket.id }) as { pdfBase64: string; filename: string };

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

      toast.success('PDF descargado exitosamente');
    } catch (error: any) {
      console.error('Error al descargar PDF:', error);
      toast.error(error.message || 'Error al descargar el PDF');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Card className='hover:shadow-lg transition-shadow'>
      <CardHeader>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <CardTitle className='text-lg mb-2'>{ticket.event.name}</CardTitle>
            <p className='text-sm text-muted-foreground'>{ticket.ticketType.name}</p>
          </div>
          <span
            className={`px-2 py-1 text-xs rounded ${
              ticket.status === 'valid' ? 'bg-green-500 text-white' : ticket.status === 'used' ? 'bg-blue-500 text-white' : 'bg-gray-200'
            }`}
          >
            {ticket.status === 'valid' ? 'Válido' : ticket.status === 'used' ? 'Usado' : ticket.status}
          </span>
        </div>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='flex justify-center bg-white p-4 rounded'>
          <QRCodeSVG value={ticket.qrCode} size={150} />
        </div>

        <div className='space-y-2 text-sm'>
          <div className='flex items-center'>
            <Calendar className='mr-2 h-4 w-4 text-muted-foreground' />
            {new Date(ticket.event.startDate).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
          {ticket.event.locationName && (
            <div className='flex items-center'>
              <MapPin className='mr-2 h-4 w-4 text-muted-foreground' />
              {ticket.event.locationName}
            </div>
          )}
          <div className='pt-2 border-t'>
            <p className='text-xs text-muted-foreground'>Ticket #</p>
            <p className='font-mono text-sm'>{ticket.ticketNumber}</p>
          </div>
        </div>

        <Button 
          variant='outline' 
          className='w-full' 
          onClick={handleDownloadPDF}
          disabled={isDownloading}
        >
          {isDownloading ? (
            <>
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              Descargando...
            </>
          ) : (
            <>
              <Download className='mr-2 h-4 w-4' />
              Descargar PDF
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

