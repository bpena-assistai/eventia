/**
 * Componente para gestionar colaboradores del evento
 */

import { useState } from 'react';
import { useQuery, useAction } from 'wasp/client/operations';
import { getEventCollaborators, addCollaborator, removeCollaborator } from 'wasp/client/operations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Loader2, UserPlus, Trash2, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Event } from 'wasp/entities';

interface CollaboratorsTabProps {
  eventId: string;
  event: Event;
}

export function CollaboratorsTab({ eventId, event }: CollaboratorsTabProps) {
  const [email, setEmail] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const { data: collaborators, isLoading, refetch } = useQuery(getEventCollaborators, { eventId });
  const addCollaboratorFn = useAction(addCollaborator);
  const removeCollaboratorFn = useAction(removeCollaborator);

  const handleAddCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !email.includes('@')) {
      toast.error('Por favor ingresa un correo electrónico válido');
      return;
    }

    setIsAdding(true);
    try {
      await addCollaboratorFn({ eventId, email: email.trim() });
      toast.success('Colaborador agregado exitosamente');
      setEmail('');
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Error al agregar colaborador');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveCollaborator = async (collaboratorId: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este colaborador?')) {
      return;
    }

    try {
      await removeCollaboratorFn({ eventId, collaboratorId });
      toast.success('Colaborador eliminado exitosamente');
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar colaborador');
    }
  };

  return (
    <div className='space-y-6'>
      <div>
        <h2 className='text-2xl font-bold text-foreground mb-2'>Colaboradores</h2>
        <p className='text-muted-foreground'>
          Agrega colaboradores para que puedan ayudarte a gestionar este evento. Los colaboradores pueden realizar check-ins, ver asistentes y estadísticas.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <UserPlus className='h-5 w-5' />
            Agregar Colaborador
          </CardTitle>
          <CardDescription>
            Ingresa el correo electrónico del usuario que deseas agregar como colaborador. Debe tener una cuenta en Eventia.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddCollaborator} className='space-y-4'>
            <div>
              <Label htmlFor='email'>Correo Electrónico</Label>
              <Input
                id='email'
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='colaborador@ejemplo.com'
                required
                className='mt-1'
              />
              <p className='text-xs text-muted-foreground mt-1'>
                El usuario recibirá un email de notificación y podrá acceder al dashboard del evento.
              </p>
            </div>
            <Button type='submit' disabled={isAdding || !email.trim() || !email.includes('@')}>
              {isAdding ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  Agregando...
                </>
              ) : (
                <>
                  <UserPlus className='mr-2 h-4 w-4' />
                  Agregar Colaborador
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Colaboradores Actuales</CardTitle>
          <CardDescription>
            Lista de usuarios que tienen acceso como colaboradores a este evento.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className='text-center py-8'>
              <Loader2 className='h-6 w-6 animate-spin mx-auto mb-2 text-muted-foreground' />
              <p className='text-muted-foreground'>Cargando colaboradores...</p>
            </div>
          ) : collaborators && Array.isArray(collaborators) && collaborators.length > 0 ? (
            <div className='space-y-3'>
              {collaborators.map((collaborator: any) => (
                <div
                  key={collaborator.id}
                  className='flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors'
                >
                  <div className='flex items-center gap-3'>
                    <div className='h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center'>
                      <User className='h-5 w-5 text-primary' />
                    </div>
                    <div>
                      <p className='font-medium text-foreground'>
                        {collaborator.user.username || collaborator.user.email}
                      </p>
                      <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                        <Mail className='h-3 w-3' />
                        <span>{collaborator.user.email}</span>
                      </div>
                      <p className='text-xs text-muted-foreground mt-1'>
                        Agregado el {new Date(collaborator.createdAt).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => handleRemoveCollaborator(collaborator.id)}
                    className='text-destructive hover:text-destructive'
                  >
                    <Trash2 className='h-4 w-4 mr-2' />
                    Eliminar
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className='text-center py-8'>
              <User className='h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50' />
              <p className='text-muted-foreground'>No hay colaboradores agregados aún</p>
              <p className='text-sm text-muted-foreground mt-1'>
                Agrega colaboradores usando el formulario de arriba
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

