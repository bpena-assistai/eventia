# Guía de Despliegue de Eventia en Coolify

Esta guía te ayudará a desplegar Eventia en Coolify paso a paso.

## Requisitos Previos

- Coolify instalado y funcionando
- PostgreSQL configurado con URL de conexión disponible
- Dominio `assistai.work` configurado para crear subdominio `eventia.assistai.work`
- Cuentas configuradas en:
  - Stripe (para pagos)
  - Servidor SMTP (para emails)
  - Plausible Analytics (opcional)

## Paso 1: Configurar Aplicación en Coolify

### 1.1 Crear Nueva Aplicación

1. En el dashboard de Coolify, haz clic en "New Resource"
2. Selecciona "Application"
3. Elige "Docker Compose" o "Dockerfile" según tu preferencia
4. Conecta tu repositorio Git (o sube el código manualmente)

### 1.2 Configuración de Build

**Tipo de Build**: Dockerfile o Buildpack Node.js

**Dockerfile** (si usas Dockerfile):
```dockerfile
FROM node:18-alpine AS base

# Instalar Wasp CLI
RUN npm install -g wasp@latest

WORKDIR /app

# Copiar archivos del proyecto
COPY . .

# Build de la aplicación
RUN wasp build

# Exponer puerto
EXPOSE 3001

# Comando de inicio
CMD ["wasp", "start"]
```

**Build Command** (si usas buildpack):
```bash
npm install -g wasp@latest && wasp build
```

**Start Command**:
```bash
wasp start
```

**Puerto**: `3001` (puerto por defecto de Wasp)

### 1.3 Configuración de Recursos

- **CPU**: Mínimo 1 core (recomendado 2 cores)
- **RAM**: Mínimo 1GB (recomendado 2GB)
- **Storage**: Mínimo 5GB

## Paso 2: Configurar Variables de Entorno

Agrega las siguientes variables de entorno en la sección "Environment Variables" de Coolify:

### Variables de Base de Datos (Requeridas)

```bash
DATABASE_URL=postgresql://usuario:contraseña@host:puerto/nombre_base_datos?schema=public
```

**Nota**: Reemplaza con tu URL real de PostgreSQL.

### Variables de Stripe (Requeridas)

```bash
STRIPE_API_KEY=sk_live_...  # Clave secreta de Stripe (modo producción)
STRIPE_PUBLISHABLE_KEY=pk_live_...  # Clave pública de Stripe (modo producción)
STRIPE_WEBHOOK_SECRET=whsec_...  # Se obtiene después de configurar el webhook
```

**Cómo obtener las claves de Stripe**:
1. Ve a [Stripe Dashboard](https://dashboard.stripe.com/)
2. Navega a "Developers" > "API keys"
3. Copia las claves de producción (o de prueba para testing)

### Variables de SMTP (Requeridas)

```bash
SMTP_HOST=smtp.gmail.com  # O tu servidor SMTP
SMTP_PORT=587  # 587 para TLS, 465 para SSL
SMTP_USERNAME=bpena@assistai.lat  # Tu email SMTP
SMTP_PASSWORD=tu_contraseña_o_app_password  # Contraseña o app password
SMTP_SECURE=false  # "true" para SSL (puerto 465), "false" para STARTTLS (puerto 587)
```

**Nota para Gmail**:
- Si usas Gmail, necesitas crear una "App Password" en lugar de tu contraseña normal
- Ve a tu cuenta de Google > Seguridad > Verificación en 2 pasos > Contraseñas de aplicaciones

### Variables de Plausible Analytics (Opcionales)

```bash
PLAUSIBLE_API_KEY=tu_api_key
PLAUSIBLE_SITE_ID=eventia.assistai.work
PLAUSIBLE_BASE_URL=https://plausible.io
```

**Nota**: Si no configuras estas variables, la aplicación funcionará normalmente, solo mostrará 0 visitas en las estadísticas.

### Variables Adicionales

```bash
NODE_ENV=production
WASP_ENV=production
```

## Paso 3: Configurar Dominio

1. En la configuración de la aplicación en Coolify, ve a "Domains"
2. Agrega el dominio: `eventia.assistai.work`
3. Coolify configurará automáticamente SSL/TLS con Let's Encrypt
4. Asegúrate de que el DNS apunte correctamente:
   - Crea un registro A o CNAME apuntando a la IP de tu servidor Coolify
   - Ejemplo: `eventia.assistai.work` → IP del servidor

## Paso 4: Configurar Webhook de Stripe

### 4.1 Crear Webhook en Stripe

1. Ve a [Stripe Dashboard](https://dashboard.stripe.com/)
2. Navega a "Developers" > "Webhooks"
3. Haz clic en "Add endpoint"
4. Configura:
   - **Endpoint URL**: `https://eventia.assistai.work/api/stripe-webhook`
   - **Description**: "Eventia Webhook"
   - **Events to send**: Selecciona los siguientes eventos:
     - `checkout.session.completed`
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
5. Haz clic en "Add endpoint"

### 4.2 Obtener Signing Secret

1. Después de crear el webhook, haz clic en él
2. En la sección "Signing secret", haz clic en "Reveal"
3. Copia el secreto (comienza con `whsec_`)
4. Agrégalo como variable de entorno `STRIPE_WEBHOOK_SECRET` en Coolify

## Paso 5: Ejecutar Migraciones de Base de Datos

### Opción A: Ejecutar Manualmente (Recomendado para primera vez)

1. Conecta a tu servidor donde está Coolify
2. Ejecuta el siguiente comando (ajusta según tu configuración):

```bash
# Si tienes acceso SSH al contenedor
docker exec -it <nombre_contenedor> wasp db migrate-deploy

# O si tienes acceso directo a la base de datos
wasp db migrate-deploy
```

### Opción B: Script de Post-Deploy en Coolify

Puedes agregar un script de post-deploy en Coolify que ejecute las migraciones automáticamente:

```bash
wasp db migrate-deploy || true
```

**Nota**: El `|| true` evita que el despliegue falle si las migraciones ya están aplicadas.

## Paso 6: Verificar Configuración

### 6.1 Verificar que la Aplicación Inicia

1. Revisa los logs en Coolify
2. Busca mensajes de error
3. Verifica que el puerto 3001 esté escuchando

### 6.2 Verificar Variables de Entorno

Asegúrate de que todas las variables estén configuradas correctamente:
- `DATABASE_URL` está configurada
- `STRIPE_API_KEY` y `STRIPE_PUBLISHABLE_KEY` están configuradas
- `SMTP_*` están configuradas
- `STRIPE_WEBHOOK_SECRET` está configurada (después de crear el webhook)

### 6.3 Verificar Dominio y SSL

1. Visita `https://eventia.assistai.work`
2. Verifica que el certificado SSL esté activo
3. Verifica que la aplicación carga correctamente

## Paso 7: Pruebas Post-Despliegue

### 7.1 Prueba de Registro y Autenticación

1. Visita `https://eventia.assistai.work/signup`
2. Crea una cuenta de prueba
3. Verifica que recibes el email de verificación
4. Haz clic en el enlace de verificación
5. Inicia sesión

### 7.2 Prueba de Creación de Evento

1. Inicia sesión
2. Crea un nuevo evento
3. Verifica que se guarda correctamente

### 7.3 Prueba de Compra con Stripe

1. Crea un evento con entradas de pago
2. Visita la página pública del evento
3. Intenta comprar una entrada
4. Verifica que el pago se procesa en Stripe
5. Verifica que el webhook se recibe correctamente
6. Verifica que se genera el ticket

### 7.4 Prueba de Envío de Emails

1. Verifica que los emails de verificación se envían
2. Verifica que los emails de tickets se envían después de la compra
3. Prueba la función de "Reenviar tickets"

## Troubleshooting

### La aplicación no inicia

- Verifica los logs en Coolify
- Verifica que todas las variables de entorno estén configuradas
- Verifica que `DATABASE_URL` sea correcta y accesible
- Verifica que el puerto 3001 no esté en uso

### Error de conexión a la base de datos

- Verifica que `DATABASE_URL` sea correcta
- Verifica que el servidor PostgreSQL sea accesible desde Coolify
- Verifica que las credenciales sean correctas

### Los emails no se envían

- Verifica las variables `SMTP_*`
- Verifica que `SMTP_USERNAME` y `SMTP_PASSWORD` sean correctas
- Para Gmail, asegúrate de usar una "App Password"
- Verifica que `SMTP_SECURE` coincida con el puerto (true para 465, false para 587)

### Los pagos de Stripe no funcionan

- Verifica que `STRIPE_API_KEY` y `STRIPE_PUBLISHABLE_KEY` sean correctas
- Verifica que estés usando claves de producción (no de prueba)
- Verifica que el webhook esté configurado correctamente
- Verifica que `STRIPE_WEBHOOK_SECRET` sea correcta
- Revisa los logs del webhook en Stripe Dashboard

### El webhook de Stripe no se recibe

- Verifica que la URL del webhook sea `https://eventia.assistai.work/api/stripe-webhook`
- Verifica que el dominio tenga SSL activo
- Verifica que la aplicación esté corriendo y accesible
- Revisa los logs de la aplicación para ver si hay errores

### Las migraciones fallan

- Verifica que `DATABASE_URL` sea correcta
- Verifica que tengas permisos para crear tablas
- Ejecuta las migraciones manualmente si es necesario
- Revisa los logs de error para más detalles

## Comandos Útiles

### Ver logs de la aplicación

En Coolify, ve a la aplicación y haz clic en "Logs"

### Ejecutar migraciones manualmente

```bash
wasp db migrate-deploy
```

### Ver estado de la base de datos

```bash
wasp db studio
```

### Reiniciar la aplicación

En Coolify, haz clic en "Restart" en la aplicación

## Mantenimiento

### Actualizar la Aplicación

1. Haz push de los cambios al repositorio
2. Coolify detectará los cambios y reconstruirá automáticamente
3. O haz clic en "Redeploy" en Coolify

### Backup de Base de Datos

Configura backups regulares de PostgreSQL según las mejores prácticas de tu proveedor.

### Monitoreo

- Revisa los logs regularmente
- Monitorea el uso de recursos (CPU, RAM)
- Configura alertas en Coolify si es posible

## Soporte

Para problemas específicos:
- Revisa los logs de la aplicación en Coolify
- Revisa los logs de Stripe para webhooks
- Verifica las variables de entorno
- Consulta la documentación de [Wasp](https://wasp.sh/docs)

