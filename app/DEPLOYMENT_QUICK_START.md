# Guía Rápida de Despliegue - Eventia en Coolify

Esta es una guía rápida para desplegar Eventia en Coolify. Para detalles completos, consulta [DEPLOYMENT.md](./DEPLOYMENT.md).

## Pasos Rápidos

### 1. En Coolify Dashboard

1. **Crear Nueva Aplicación**
   - Click en "New Resource" > "Application"
   - Conecta tu repositorio Git o sube el código
   - Tipo: **Dockerfile**

2. **Configurar Build**
   - **Dockerfile Path**: `app/Dockerfile` (o `Dockerfile` si está en la raíz)
   - **Port**: `3001`
   - **Build Command**: (dejar vacío, usa Dockerfile)
   - **Start Command**: (dejar vacío, usa Dockerfile)

3. **Agregar Variables de Entorno**

   Copia y pega estas variables en Coolify (reemplaza con tus valores reales):

   ```bash
   # Base de Datos
   DATABASE_URL=postgresql://usuario:contraseña@host:puerto/nombre_base_datos?schema=public
   
   # Stripe
   STRIPE_API_KEY=sk_live_REEMPLAZAR_CON_TU_CLAVE_SECRETA_DE_STRIPE
   STRIPE_PUBLISHABLE_KEY=pk_live_REEMPLAZAR_CON_TU_CLAVE_PUBLICA_DE_STRIPE
   STRIPE_WEBHOOK_SECRET=whsec_REEMPLAZAR_CON_TU_SECRETO_DE_WEBHOOK
   
   # SMTP
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USERNAME=tu_email@gmail.com
   SMTP_PASSWORD=tu_contraseña_o_app_password
   SMTP_SECURE=false
   
   # Entorno
   NODE_ENV=production
   WASP_ENV=production
   
   # Plausible (Opcional)
   PLAUSIBLE_API_KEY=tu_api_key
   PLAUSIBLE_SITE_ID=eventia.assistai.work
   PLAUSIBLE_BASE_URL=https://plausible.io
   ```

4. **Configurar Dominio**
   - Agrega: `eventia.assistai.work`
   - Coolify configurará SSL automáticamente

5. **Configurar DNS**
   - Crea registro A o CNAME: `eventia` → IP de tu servidor Coolify

6. **Desplegar**
   - Click en "Deploy" o "Save"
   - Espera a que el build complete

### 2. Después del Primer Despliegue

1. **Ejecutar Migraciones**
   - En Coolify, ve a "Terminal" o "Execute Command"
   - Ejecuta: `wasp db migrate-deploy`

2. **Configurar Webhook de Stripe**
   - Ve a [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
   - Crea webhook: `https://eventia.assistai.work/api/stripe-webhook`
   - Eventos: `checkout.session.completed`, `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copia el "Signing secret"
   - Agrega como `STRIPE_WEBHOOK_SECRET` en Coolify
   - Reinicia la aplicación

### 3. Verificar

1. Visita `https://eventia.assistai.work`
2. Crea una cuenta de prueba
3. Verifica que recibes el email de verificación
4. Crea un evento de prueba
5. Prueba comprar una entrada

## Troubleshooting Rápido

**La app no inicia:**
- Revisa logs en Coolify
- Verifica que todas las variables de entorno estén configuradas
- Verifica `DATABASE_URL`

**Emails no se envían:**
- Verifica variables `SMTP_*`
- Para Gmail, usa "App Password"

**Pagos no funcionan:**
- Verifica claves de Stripe (producción, no prueba)
- Verifica que el webhook esté configurado
- Verifica `STRIPE_WEBHOOK_SECRET`

## Documentación Completa

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Guía completa detallada
- [COOLIFY.md](./COOLIFY.md) - Configuración específica de Coolify
- [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) - Checklist interactivo

