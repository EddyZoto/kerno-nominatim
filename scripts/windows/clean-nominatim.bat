@echo off
echo ========================================
echo  KERNO NOMINATIM - LIMPIAR Y REINSTALAR
echo ========================================
echo.

echo Este script va a:
echo 1. Detener todos los contenedores de Nominatim
echo 2. Eliminar contenedores e imagenes
echo 3. Limpiar volumenes de datos
echo 4. Descargar imagen fresca de Nominatim
echo.
echo ⚠️  ADVERTENCIA: Esto eliminara todos los datos importados
echo y tendra que volver a descargar e importar Bolivia.
echo.
set /p confirm="¿Estas seguro? (s/N): "
if /i not "%confirm%"=="s" (
    echo Operacion cancelada.
    pause
    exit /b 0
)

echo.
echo [1/5] Deteniendo servicios...
docker-compose down

echo.
echo [2/5] Eliminando contenedores...
docker rm -f kerno-nominatim 2>nul
docker rm -f kerno-nominatim-db 2>nul

echo.
echo [3/5] Eliminando volumenes...
docker volume rm kerno-nominatim_nominatim-data 2>nul
docker volume rm kerno-nominatim_nominatim-db-data 2>nul

echo.
echo [4/5] Eliminando imagenes antiguas...
docker rmi mediagis/nominatim:4.4 2>nul
docker rmi postgis/postgis:15-3.3 2>nul

echo.
echo [5/5] Descargando imagenes frescas...
docker pull mediagis/nominatim:4.4
docker pull postgis/postgis:15-3.3

if errorlevel 1 (
    echo ❌ ERROR: No se pudieron descargar las imagenes
    echo Verifica tu conexion a internet y Docker
    pause
    exit /b 1
)

echo.
echo ========================================
echo  ✅ LIMPIEZA COMPLETADA
echo ========================================
echo.
echo Ahora puedes ejecutar: npm run install-nominatim
echo.
pause