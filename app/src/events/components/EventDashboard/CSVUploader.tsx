/**
 * Componente para subir y parsear archivos CSV
 */

import { useRef, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export interface ParsedCSVRow {
  name: string;
  email: string;
  phone?: string;
  rowNumber: number;
  errors?: string[];
}

interface CSVUploaderProps {
  onFileParsed: (rows: ParsedCSVRow[]) => void;
  disabled?: boolean;
}

export function CSVUploader({ onFileParsed, disabled = false }: CSVUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const parseCSV = (text: string): ParsedCSVRow[] => {
    const lines = text.split('\n').filter((line) => line.trim().length > 0);
    const rows: ParsedCSVRow[] = [];
    const errors: string[] = [];

    // Detectar encabezados (primera línea)
    const headerLine = lines[0]?.toLowerCase().trim();
    const hasHeaders = headerLine?.includes('nombre') || headerLine?.includes('name') || 
                      headerLine?.includes('email') || headerLine?.includes('correo') ||
                      headerLine?.includes('tel') || headerLine?.includes('phone');

    const startIndex = hasHeaders ? 1 : 0;
    const dataLines = lines.slice(startIndex);

    // Detectar índices de columnas
    let nameIndex = -1;
    let emailIndex = -1;
    let phoneIndex = -1;

    if (hasHeaders && lines[0]) {
      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/"/g, ''));
      nameIndex = headers.findIndex((h) => h.includes('nombre') || h.includes('name'));
      emailIndex = headers.findIndex((h) => h.includes('email') || h.includes('correo'));
      phoneIndex = headers.findIndex((h) => h.includes('tel') || h.includes('phone') || h.includes('telefono'));
    } else {
      // Si no hay headers, asumir orden: nombre, email, teléfono
      nameIndex = 0;
      emailIndex = 1;
      phoneIndex = 2;
    }

    if (emailIndex === -1) {
      errors.push('No se encontró la columna de email en el CSV. Asegúrate de que el CSV tenga columnas: nombre, email, teléfono (opcional)');
      toast.error('Formato de CSV inválido: falta la columna de email');
      return [];
    }

    // Parsear cada línea
    dataLines.forEach((line, index) => {
      const rowNumber = startIndex + index + 1;
      const columns = line.split(',').map((col) => col.trim().replace(/^"|"$/g, ''));

      if (columns.length === 0 || columns.every((col) => !col.trim())) {
        return; // Saltar líneas vacías
      }

      const name = nameIndex >= 0 && nameIndex < columns.length ? columns[nameIndex] : '';
      const email = emailIndex >= 0 && emailIndex < columns.length ? columns[emailIndex] : '';
      const phone = phoneIndex >= 0 && phoneIndex < columns.length ? columns[phoneIndex] : undefined;

      const rowErrors: string[] = [];

      if (!name || name.trim().length === 0) {
        rowErrors.push('Nombre requerido');
      }

      if (!email || email.trim().length === 0) {
        rowErrors.push('Email requerido');
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        rowErrors.push('Email inválido');
      }

      rows.push({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || undefined,
        rowNumber,
        errors: rowErrors.length > 0 ? rowErrors : undefined,
      });
    });

    if (rows.length === 0) {
      errors.push('No se encontraron datos válidos en el CSV');
      toast.error('El CSV está vacío o no tiene datos válidos');
    }

    return rows;
  };

  const handleFileSelect = async (file: File) => {
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Por favor, selecciona un archivo CSV');
      return;
    }

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsedRows = parseCSV(text);

        if (parsedRows.length === 0) {
          toast.error('No se pudieron parsear datos del CSV');
          return;
        }

        const rowsWithErrors = parsedRows.filter((r) => r.errors && r.errors.length > 0);
        if (rowsWithErrors.length > 0) {
          toast.error(`${rowsWithErrors.length} fila(s) tienen errores. Revisa la vista previa.`, {
            duration: 5000,
          });
        } else {
          toast.success(`CSV parseado correctamente: ${parsedRows.length} registro(s) encontrado(s)`);
        }

        onFileParsed(parsedRows);
      } catch (error: any) {
        toast.error(`Error al leer el archivo: ${error.message}`);
      }
    };

    reader.onerror = () => {
      toast.error('Error al leer el archivo CSV');
    };

    reader.readAsText(file, 'UTF-8');
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Importar Tickets desde CSV</CardTitle>
        <CardDescription>
          Sube un archivo CSV con las columnas: nombre, email, teléfono (opcional). El teléfono es opcional.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-primary/50'}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !disabled && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type='file'
            accept='.csv'
            onChange={handleFileInputChange}
            className='hidden'
            disabled={disabled}
          />

          {fileName ? (
            <div className='space-y-2'>
              <FileText className='h-12 w-12 mx-auto text-muted-foreground' />
              <p className='text-sm font-medium'>{fileName}</p>
              <Button
                variant='outline'
                size='sm'
                onClick={(e) => {
                  e.stopPropagation();
                  setFileName(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
              >
                Cambiar archivo
              </Button>
            </div>
          ) : (
            <div className='space-y-2'>
              <Upload className='h-12 w-12 mx-auto text-muted-foreground' />
              <div>
                <p className='text-sm font-medium'>
                  Arrastra y suelta un archivo CSV aquí, o haz clic para seleccionar
                </p>
                <p className='text-xs text-muted-foreground mt-2'>
                  Formato esperado: nombre, email, teléfono (opcional)
                </p>
              </div>
            </div>
          )}
        </div>

        <div className='mt-4 p-3 bg-muted rounded-lg'>
          <div className='flex items-start gap-2'>
            <AlertCircle className='h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0' />
            <div className='text-xs text-muted-foreground'>
              <p className='font-medium mb-1'>Formato del CSV:</p>
              <ul className='list-disc list-inside space-y-1'>
                <li>Primera fila puede contener encabezados (opcional)</li>
                <li>Columnas: nombre, email, teléfono (opcional)</li>
                <li>El email es obligatorio y debe ser válido</li>
                <li>El nombre es obligatorio</li>
                <li>El teléfono es opcional</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

