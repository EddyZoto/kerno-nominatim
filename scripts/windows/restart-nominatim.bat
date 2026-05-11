@echo off
echo ========================================
echo  KERNO NOMINATIM - REINICIANDO SERVICIO
echo ========================================
echo.

echo Deteniendo servicios...
docker-compose down

echo.
echo Iniciando servicios...
docker-compose up -d

echo.
echo ========================================
echo  SERVICIO REINICIADO
echo ========================================
echo.
echo Probar servicio: http://localhost:5002
echo Ver logs: logs-nominatim.bat
echo.
echo Presiona cualquier tecla para continuar...
pause >nul