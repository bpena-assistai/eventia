/**
 * Componente principal para importar tickets desde CSV
 */

import { useState } from 'react';
import { useAction } from 'wasp/client/operations';
import { importTicketsFromCSV } from 'wasp/client/operations';
import { CSVUploader, type ParsedCSVRow } from './CSVUploader';
import { ImportPreviewTable, type PreviewTicketRow } from './ImportPreviewTable';
import { Card, CardContent } from '../../../components/ui/card';
import { Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { TicketType } from 'wasp/entities';

interface ImportTicketsTabProps {
  eventId: string;
  event: any; // Event con relaciones incluidas desde getEventDashboard
}

export function ImportTicketsTab({ eventId, event }: ImportTicketsTabProps) {
  const [parsedRows, setParsedRows] = useState<ParsedCSVRow[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const importTicketsFn = useAction(importTicketsFromCSV);

  const ticketTypes = (event?.ticketTypes || []) as TicketType[];
  const defaultTicketTypeId = ticketTypes.length === 1 ? ticketTypes[0].id : undefined;

  // Validar que hay tipos de entrada
  if (ticketTypes.length === 0) {
    return (
      <Card>
        <CardContent className='py-10'>
          <div className='text-center text-muted-foreground'>
            <p className='mb-2'>No hay tipos de entrada configurados para este evento.</p>
            <p className='text-sm'>Crea al menos un tipo de entrada antes de importar tickets.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleFileParsed = (rows: ParsedCSVRow[]) => {
    setParsedRows(rows);
  };

  const handleImport = async (selectedRows: PreviewTicketRow[]) => {
    if (selectedRows.length === 0) {
      toast.error('Selecciona al menos un registro para importar');
      return;
    }

    // Validar que todos tienen tipo de entrada
    const rowsWithoutType = selectedRows.filter((row) => !row.ticketTypeId);
    if (rowsWithoutType.length > 0) {
      toast.error('Todos los registros deben tener un tipo de entrada seleccionado');
      return;
    }

    setIsImporting(true);

    try {
      // Preparar datos para la acción
      const ticketsToImport = selectedRows.map((row) => ({
        name: row.name.trim(),
        email: row.email.trim().toLowerCase(),
        phone: row.phone?.trim() || null,
        ticketTypeId: row.ticketTypeId,
      }));

      const result = await importTicketsFn({
        eventId,
        tickets: ticketsToImport,
      });

      if (result.success) {
        toast.success(result.message, { duration: 5000 });
        // Limpiar estado después de importación exitosa
        setParsedRows([]);
      } else {
        toast.error(result.message || 'Error al importar tickets');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al importar tickets');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className='space-y-6'>
      <div>
        <h2 className='text-2xl font-bold mb-2'>Importar Tickets desde CSV</h2>
        <p className='text-muted-foreground'>
          Sube un archivo CSV con los datos de los asistentes para crear tickets masivamente.
        </p>
      </div>

      {parsedRows.length === 0 ? (
        <CSVUploader onFileParsed={handleFileParsed} disabled={isImporting} />
      ) : (
        <>
          <CSVUploader onFileParsed={handleFileParsed} disabled={isImporting} />
          <ImportPreviewTable
            rows={parsedRows}
            ticketTypes={ticketTypes}
            defaultTicketTypeId={defaultTicketTypeId}
            onImport={handleImport}
            isImporting={isImporting}
          />
        </>
      )}
    </div>
  );
}

