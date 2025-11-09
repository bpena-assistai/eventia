# Dockerfile para Eventia en Coolify
FROM node:18-alpine AS base

# Instalar dependencias del sistema necesarias para Wasp
RUN apk add --no-cache \
    git \
    python3 \
    make \
    g++ \
    postgresql-client

# Instalar Wasp CLI globalmente
RUN npm install -g wasp@latest

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos del proyecto
COPY . .

# Build de la aplicación Wasp
# Esto generará el código optimizado para producción
RUN wasp build

# Exponer el puerto por defecto de Wasp
EXPOSE 3001

# Health check básico
# Verifica que la aplicación responda en el puerto 3001
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/', (r) => {process.exit(r.statusCode === 200 || r.statusCode === 404 ? 0 : 1)})" || exit 1

# Comando de inicio
# Wasp maneja automáticamente el servidor Node.js y React
# En producción, Wasp ejecuta el servidor desde .wasp/out/
CMD ["wasp", "start"]

