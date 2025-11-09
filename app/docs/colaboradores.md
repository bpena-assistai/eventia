# Sistema de Colaboradores

## ¿Qué hace esta sección?

El sistema de colaboradores permite a los organizadores invitar a otros usuarios para ayudar a gestionar sus eventos. Los colaboradores tienen acceso al dashboard del evento y pueden realizar check-ins, ver asistentes y estadísticas.

## Funcionalidades Principales

- ✅ **Agregar colaboradores** - Invitar usuarios por email
- ✅ **Eliminar colaboradores** - Remover acceso
- ✅ **Notificaciones por email** - Los colaboradores reciben email al ser agregados
- ✅ **Permisos granulares** - Control de acceso al dashboard
- ✅ **Gestión desde dashboard** - Interfaz completa en el dashboard del evento

## Modelos de Base de Datos

### EventCollaborator

```prisma
model EventCollaborator {
  id                String      @id @default(uuid())
  createdAt         DateTime    @default(now())
  
  eventId           String
  event             Event       @relation(...)
  userId            String
  user              User        @relation(...)
  
  role              String      @default("collaborator") 
  // "collaborator" | "admin" (futuro)
  
  @@unique([eventId, userId])
  @@index([eventId])
  @@index([userId])
}
```

### Event (relación)

```prisma
model Event {
  // ... otros campos
  collaborators     EventCollaborator[]
}
```

### User (relación)

```prisma
model User {
  // ... otros campos
  collaboratedEvents EventCollaborator[]
}
```

## Operaciones Principales

### Queries

- `getEventCollaborators` - Lista de colaboradores de un evento

### Actions

- `addCollaborator` - Agregar colaborador por email
- `removeCollaborator` - Eliminar colaborador

## Estructura de Archivos

```
src/events/
├── pages/
│   └── EventDashboardPage.tsx
├── components/
│   └── EventDashboard/
│       └── CollaboratorsTab.tsx  # Gestión de colaboradores
├── operations.ts                  # Actions
└── queries.ts                     # Queries
```

## Flujo de Uso

### 1. Agregar Colaborador

1. Organizador accede al dashboard del evento
2. Pestaña "Colaboradores"
3. Ingresa el email del usuario
4. Click en "Agregar Colaborador"
5. Se ejecuta `addCollaborator`:
   - Verifica que el evento existe
   - Verifica que el usuario es organizador
   - Busca usuario por email
   - Verifica que no sea el organizador
   - Verifica que no sea ya colaborador
   - Crea `EventCollaborator`
   - Envía email de notificación
6. El colaborador aparece en la lista
7. El colaborador recibe email con link al dashboard

### 2. Eliminar Colaborador

1. En la lista de colaboradores
2. Click en "Eliminar" junto al colaborador
3. Confirmar eliminación
4. Se ejecuta `removeCollaborator`:
   - Verifica permisos
   - Elimina `EventCollaborator`
5. El colaborador desaparece de la lista
6. Pierde acceso inmediatamente

### 3. Acceso de Colaborador

1. Colaborador recibe email
2. Hace click en el link
3. Si no está autenticado, debe iniciar sesión
4. Accede al dashboard del evento
5. Puede:
   - Ver estadísticas
   - Ver asistentes
   - Realizar check-ins
   - Ver historial
   - Gestionar venta en puerta
6. **NO puede**:
   - Editar evento
   - Publicar/cancelar
   - Agregar/eliminar colaboradores
   - Gestionar tipos de entrada
   - Ver configuración

## Ejemplo de Código

### Agregar Colaborador

```typescript
export const addCollaborator: AddCollaborator<...> = async (rawArgs, context) => {
  const data = ensureArgsSchemaOrThrowHttpError(addCollaboratorSchema, rawArgs);
  
  // Verificar que el evento existe y el usuario es organizador
  const event = await context.entities.Event.findUnique({
    where: { id: data.eventId }
  });
  
  if (!event) {
    throw new HttpError(404, 'Evento no encontrado');
  }
  
  if (event.organizerId !== context.user.id && !context.user.isAdmin) {
    throw new HttpError(403, 'Solo el organizador puede agregar colaboradores');
  }
  
  // Buscar usuario por email
  const collaboratorUser = await context.entities.User.findUnique({
    where: { email: data.email.toLowerCase().trim() }
  });
  
  if (!collaboratorUser) {
    throw new HttpError(404, 'Usuario no encontrado. Debe tener cuenta en Eventia.');
  }
  
  // Verificar que no sea el organizador
  if (collaboratorUser.id === event.organizerId) {
    throw new HttpError(400, 'El organizador ya tiene acceso completo');
  }
  
  // Verificar que no sea ya colaborador
  const existing = await context.entities.EventCollaborator.findUnique({
    where: {
      eventId_userId: {
        eventId: data.eventId,
        userId: collaboratorUser.id
      }
    }
  });
  
  if (existing) {
    throw new HttpError(400, 'Este usuario ya es colaborador');
  }
  
  // Crear colaborador
  const collaborator = await context.entities.EventCollaborator.create({
    data: {
      eventId: data.eventId,
      userId: collaboratorUser.id,
      role: 'collaborator'
    },
    include: {
      user: { select: { id: true, email: true, username: true } },
      event: { select: { id: true, name: true } }
    }
  });
  
  // Enviar email
  await emailSender.send({
    to: collaboratorUser.email!,
    subject: `Has sido agregado como colaborador - ${event.name}`,
    html: `...`
  });
  
  return collaborator;
};
```

### Verificar Permisos

```typescript
// En queries.ts - getEventDashboard
const isOrganizer = event.organizerId === context.user.id;
const isCollaborator = await context.entities.EventCollaborator.findUnique({
  where: {
    eventId_userId: {
      eventId,
      userId: context.user.id
    }
  }
});

if (!isOrganizer && !isCollaborator && !context.user.isAdmin) {
  throw new HttpError(403, 'No tienes permiso');
}
```

### Componente UI

```typescript
export function CollaboratorsTab({ eventId, event }: Props) {
  const { data: collaborators, refetch } = useQuery(getEventCollaborators, { eventId });
  const addCollaboratorFn = useAction(addCollaborator);
  
  const handleAdd = async (email: string) => {
    await addCollaboratorFn({ eventId, email });
    refetch();
  };
  
  return (
    <div>
      <form onSubmit={(e) => {
        e.preventDefault();
        handleAdd(email);
      }}>
        <Input type="email" value={email} onChange={...} />
        <Button type="submit">Agregar</Button>
      </form>
      
      <div>
        {collaborators?.map(collab => (
          <div key={collab.id}>
            <span>{collab.user.email}</span>
            <Button onClick={() => handleRemove(collab.id)}>Eliminar</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Cómo Modificar

### Agregar Roles

1. Actualizar schema para usar enum:
```prisma
enum CollaboratorRole {
  COLLABORATOR
  ADMIN
}

model EventCollaborator {
  role CollaboratorRole @default(COLLABORATOR)
}
```

2. Actualizar lógica de permisos:
```typescript
if (collaborator.role === 'ADMIN') {
  // Permisos adicionales
}
```

### Cambiar Permisos

Editar verificaciones en `queries.ts` y `operations.ts`:

```typescript
// Permitir que colaboradores editen tipos de entrada
if (isOrganizer || (isCollaborator && collaborator.role === 'ADMIN')) {
  // Permitir acción
}
```

### Agregar Notificaciones

En `addCollaborator`, después de crear:

```typescript
// Notificar al organizador
await emailSender.send({
  to: event.organizer.email,
  subject: `Nuevo colaborador agregado`,
  html: `${collaboratorUser.email} ha sido agregado como colaborador`
});
```

## Validaciones

- Solo el organizador puede agregar/eliminar
- El usuario debe existir en el sistema
- No se puede agregar al organizador
- No se puede agregar dos veces
- El email debe ser válido

## Permisos por Rol

### Organizador
- ✅ Todo (acceso completo)

### Colaborador
- ✅ Ver dashboard
- ✅ Ver estadísticas
- ✅ Ver asistentes
- ✅ Realizar check-ins
- ✅ Venta en puerta
- ✅ Ver historial
- ❌ Editar evento
- ❌ Publicar/cancelar
- ❌ Gestionar colaboradores
- ❌ Gestionar tipos de entrada
- ❌ Ver configuración

### Admin (futuro)
- ✅ Todo lo de colaborador
- ✅ Editar tipos de entrada
- ✅ Ver configuración (solo lectura)

