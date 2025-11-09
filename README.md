# Eventia

**Eventia** es una plataforma completa para la gestión de eventos que permite crear, publicar y gestionar eventos, vender entradas, procesar pagos, realizar check-ins y administrar asistentes.

## Estructura del Proyecto

Este proyecto está basado en el template [OpenSaas](https://opensaas.sh) y consta de tres directorios principales:

1. **`app`** - La aplicación web principal, construida con [Wasp](https://wasp.sh)
2. **`e2e-tests`** - Tests end-to-end con [Playwright](https://playwright.dev/)
3. **`blog`** - Blog/documentación, construido con [Astro](https://docs.astro.build) basado en [Starlight](https://starlight.astro.build/)

## Documentación

Para más información sobre la aplicación principal, consulta la [documentación de la app](./app/README.md).

Para detalles sobre cada componente y funcionalidad, revisa la [documentación técnica detallada](./app/docs/).

## Desarrollo

### Requisitos Previos

- Node.js (versión 18 o superior)
- PostgreSQL (para producción) o SQLite (para desarrollo)
- Wasp CLI instalado globalmente

### Inicio Rápido

1. Clonar el repositorio
2. Instalar dependencias:
   ```bash
   cd app
   npm install
   ```
3. Configurar variables de entorno (ver `.env.example`)
4. Iniciar la base de datos:
   ```bash
   wasp start db
   ```
5. Ejecutar migraciones:
   ```bash
   wasp db migrate-dev
   ```
6. Iniciar la aplicación:
   ```bash
   wasp start
   ```

## Tecnologías Principales

- **Frontend**: React, TypeScript, Tailwind CSS, ShadCN UI
- **Backend**: Wasp, Node.js, Prisma
- **Base de Datos**: PostgreSQL
- **Pagos**: Stripe
- **Autenticación**: Wasp Auth (Email/Password)
- **Analytics** (Opcional): Plausible Analytics

## Licencia

[Especificar licencia]
