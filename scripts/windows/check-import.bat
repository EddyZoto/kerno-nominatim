@echo off
echo ========================================
echo  KERNO NOMINATIM - ESTADO DE IMPORTACION
echo ========================================
echo.

echo Verificando estado de la importacion de datos...
echo.

REM Verificar si los contenedores están corriendo
docker-compose ps | findstr "Up" >nul 2>&1
if errorlevel 1 (
    echo ❌ Los contenedores no estan corriendo
    echo Ejecuta: npm start
    pause
    exit /b 1
)

echo ✅ Contenedores corriendo
echo.

REM Verificar si el servicio responde
curl -s --connect-timeout 5 "http://localhost:5002/status" >nul 2>&1
if errorlevel 1 (
    echo ⏳ Nominatim aun esta importando datos...
    echo.
    echo Progreso actual (ultimas lineas de log):
    echo ----------------------------------------
    docker-compose logs --tail=10 nominatim | findstr "ETA\|FINISHED\|Done"
    echo ----------------------------------------
    echo.
    echo Para ver el progreso completo: npm run logs
    echo.
) else (
    echo ✅ Nominatim esta listo y funcionando!
    echo.
    echo Probando una consulta rapida...
    curl -s "http://localhost:5002/search?q=Bolivia&format=json&limit=1"
    echo.
    echo.
    echo El servicio esta completamente operativo.
)

echo.
echo Presiona cualquier tecla para continuar...
pause >nul