#!/bin/bash

echo "========================================"
echo "  KERNO NOMINATIM - ESTADO DE IMPORTACIÓN"
echo "========================================"
echo

echo "Verificando estado de la importación de datos..."
echo

# Verificar si los contenedores están corriendo
if ! docker-compose ps | grep -q "Up"; then
    echo "❌ Los contenedores no están corriendo"
    echo "Ejecuta: npm start"
    exit 1
fi

echo "✅ Contenedores corriendo"
echo

# Verificar si el servicio responde
if ! curl -s --connect-timeout 5 "http://localhost:5002/status" &> /dev/null; then
    echo "⏳ Nominatim aún está importando datos..."
    echo
    echo "Progreso actual (últimas líneas de log):"
    echo "----------------------------------------"
    docker-compose logs --tail=10 nominatim | grep -E "ETA|FINISHED|Done"
    echo "----------------------------------------"
    echo
    echo "Para ver el progreso completo: npm run logs"
    echo
else
    echo "✅ Nominatim está listo y funcionando!"
    echo
    echo "Probando una consulta rápida..."
    curl -s "http://localhost:5002/search?q=Bolivia&format=json&limit=1"
    echo
    echo
    echo "El servicio está completamente operativo."
fi

echo
echo "Presiona Enter para continuar..."
read