@echo off
echo ========================================
echo   KERNO NOMINATIM - REINICIAR SERVICIO
echo ========================================
echo.

echo [1/2] Deteniendo servicios...
docker-compose down

echo.
echo [2/2] Iniciando servicios...
docker-compose up -d

echo.
echo ✅ NOMINATIM REINICIADO EXITOSAMENTE
echo.
echo 📊 Para ver logs: logs-nominatim.bat
echo 📡 Servicio disponible en: http://localhost:8080
echo.

pause