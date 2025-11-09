/**
 * Componente para mostrar vista previa de tickets a importar con edición
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Checkbox } from '../../../components/ui/checkbox';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import type { ParsedCSVRow } from './CSVUploader';
import type { TicketType } from 'wasp/entities';

export interface PreviewTicketRow extends ParsedCSVRow {
  selected: boolean;
  ticketTypeId: string;
}

interface ImportPreviewTableProps {
  rows: ParsedCSVRow[];
  ticketTypes: TicketType[];
  defaultTicketTypeId?: string;
  onImport: (selectedRows: PreviewTicketRow[]) => void;
  isImporting?: boolean;
}

export function ImportPreviewTable({
  rows,
  ticketTypes,
  defaultTicketTypeId,
  onImport,
  isImporting = false,
}: ImportPreviewTableProps) {
  const [previewRows, setPreviewRows] = useState<PreviewTicketRow[]>(() => {
    return rows.map((row) => ({
      ...row,
      selected: !row.errors || row.errors.length === 0,
      ticketTypeId: defaultTicketTypeId || ticketTypes[0]?.id || '',
    }));
  });

  // Actualizar cuando cambian las filas o el tipo por defecto
  useEffect(() => {
    setPreviewRows((prev) => {
      return rows.map((row, index) => {
        const existing = prev[index];
        return {
          ...row,
          selected: existing?.selected ?? (!row.errors || row.errors.length === 0),
          ticketTypeId: existing?.ticketTypeId || defaultTicketTypeId || ticketTypes[0]?.id || '',
        };
      });
    });
  }, [rows, defaultTicketTypeId, ticketTypes]);

  const handleSelectAll = (checked: boolean) => {
    setPreviewRows((prev) => prev.map((row) => ({ ...row, selected: checked })));
  };

  const handleSelectRow = (index: number, checked: boolean) => {
    setPreviewRows((prev) => {
      const newRows = [...prev];
      newRows[index] = { ...newRows[index], selected: checked };
      return newRows;
    });
  };

  const handleUpdateRow = (index: number, field: keyof PreviewTicketRow, value: any) => {
    setPreviewRows((prev) => {
      const newRows = [...prev];
      newRows[index] = { ...newRows[index], [field]: value };
      return newRows;
    });
  };

  const handleRemoveRow = (index: number) => {
    setPreviewRows((prev) => prev.filter((_, i) => i !== index));
  };

  const selectedRows = previewRows.filter((row) => row.selected);
  const allSelected = previewRows.length > 0 && previewRows.every((row) => row.selected);
  const someSelected = previewRows.some((row) => row.selected);

  const canImport = selectedRows.length > 0 && selectedRows.every((row) => row.ticketTypeId);

  const handleImport = () => {
    if (!canImport) {
      return;
    }
    onImport(selectedRows);
  };

  // Si solo hay un tipo de entrada, no permitir editar
  const isTicketTypeEditable = ticketTypes.length > 1;

  if (previewRows.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle>Vista Previa de Importación</CardTitle>
            <CardDescription>
              Revisa y edita los registros antes de importar. Selecciona los que deseas importar.
            </CardDescription>
          </div>
          <div className='flex items-center gap-2'>
            <Checkbox
              checked={allSelected}
              onCheckedChange={(checked) => handleSelectAll(checked === true)}
              className='mr-2'
            />
            <span className='text-sm text-muted-foreground'>
              {selectedRows.length} de {previewRows.length} seleccionados
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          {/* Tabla de vista previa */}
          <div className='border rounded-lg overflow-hidden'>
            <div className='overflow-x-auto'>
              <table className='w-full'>
                <thead className='bg-muted'>
                  <tr>
                    <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground w-12'>
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={(checked) => handleSelectAll(checked === true)}
                      />
                    </th>
                    <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground'>Nombre</th>
                    <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground'>Email</th>
                    <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground'>Teléfono</th>
                    <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground'>Tipo de Entrada</th>
                    <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground'>Estado</th>
                    <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground w-12'></th>
                  </tr>
                </thead>
                <tbody className='divide-y'>
                  {previewRows.map((row, index) => (
                    <tr key={index} className={row.selected ? 'bg-muted/30' : ''}>
                      <td className='px-4 py-3'>
                        <Checkbox
                          checked={row.selected}
                          onCheckedChange={(checked) => handleSelectRow(index, checked === true)}
                        />
                      </td>
                      <td className='px-4 py-3'>
                        <Input
                          value={row.name}
                          onChange={(e) => handleUpdateRow(index, 'name', e.target.value)}
                          className='min-w-[150px]'
                          disabled={isImporting}
                        />
                      </td>
                      <td className='px-4 py-3'>
                        <Input
                          type='email'
                          value={row.email}
                          onChange={(e) => handleUpdateRow(index, 'email', e.target.value)}
                          className='min-w-[200px]'
                          disabled={isImporting}
                        />
                      </td>
                      <td className='px-4 py-3'>
                        <Input
                          value={row.phone || ''}
                          onChange={(e) => handleUpdateRow(index, 'phone', e.target.value || undefined)}
                          className='min-w-[150px]'
                          placeholder='Opcional'
                          disabled={isImporting}
                        />
                      </td>
                      <td className='px-4 py-3'>
                        <Select
                          value={row.ticketTypeId}
                          onValueChange={(value) => handleUpdateRow(index, 'ticketTypeId', value)}
                          disabled={!isTicketTypeEditable || isImporting}
                        >
                          <SelectTrigger className='min-w-[180px]'>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ticketTypes.map((tt) => (
                              <SelectItem key={tt.id} value={tt.id}>
                                {tt.name} {tt.price > 0 ? `($${(tt.price / 100).toFixed(2)})` : '(Gratis)'}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className='px-4 py-3'>
                        {row.errors && row.errors.length > 0 ? (
                          <div className='flex items-center gap-1 text-destructive text-xs'>
                            <AlertCircle className='h-4 w-4' />
                            <span>{row.errors.join(', ')}</span>
                          </div>
                        ) : (
                          <div className='flex items-center gap-1 text-green-600 text-xs'>
                            <CheckCircle2 className='h-4 w-4' />
                            <span>Válido</span>
                          </div>
                        )}
                      </td>
                      <td className='px-4 py-3'>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => handleRemoveRow(index)}
                          disabled={isImporting}
                        >
                          <X className='h-4 w-4' />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Botón de importar */}
          <div className='flex items-center justify-between pt-4 border-t'>
            <div className='text-sm text-muted-foreground'>
              {selectedRows.length > 0 ? (
                <span>
                  {selectedRows.length} ticket(s) listo(s) para importar
                  {!canImport && ' (selecciona tipo de entrada para todos)'}
                </span>
              ) : (
                <span>Selecciona al menos un registro para importar</span>
              )}
            </div>
            <Button onClick={handleImport} disabled={!canImport || isImporting} size='lg'>
              {isImporting ? 'Importando...' : `Importar ${selectedRows.length} Ticket(s)`}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

