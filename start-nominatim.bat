@echo off
echo ========================================
echo    KERNO NOMINATIM - INICIAR SERVICIO
echo ========================================
echo.

echo [1/3] Verificando Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker no está instalado o no está en el PATH
    echo    Instala Docker Desktop desde: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)
echo ✅ Docker encontrado

echo.
echo [2/3] Iniciando servicios de Nominatim...
docker-compose up -d

if errorlevel 1 (
    echo ❌ Error al iniciar los servicios
    echo    Revisa los logs con: docker-compose logs
    pause
    exit /b 1
)

echo ✅ Servicios iniciados correctamente

echo.
echo [3/3] Verificando estado de los servicios...
timeout /t 5 /nobreak >nul
docker-compose ps

echo.
echo 🎉 NOMINATIM INICIADO EXITOSAMENTE
echo.
echo 📡 Endpoints disponibles:
echo    - Búsqueda: http://localhost:8080/search?q=La+Paz&format=json
echo    - Reversa:  http://localhost:8080/reverse?lat=-16.5&lon=-68.15&format=json
echo    - Estado:   http://localhost:8080/status
echo.
echo 📊 Para ver logs en tiempo real: logs-nominatim.bat
echo 🛑 Para detener servicios: stop-nominatim.bat
echo.

echo ⚠️  NOTA: La primera vez puede tomar 30-60 minutos en descargar e importar datos
echo    Puedes monitorear el progreso con: docker-compose logs -f nominatim
echo.

pause