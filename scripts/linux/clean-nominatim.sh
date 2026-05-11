#!/bin/bash

echo "========================================"
echo "  KERNO NOMINATIM - LIMPIAR Y REINSTALAR"
echo "========================================"
echo

echo "Este script va a:"
echo "1. Detener todos los contenedores de Nominatim"
echo "2. Eliminar contenedores e imágenes"
echo "3. Limpiar volúmenes de datos"
echo "4. Descargar imagen fresca de Nominatim"
echo
echo "⚠️  ADVERTENCIA: Esto eliminará todos los datos importados"
echo "y tendrá que volver a descargar e importar Bolivia."
echo

read -p "¿Estás seguro? (s/N): " confirm
if [[ ! "$confirm" =~ ^[Ss]$ ]]; then
    echo "Operación cancelada."
    exit 0
fi

echo
echo "[1/5] Deteniendo servicios..."
docker-compose down

echo
echo "[2/5] Eliminando contenedores..."
docker rm -f kerno-nominatim 2>/dev/null || true
docker rm -f kerno-nominatim-db 2>/dev/null || true

echo
echo "[3/5] Eliminando volúmenes..."
docker volume rm kerno-nominatim_nominatim-data 2>/dev/null || true
docker volume rm kerno-nominatim_nominatim-db-data 2>/dev/null || true

echo
echo "[4/5] Eliminando imágenes antiguas..."
docker rmi mediagis/nominatim:4.4 2>/dev/null || true
docker rmi postgis/postgis:15-3.3 2>/dev/null || true

echo
echo "[5/5] Descargando imágenes frescas..."
docker pull mediagis/nominatim:4.4
docker pull postgis/postgis:15-3.3

if [ $? -ne 0 ]; then
    echo "❌ ERROR: No se pudieron descargar las imágenes"
    echo "Verifica tu conexión a internet y Docker"
    exit 1
fi

echo
echo "========================================"
echo "  ✅ LIMPIEZA COMPLETADA"
echo "========================================"
echo
echo "Ahora puedes ejecutar: npm run install-nominatim"
echo
echo "Presiona Enter para continuar..."
read