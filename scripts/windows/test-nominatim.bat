@echo off
echo ========================================
echo  KERNO NOMINATIM - PRUEBA DEL SERVICIO
echo ========================================
echo.

echo [1/3] Verificando que el servicio este corriendo...
docker-compose ps | findstr "Up" >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Los contenedores no estan corriendo
    echo.
    echo SOLUCION: Ejecuta primero: npm start
    echo.
    pause
    exit /b 1
)
echo ✅ Contenedores corriendo

echo.
echo [2/3] Verificando que Nominatim este listo...
echo Probando conexion al puerto 5002...

curl -s --connect-timeout 5 "http://localhost:5002/status" >nul 2>&1
if errorlevel 1 (
    echo ❌ El servicio no responde en el puerto 5002
    echo.
    echo POSIBLES CAUSAS:
    echo 1. Nominatim aun esta importando datos (primera vez toma tiempo)
    echo 2. El servicio no ha terminado de iniciar
    echo.
    echo SOLUCION: Ver el progreso con: npm run logs
    echo Espera a que termine la importacion y vuelve a probar
    echo.
    pause
    exit /b 1
)

echo ✅ Servicio responde en puerto 5002
echo.

echo [3/3] Probando consultas de geocodificacion...
echo.

echo 1. Buscando "La Paz":
curl -s --connect-timeout 10 "http://localhost:5002/search?q=La+Paz&format=json&limit=1"
echo.
echo.

echo 2. Buscando "Cochabamba":
curl -s --connect-timeout 10 "http://localhost:5002/search?q=Cochabamba&format=json&limit=1"
echo.
echo.

echo 3. Geocodificacion inversa (centro de La Paz):
curl -s --connect-timeout 10 "http://localhost:5002/reverse?lat=-16.495&lon=-68.134&format=json"
echo.
echo.

echo ========================================
echo  PRUEBA COMPLETADA
echo ========================================
echo.
echo Si ves datos JSON arriba, el servicio funciona correctamente.
echo Si ves arrays vacios [], Nominatim aun esta importando datos.
echo Si ves errores, verifica el estado con: npm run logs
echo.
echo Para monitorear la importacion en tiempo real: npm run logs
echo.
echo Presiona cualquier tecla para continuar...
pause >nul