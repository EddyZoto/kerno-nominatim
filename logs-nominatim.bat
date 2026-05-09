@echo off
echo ========================================
echo    KERNO NOMINATIM - VER LOGS
echo ========================================
echo.

echo Mostrando logs en tiempo real...
echo Presiona Ctrl+C para salir
echo.

docker-compose logs -f --tail=100