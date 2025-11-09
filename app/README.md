# Eventia - Aplicación Principal

**Eventia** es una plataforma completa para la gestión de eventos que permite a los organizadores crear, publicar y gestionar eventos de manera profesional.

## ¿Qué es Eventia?

Eventia es una solución todo-en-uno para la gestión de eventos que incluye:

- ✅ **Creación y gestión de eventos** - Crea eventos con información detallada, ubicación, fechas y tipos de entrada
- ✅ **Venta de entradas** - Sistema completo de venta de entradas con múltiples tipos y precios
- ✅ **Procesamiento de pagos** - Integración con Stripe para pagos seguros
- ✅ **Check-in de asistentes** - Sistema de escaneo QR para verificación de entradas
- ✅ **Gestión de asistentes** - Visualización y exportación de listas de asistentes
- ✅ **Colaboradores** - Invita a otros usuarios para ayudar a gestionar tus eventos
- ✅ **Analytics** - Estadísticas de ventas, ingresos y asistencia
- ✅ **Reenvío de entradas** - Sistema para reenviar entradas por correo electrónico

## Documentación Técnica

La documentación completa está disponible en [docs/README.md](./docs/README.md). Está organizada por secciones funcionales:

### 📚 [Gestión de Eventos](./docs/eventos.md)
Creación, edición, publicación y gestión completa de eventos. Incluye tipos de entrada, ubicaciones, fechas y estados.

### 🎫 [Sistema de Tickets](./docs/tickets.md)
Generación, venta, descarga y gestión de tickets. Incluye códigos QR, PDFs y reenvío por email.

### 💳 [Pagos y Órdenes](./docs/pagos.md)
Procesamiento de pagos con Stripe, gestión de órdenes, reembolsos y órdenes gratuitas.

### ✅ [Check-in y Verificación](./docs/checkin.md)
Sistema de escaneo QR, verificación de tickets, registro en entrada y estadísticas de asistencia.

### 👥 [Colaboradores](./docs/colaboradores.md)
Sistema de invitación y gestión de colaboradores para eventos. Permisos y acceso al dashboard.

### 📊 [Analytics y Estadísticas](./docs/analytics.md)
Métricas de ventas, ingresos por tipo de entrada, ventas por fecha y estadísticas de asistencia.

### 🔐 [Autenticación](./docs/autenticacion.md)
Sistema de autenticación, registro, verificación de email y gestión de usuarios.

### 🎨 [UI y Componentes](./docs/ui-componentes.md)
Componentes reutilizables, layouts, y guía de uso de ShadCN UI.

## Estructura del Proyecto

```
app/
├── src/
│   ├── events/          # Módulo principal de eventos
│   ├── auth/            # Autenticación y usuarios
│   ├── payment/         # Integración de pagos
│   ├── components/     # Componentes UI compartidos
│   └── layouts/         # Layouts de la aplicación
├── schema.prisma        # Modelos de base de datos
├── main.wasp           # Configuración de Wasp
└── docs/               # Documentación técnica
```

## Desarrollo

### Configuración Inicial

1. **Variables de Entorno**
   - Copia `.env.example` a `.env.client` y `.env.server`
   - Configura `DATABASE_URL` para PostgreSQL
   - Configura `STRIPE_SECRET_KEY` y `STRIPE_PUBLISHABLE_KEY` para pagos
   - **Opcional**: Configura `PLAUSIBLE_API_KEY`, `PLAUSIBLE_SITE_ID` y `PLAUSIBLE_BASE_URL` para analytics (ver sección de Analytics Opcional abajo)

2. **Base de Datos**
   ```bash
   wasp start db          # Inicia PostgreSQL
   wasp db migrate-dev    # Ejecuta migraciones
   ```

3. **Iniciar Desarrollo**
   ```bash
   wasp start             # Inicia servidor de desarrollo
   ```

### Comandos Útiles

- `wasp start` - Inicia el servidor de desarrollo
- `wasp db migrate-dev` - Crea y aplica migraciones de base de datos
- `wasp db studio` - Abre Prisma Studio para ver/editar datos
- `wasp build` - Construye la aplicación para producción

## Tecnologías

- **Framework**: [Wasp](https://wasp.sh) - Full-stack framework
- **Frontend**: React 18, TypeScript, Tailwind CSS
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/) v2.3.0
- **Backend**: Node.js, Prisma ORM
- **Base de Datos**: PostgreSQL
- **Pagos**: Stripe
- **Autenticación**: Wasp Auth (Email/Password)

## Configuración Opcional

### Analytics con Plausible

Eventia incluye soporte opcional para [Plausible Analytics](https://plausible.io), un servicio de analytics que respeta la privacidad. Si no lo configuras, la aplicación funcionará normalmente sin errores (simplemente mostrará 0 visitas en las estadísticas).

**Para habilitar Plausible Analytics:**

1. Crea una cuenta en [Plausible.io](https://plausible.io)
2. Obtén tu API Key y Site ID desde el dashboard
3. Agrega las siguientes variables en `.env.server`:

```bash
PLAUSIBLE_API_KEY=tu_api_key_aqui
PLAUSIBLE_SITE_ID=tu_site_id_aqui
PLAUSIBLE_BASE_URL=https://plausible.io
```

**Nota:** Si no configuras estas variables, el sistema funcionará normalmente sin errores. Las estadísticas de visitas simplemente mostrarán 0.

## Despliegue

Para desplegar Eventia en producción, consulta la [guía completa de despliegue](./DEPLOYMENT.md).

### Guías de Despliegue

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Guía completa paso a paso para desplegar en Coolify
- **[COOLIFY.md](./COOLIFY.md)** - Configuración específica para Coolify
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Checklist interactivo de despliegue

### Requisitos para Producción

- PostgreSQL (base de datos)
- Stripe (pagos)
- SMTP (envío de emails)
- Dominio con SSL (recomendado)

## Contribuir

Para contribuir al proyecto, consulta la documentación específica de cada módulo en `docs/`.

## Licencia

[Especificar licencia]
