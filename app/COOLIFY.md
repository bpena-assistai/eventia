# Configuración Específica para Coolify

Esta guía contiene instrucciones específicas para configurar Eventia en Coolify.

## Configuración de Build en Coolify

### Opción 1: Usando Dockerfile (Recomendado)

Crea un archivo `Dockerfile` en la raíz del directorio `app/`:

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

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})" || exit 1

# Comando de inicio
CMD ["wasp", "start"]
```

**Configuración en Coolify**:
- **Build Type**: Dockerfile
- **Dockerfile Path**: `app/Dockerfile` (o `Dockerfile` si está en la raíz)
- **Port**: `3001`
- **Build Command**: (dejar vacío, se usa el Dockerfile)
- **Start Command**: (dejar vacío, se usa el Dockerfile)

### Opción 2: Usando Buildpack Node.js

**Configuración en Coolify**:
- **Build Type**: Buildpack
- **Buildpack**: Node.js
- **Build Command**: 
  ```bash
  npm install -g wasp@latest && cd app && wasp build
  ```
- **Start Command**: 
  ```bash
  cd app && wasp start
  ```
- **Port**: `3001`

## Configuración de Recursos

### Mínimo Recomendado
- **CPU**: 1 core
- **RAM**: 1GB
- **Storage**: 5GB

### Recomendado para Producción
- **CPU**: 2 cores
- **RAM**: 2GB
- **Storage**: 10GB

## Configuración de Health Check

Coolify puede configurar health checks automáticamente. Si necesitas configurarlo manualmente:

**Health Check Path**: `/health` o `/` (Wasp no tiene endpoint de health por defecto, pero puedes verificar que responde)

**Health Check Interval**: 30 segundos
**Health Check Timeout**: 10 segundos
**Health Check Retries**: 3

## Configuración de Post-Deploy Script

Opcionalmente, puedes agregar un script de post-deploy para ejecutar migraciones automáticamente:

**Post-Deploy Command**:
```bash
cd app && wasp db migrate-deploy || true
```

**Nota**: El `|| true` evita que el despliegue falle si las migraciones ya están aplicadas.

## Configuración de Variables de Entorno

Todas las variables de entorno deben configurarse en la sección "Environment Variables" de Coolify. Ver `DEPLOYMENT.md` para la lista completa.

### Variables Críticas (Deben estar configuradas)

1. `DATABASE_URL` - URL de PostgreSQL
2. `STRIPE_API_KEY` - Clave secreta de Stripe
3. `STRIPE_PUBLISHABLE_KEY` - Clave pública de Stripe
4. `STRIPE_WEBHOOK_SECRET` - Secreto del webhook (después de configurar el webhook)
5. `SMTP_HOST` - Servidor SMTP
6. `SMTP_PORT` - Puerto SMTP
7. `SMTP_USERNAME` - Usuario SMTP
8. `SMTP_PASSWORD` - Contraseña SMTP
9. `SMTP_SECURE` - Seguridad SMTP (true/false)

### Variables Opcionales

- `PLAUSIBLE_API_KEY`
- `PLAUSIBLE_SITE_ID`
- `PLAUSIBLE_BASE_URL`

## Configuración de Dominio

1. En Coolify, ve a tu aplicación
2. Navega a "Domains"
3. Agrega: `eventia.assistai.work`
4. Coolify configurará automáticamente SSL con Let's Encrypt

### Configuración DNS

Crea un registro en tu DNS para `eventia.assistai.work`:

**Opción A: Registro A** (si tienes IP estática)
```
Tipo: A
Nombre: eventia
Valor: [IP de tu servidor Coolify]
TTL: 3600
```

**Opción B: Registro CNAME** (si usas un dominio de Coolify)
```
Tipo: CNAME
Nombre: eventia
Valor: [dominio proporcionado por Coolify]
TTL: 3600
```

## Configuración de Volúmenes

Wasp no requiere volúmenes persistentes para la aplicación en sí, pero puedes configurar volúmenes para:

- Logs (opcional)
- Cache de build (opcional, para acelerar builds futuros)

## Configuración de Red

- **Network Mode**: Bridge (por defecto)
- **Port Mapping**: 3001:3001 (o el puerto que configures)

## Configuración de Auto-Deploy

Coolify puede configurar auto-deploy desde Git:

1. Conecta tu repositorio Git en Coolify
2. Selecciona la rama (generalmente `main` o `master`)
3. Coolify reconstruirá automáticamente cuando hagas push

## Troubleshooting Específico de Coolify

### El build falla

- Verifica que Node.js 18+ esté disponible
- Verifica que Wasp CLI se instale correctamente
- Revisa los logs de build en Coolify

### La aplicación no responde

- Verifica que el puerto 3001 esté configurado correctamente
- Verifica que el health check esté funcionando
- Revisa los logs de la aplicación

### Las variables de entorno no se aplican

- Asegúrate de que las variables estén en la sección correcta
- Reinicia la aplicación después de agregar variables
- Verifica que no haya espacios extra en los valores

### El dominio no funciona

- Verifica que el DNS esté configurado correctamente
- Espera a que el DNS se propague (puede tardar hasta 48 horas)
- Verifica que SSL se haya generado correctamente en Coolify

## Comandos Útiles en Coolify

### Ver Logs
- Ve a la aplicación en Coolify
- Haz clic en "Logs"
- Filtra por nivel (INFO, ERROR, etc.)

### Reiniciar Aplicación
- Ve a la aplicación
- Haz clic en "Restart"

### Redeploy
- Ve a la aplicación
- Haz clic en "Redeploy"
- Esto reconstruirá la aplicación desde el código actual

### Ejecutar Comando en el Contenedor
- Ve a la aplicación
- Haz clic en "Terminal" o "Execute Command"
- Ejecuta comandos como `wasp db migrate-deploy`

## Checklist de Despliegue en Coolify

- [ ] Aplicación creada en Coolify
- [ ] Repositorio Git conectado (o código subido)
- [ ] Dockerfile o Buildpack configurado
- [ ] Puerto 3001 configurado
- [ ] Todas las variables de entorno agregadas
- [ ] Dominio `eventia.assistai.work` configurado
- [ ] DNS configurado y propagado
- [ ] SSL generado automáticamente
- [ ] Build exitoso
- [ ] Aplicación iniciada correctamente
- [ ] Migraciones ejecutadas
- [ ] Webhook de Stripe configurado
- [ ] Pruebas de funcionalidad completadas

