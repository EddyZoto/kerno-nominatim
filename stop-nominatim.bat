@echo off
echo ========================================
echo    KERNO NOMINATIM - DETENER SERVICIO
echo ========================================
echo.

echo [1/2] Deteniendo servicios de Nominatim...
docker-compose down

if errorlevel 1 (
    echo ❌ Error al detener los servicios
    pause
    exit /b 1
)

echo ✅ Servicios detenidos correctamente

echo.
echo [2/2] Verificando que los servicios estén detenidos...
docker-compose ps

echo.
echo 🛑 NOMINATIM DETENIDO EXITOSAMENTE
echo.
echo 💡 Para iniciar nuevamente: start-nominatim.bat
echo 🗑️  Para limpiar datos: clean-nominatim.bat
echo.

pause