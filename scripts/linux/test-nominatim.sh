#!/bin/bash

echo "========================================"
echo "  KERNO NOMINATIM - PRUEBA DEL SERVICIO"
echo "========================================"
echo

echo "[1/3] Verificando que el servicio esté corriendo..."
if ! docker-compose ps | grep -q "Up"; then
    echo "❌ ERROR: Los contenedores no están corriendo"
    echo
    echo "SOLUCIÓN: Ejecuta primero: npm start"
    echo
    exit 1
fi
echo "✅ Contenedores corriendo"

echo
echo "[2/3] Verificando que Nominatim esté listo..."
echo "Probando conexión al puerto 5002..."

if ! curl -s --connect-timeout 5 "http://localhost:5002/status" &> /dev/null; then
    echo "❌ El servicio no responde en el puerto 5002"
    echo
    echo "POSIBLES CAUSAS:"
    echo "1. Nominatim aún está importando datos (primera vez toma tiempo)"
    echo "2. El servicio no ha terminado de iniciar"
    echo
    echo "SOLUCIÓN: Ver el progreso con: npm run logs"
    echo "Espera a que termine la importación y vuelve a probar"
    echo
    exit 1
fi

echo "✅ Servicio responde en puerto 5002"
echo

echo "[3/3] Probando consultas de geocodificación..."
echo

echo "1. Buscando \"La Paz\":"
curl -s --connect-timeout 10 "http://localhost:5002/search?q=La+Paz&format=json&limit=1"
echo
echo

echo "2. Buscando \"Cochabamba\":"
curl -s --connect-timeout 10 "http://localhost:5002/search?q=Cochabamba&format=json&limit=1"
echo
echo

echo "3. Geocodificación inversa (centro de La Paz):"
curl -s --connect-timeout 10 "http://localhost:5002/reverse?lat=-16.495&lon=-68.134&format=json"
echo
echo

echo "========================================"
echo "  PRUEBA COMPLETADA"
echo "========================================"
echo
echo "Si ves datos JSON arriba, el servicio funciona correctamente."
echo "Si ves arrays vacíos [], Nominatim aún está importando datos."
echo "Si ves errores, verifica el estado con: npm run logs"
echo
echo "Para monitorear la importación en tiempo real: npm run logs"
echo
echo "Presiona Enter para continuar..."
read