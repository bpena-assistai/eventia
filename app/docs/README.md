# Documentación Técnica de Eventia

Bienvenido a la documentación técnica completa de Eventia. Esta documentación está organizada por módulos funcionales para facilitar la comprensión y el desarrollo.

## 📚 Índice de Documentación

### Módulos Principales

1. **[Gestión de Eventos](./eventos.md)**
   - Creación, edición y publicación de eventos
   - Gestión de tipos de entrada
   - Dashboard del evento
   - Modelos y operaciones

2. **[Sistema de Tickets](./tickets.md)**
   - Generación de tickets
   - Códigos QR únicos
   - PDFs descargables
   - Reenvío por email

3. **[Pagos y Órdenes](./pagos.md)**
   - Integración con Stripe
   - Procesamiento de pagos
   - Reembolsos
   - Órdenes gratuitas
   - Venta en puerta

4. **[Check-in y Verificación](./checkin.md)**
   - Escaneo QR
   - Búsqueda manual de tickets
   - Verificación de validez
   - Historial y estadísticas

5. **[Colaboradores](./colaboradores.md)**
   - Invitación de colaboradores
   - Gestión de permisos
   - Acceso al dashboard

6. **[Analytics y Estadísticas](./analytics.md)**
   - Métricas de ventas
   - Gráficos de ingresos
   - Estadísticas de asistencia
   - Exportación de datos

7. **[Autenticación](./autenticacion.md)**
   - Registro y login
   - Verificación de email
   - Recuperación de contraseña
   - Integración con Wasp Auth

8. **[UI y Componentes](./ui-componentes.md)**
   - Componentes ShadCN UI
   - Layouts de la aplicación
   - Convenciones de diseño
   - Guía de uso

## Estructura de Cada Documento

Cada documento de documentación incluye:

- **¿Qué hace esta sección?** - Descripción general
- **Funcionalidades principales** - Lista de características
- **Modelos de base de datos** - Esquemas Prisma relevantes
- **Operaciones principales** - Queries y Actions
- **Estructura de archivos** - Organización del código
- **Flujo de uso** - Pasos detallados de uso
- **Ejemplo de código** - Código de ejemplo
- **Cómo modificar** - Guía para hacer cambios
- **Validaciones** - Reglas de negocio

## Guía Rápida

### Para Desarrolladores Nuevos

1. Comienza con [Gestión de Eventos](./eventos.md) para entender el núcleo
2. Revisa [Autenticación](./autenticacion.md) para el sistema de usuarios
3. Explora [UI y Componentes](./ui-componentes.md) para la interfaz

### Para Agregar Funcionalidad

1. Identifica el módulo relevante
2. Revisa la sección "Cómo modificar"
3. Sigue los ejemplos de código
4. Actualiza esta documentación si es necesario

### Para Debugging

1. Revisa "Flujo de uso" del módulo afectado
2. Verifica "Validaciones" para reglas de negocio
3. Consulta "Ejemplo de código" para patrones correctos

## Convenciones

- **Modelos**: Se muestran en formato Prisma
- **Código**: Ejemplos en TypeScript/React
- **Rutas**: Relativas a `app/src/`
- **Imports**: Se muestran completos cuando es relevante

## Contribuir

Al agregar nueva funcionalidad:

1. Actualiza el documento relevante
2. Agrega ejemplos de código
3. Documenta el flujo de uso
4. Incluye validaciones y consideraciones

## Recursos Adicionales

- [Documentación de Wasp](https://wasp.sh/docs)
- [ShadCN UI](https://ui.shadcn.com/)
- [Prisma Docs](https://www.prisma.io/docs)
- [Stripe Docs](https://stripe.com/docs)

