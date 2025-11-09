# Checklist de Despliegue - Eventia

Este checklist te guiará paso a paso para desplegar Eventia en Coolify.

## Pre-Despliegue

### Información Necesaria

- [ ] URL de PostgreSQL: `postgresql://...`
- [ ] Clave secreta de Stripe: `sk_live_...`
- [ ] Clave pública de Stripe: `pk_live_...`
- [ ] Credenciales SMTP:
  - [ ] Host: `smtp.xxx.com`
  - [ ] Puerto: `587` o `465`
  - [ ] Usuario: `xxx@xxx.com`
  - [ ] Contraseña/App Password
- [ ] (Opcional) Credenciales Plausible:
  - [ ] API Key
  - [ ] Site ID
  - [ ] Base URL

## Configuración en Coolify

### 1. Crear Aplicación

- [ ] Crear nueva aplicación en Coolify
- [ ] Conectar repositorio Git o subir código
- [ ] Configurar tipo: Dockerfile o Buildpack

### 2. Configurar Build

**Si usas Dockerfile:**
- [ ] Dockerfile creado en `app/Dockerfile`
- [ ] Build Type: Dockerfile
- [ ] Puerto: `3001`

**Si usas Buildpack:**
- [ ] Build Command: `npm install -g wasp@latest && cd app && wasp build`
- [ ] Start Command: `cd app && wasp start`
- [ ] Puerto: `3001`

### 3. Variables de Entorno

Agregar en Coolify:

**Base de Datos:**
- [ ] `DATABASE_URL` = `postgresql://...`

**Stripe:**
- [ ] `STRIPE_API_KEY` = `sk_live_...`
- [ ] `STRIPE_PUBLISHABLE_KEY` = `pk_live_...`
- [ ] `STRIPE_WEBHOOK_SECRET` = `whsec_...` (después de configurar webhook)

**SMTP:**
- [ ] `SMTP_HOST` = `smtp.xxx.com`
- [ ] `SMTP_PORT` = `587` o `465`
- [ ] `SMTP_USERNAME` = `xxx@xxx.com`
- [ ] `SMTP_PASSWORD` = `contraseña`
- [ ] `SMTP_SECURE` = `false` (587) o `true` (465)

**Plausible (Opcional):**
- [ ] `PLAUSIBLE_API_KEY` = `...`
- [ ] `PLAUSIBLE_SITE_ID` = `eventia.assistai.work`
- [ ] `PLAUSIBLE_BASE_URL` = `https://plausible.io`

**Entorno:**
- [ ] `NODE_ENV` = `production`
- [ ] `WASP_ENV` = `production`

### 4. Configurar Dominio

- [ ] Agregar dominio: `eventia.assistai.work`
- [ ] Configurar DNS:
  - [ ] Tipo: A o CNAME
  - [ ] Nombre: `eventia`
  - [ ] Valor: IP o dominio de Coolify
- [ ] Esperar propagación DNS (puede tardar hasta 48h)
- [ ] Verificar SSL generado automáticamente

### 5. Configurar Recursos

- [ ] CPU: Mínimo 1 core (recomendado 2)
- [ ] RAM: Mínimo 1GB (recomendado 2GB)
- [ ] Storage: Mínimo 5GB

## Post-Despliegue

### 6. Ejecutar Migraciones

- [ ] Conectar al contenedor o servidor
- [ ] Ejecutar: `wasp db migrate-deploy`
- [ ] Verificar que no hay errores

### 7. Configurar Webhook de Stripe

- [ ] Ir a Stripe Dashboard > Webhooks
- [ ] Crear nuevo endpoint
- [ ] URL: `https://eventia.assistai.work/api/stripe-webhook`
- [ ] Eventos:
  - [ ] `checkout.session.completed`
  - [ ] `payment_intent.succeeded`
  - [ ] `payment_intent.payment_failed`
- [ ] Copiar Signing Secret
- [ ] Agregar como `STRIPE_WEBHOOK_SECRET` en Coolify
- [ ] Reiniciar aplicación

## Verificación

### 8. Verificar Aplicación

- [ ] Visitar `https://eventia.assistai.work`
- [ ] Verificar que carga correctamente
- [ ] Verificar certificado SSL activo
- [ ] Revisar logs en Coolify (sin errores críticos)

### 9. Pruebas Funcionales

**Autenticación:**
- [ ] Crear cuenta de prueba
- [ ] Verificar email de verificación recibido
- [ ] Verificar enlace de verificación funciona
- [ ] Iniciar sesión exitosamente

**Eventos:**
- [ ] Crear un evento de prueba
- [ ] Verificar que se guarda correctamente
- [ ] Verificar página pública del evento

**Pagos:**
- [ ] Crear evento con entrada de pago
- [ ] Intentar comprar entrada
- [ ] Verificar redirección a Stripe
- [ ] Completar pago de prueba
- [ ] Verificar que webhook se recibe
- [ ] Verificar que se genera ticket
- [ ] Verificar email con ticket recibido

**Emails:**
- [ ] Verificar email de verificación
- [ ] Verificar email de ticket después de compra
- [ ] Probar función "Reenviar tickets"

**Check-in:**
- [ ] Probar escaneo de QR
- [ ] Verificar check-in exitoso
- [ ] Verificar estadísticas de check-in

## Mantenimiento

### 10. Configurar Backups

- [ ] Configurar backups de PostgreSQL
- [ ] Configurar frecuencia de backups
- [ ] Probar restauración de backup

### 11. Monitoreo

- [ ] Configurar alertas en Coolify (si está disponible)
- [ ] Revisar logs regularmente
- [ ] Monitorear uso de recursos

## Troubleshooting

Si algo no funciona, revisa:

- [ ] Logs de la aplicación en Coolify
- [ ] Variables de entorno correctas
- [ ] DNS propagado correctamente
- [ ] SSL activo
- [ ] Base de datos accesible
- [ ] Webhook de Stripe configurado
- [ ] SMTP funcionando

## Documentación de Referencia

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Guía completa de despliegue
- [COOLIFY.md](./COOLIFY.md) - Configuración específica de Coolify
- [README.md](./README.md) - Documentación general de la aplicación

