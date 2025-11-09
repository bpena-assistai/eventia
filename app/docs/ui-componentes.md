# UI y Componentes

## ¿Qué hace esta sección?

Esta sección documenta los componentes de interfaz de usuario reutilizables, el sistema de layouts y las convenciones de diseño de Eventia.

## Componentes Principales

### ShadCN UI

Eventia usa [ShadCN UI](https://ui.shadcn.com/) v2.3.0 para componentes base. Todos los componentes están en `src/components/ui/`:

- `Button` - Botones con variantes
- `Card` - Tarjetas de contenido
- `Input` - Campos de texto
- `Select` - Selectores dropdown
- `Dialog` - Modales
- `Tabs` - Pestañas
- `Badge` - Etiquetas
- `Switch` - Interruptores
- Y más...

### Layouts

- `AuthenticatedLayout` - Layout para usuarios autenticados
- `PublicLayout` - Layout para páginas públicas
- `Sidebar` - Barra lateral de navegación

## Estructura de Archivos

```
src/
├── components/
│   └── ui/                    # Componentes ShadCN
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       └── ...
├── layouts/
│   ├── AuthenticatedLayout.tsx
│   ├── PublicLayout.tsx
│   └── Sidebar.tsx
└── lib/
    └── utils.ts               # Utilidades (cn, etc.)
```

## Uso de Componentes

### Button

```typescript
import { Button } from '../../components/ui/button';

<Button variant="default">Click me</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Delete</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button disabled>Disabled</Button>
```

### Card

```typescript
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Título</CardTitle>
  </CardHeader>
  <CardContent>
    Contenido aquí
  </CardContent>
</Card>
```

### Input

```typescript
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

<div>
  <Label htmlFor="email">Email</Label>
  <Input id="email" type="email" placeholder="email@ejemplo.com" />
</div>
```

### Dialog

```typescript
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';

<Dialog>
  <DialogTrigger>Abrir</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Título</DialogTitle>
    </DialogHeader>
    Contenido del modal
  </DialogContent>
</Dialog>
```

### Tabs

```typescript
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';

<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList>
    <TabsTrigger value="tab1">Tab 1</TabsTrigger>
    <TabsTrigger value="tab2">Tab 2</TabsTrigger>
  </TabsList>
  <TabsContent value="tab1">Contenido 1</TabsContent>
  <TabsContent value="tab2">Contenido 2</TabsContent>
</Tabs>
```

## Layouts

### AuthenticatedLayout

Layout para páginas que requieren autenticación:

```typescript
import { AuthenticatedLayout } from '../../layouts';

<AuthenticatedLayout>
  <YourPageContent />
</AuthenticatedLayout>
```

Incluye:
- NavBar fija superior
- Sidebar fija lateral
- Área de contenido scrollable
- Dark mode support

### PublicLayout

Layout para páginas públicas:

```typescript
import { PublicLayout } from '../../layouts';

<PublicLayout>
  <YourPublicPage />
</PublicLayout>
```

Incluye:
- NavBar pública
- Sin sidebar
- Contenido sin restricciones de scroll

### Sidebar

Barra lateral de navegación:

```typescript
// En AuthenticatedLayout
<Sidebar />
```

Items de navegación:
- Dashboard
- Mis Eventos
- Mis Entradas
- Check-in

## Cómo Agregar un Nuevo Componente ShadCN

### 1. Instalar Componente

```bash
cd app
npx shadcn@2.3.0 add [component-name]
```

### 2. Ajustar Imports

En el archivo generado, cambiar:

```typescript
// Antes
import { cn } from "s/lib/utils"

// Después
import { cn } from "../../lib/utils"
```

### 3. Usar el Componente

```typescript
import { NewComponent } from '../../components/ui/new-component';

<NewComponent />
```

## Estilos y Temas

### Tailwind CSS

Eventia usa Tailwind CSS para estilos. Configuración en `tailwind.config.js`.

### Colores

Paleta de colores personalizada:

- `primary` - Verde oscuro (#056047)
- `secondary` - Grises
- `accent` - Acentos
- `destructive` - Rojo para acciones destructivas
- `muted` - Texto secundario

### Dark Mode

Soporte completo para dark mode usando `useColorMode`:

```typescript
import { useColorMode } from '../../client/hooks/useColorMode';

const { colorMode, setColorMode } = useColorMode();
```

## Convenciones

### Nombres de Componentes

- Componentes UI: PascalCase (`Button`, `Card`)
- Componentes de página: PascalCase con `Page` (`EventDashboardPage`)
- Componentes de feature: PascalCase (`EventCard`, `TicketSelector`)

### Estructura de Archivos

```
src/events/components/
├── EventCard/
│   └── EventCard.tsx
├── TicketSelector/
│   └── TicketSelector.tsx
└── EventDashboard/
    ├── AnalyticsTab.tsx
    └── SettingsTab.tsx
```

### Imports

- Wasp: `import { ... } from 'wasp/client/operations'`
- Componentes UI: `import { Button } from '../../components/ui/button'`
- Relativos: `import { utils } from '../utils'`

## Ejemplos de Uso

### Formulario Completo

```typescript
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';

<Card>
  <CardHeader>
    <CardTitle>Crear Evento</CardTitle>
  </CardHeader>
  <CardContent>
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Nombre</Label>
        <Input id="name" value={name} onChange={...} />
      </div>
      <Button type="submit">Crear</Button>
    </form>
  </CardContent>
</Card>
```

### Modal con Formulario

```typescript
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';

<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <Button>Abrir Modal</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Editar</DialogTitle>
    </DialogHeader>
    <form>...</form>
  </DialogContent>
</Dialog>
```

## Responsive Design

Todos los componentes son responsive por defecto. Usar clases de Tailwind:

```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Contenido */}
</div>
```

## Accesibilidad

ShadCN UI incluye accesibilidad por defecto:
- ARIA labels
- Keyboard navigation
- Focus management
- Screen reader support

## Mejores Prácticas

1. **Reutilizar componentes** - Usar componentes existentes antes de crear nuevos
2. **Consistencia** - Seguir los patrones establecidos
3. **Responsive** - Probar en diferentes tamaños de pantalla
4. **Accesibilidad** - Mantener labels y ARIA apropiados
5. **Performance** - Usar `React.memo` para componentes pesados

