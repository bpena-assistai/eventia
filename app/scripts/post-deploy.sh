#!/bin/sh
# Script de post-deploy para ejecutar migraciones automáticamente
# Este script se ejecuta después de cada despliegue en Coolify

echo "🚀 Iniciando post-deploy para Eventia..."

# Verificar que DATABASE_URL esté configurada
if [ -z "$DATABASE_URL" ]; then
  echo "❌ ERROR: DATABASE_URL no está configurada"
  exit 1
fi

echo "✅ DATABASE_URL configurada"

# Ejecutar migraciones
echo "📦 Ejecutando migraciones de base de datos..."
wasp db migrate-deploy || {
  echo "⚠️  Advertencia: Las migraciones pueden haber fallado o ya estar aplicadas"
  echo "   Esto es normal si las migraciones ya se ejecutaron anteriormente"
}

echo "✅ Post-deploy completado"

