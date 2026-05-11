# 🗺️ Kerno Nominatim - Geocodificación para Bolivia

Servicio simple de geocodificación usando OpenStreetMap para Bolivia.

## 🚀 Instalación Automática

### ⚠️ Antes de Empezar - Verificar Docker

Si es tu primera vez, verifica que Docker esté correctamente instalado:

```bash
npm run check-docker
```

### Opción 1: Con NPM (Recomendado)
```bash
# Instalar dependencias
npm install

# Verificar Docker (opcional pero recomendado)
npm run check-docker

# Instalar y iniciar Nominatim (detecta automáticamente Windows/Linux/Mac)
npm run install-nominatim
```

### Opción 2: Scripts Directos

**Windows:**
```bash
scripts\windows\start-nominatim.bat
```

**Linux/Mac:**
```bash
chmod +x scripts/linux/*.sh
scripts/linux/start-nominatim.sh
```

**⏱️ Primera vez:** La descarga e importación de datos de Bolivia toma aproximadamente 30-60 minutos.

## 📋 Comandos Disponibles

### Con NPM (Multiplataforma)
```bash
npm run check-docker           # Verificar que Docker esté funcionando
npm run install-nominatim      # Instalar e iniciar por primera vez
npm run check-import           # Verificar progreso de importación
npm start                      # Iniciar servicio
npm stop                       # Detener servicio
npm restart                    # Reiniciar servicio
npm run logs                   # Ver logs en tiempo real
npm test                       # Probar el servicio
npm run status                 # Ver estado de contenedores
```

### Scripts Directos

**Windows (.bat):**
- `scripts\windows\start-nominatim.bat` - Iniciar servicio
- `scripts\windows\stop-nominatim.bat` - Detener servicio  
- `scripts\windows\restart-nominatim.bat` - Reiniciar servicio
- `scripts\windows\logs-nominatim.bat` - Ver logs
- `scripts\windows\test-nominatim.bat` - Probar servicio

**Linux/Mac (.sh):**
- `scripts/linux/start-nominatim.sh` - Iniciar servicio
- `scripts/linux/stop-nominatim.sh` - Detener servicio  
- `scripts/linux/restart-nominatim.sh` - Reiniciar servicio
- `scripts/linux/logs-nominatim.sh` - Ver logs
- `scripts/linux/test-nominatim.sh` - Probar servicio

## ✅ Verificar Instalación

### 1. Verificar que el servicio esté corriendo
```bash
npm run status
# o
docker-compose ps
```

### 2. Verificar progreso de importación (primera vez)
```bash
npm run check-import
```

### 3. Probar el servicio (cuando esté listo)
```bash
npm test
```

### 4. Probar en el navegador
Abrir: http://localhost:5002

### 5. Ejemplos de API
```bash
# Buscar lugares
http://localhost:5002/search?q=La+Paz&format=json
http://localhost:5002/search?q=Plaza+Murillo&format=json
http://localhost:5002/search?q=Cochabamba&format=json

# Geocodificación inversa
http://localhost:5002/reverse?lat=-16.495&lon=-68.134&format=json
```

## ⏱️ Tiempo de Importación

**Primera vez:** La importación de datos de Bolivia toma aproximadamente **5-10 minutos** dependiendo de tu hardware:
- **Descarga:** ~2 minutos (162MB)
- **Importación:** ~3-8 minutos
- **Total:** ~5-10 minutos

**Siguientes veces:** El servicio inicia en ~30 segundos (datos ya importados)

## 📡 Uso de la API

### Buscar lugares (Geocodificación Directa)
```bash
curl "http://localhost:5002/search?q=La+Paz&format=json&limit=1"
```

### Obtener dirección desde coordenadas (Geocodificación Inversa)
```bash
curl "http://localhost:5002/reverse?lat=-16.495&lon=-68.134&format=json"
```

### Respuesta de ejemplo:
```json
[
  {
    "place_id": 123456,
    "lat": "-16.495",
    "lon": "-68.134",
    "display_name": "La Paz, Bolivia",
    "class": "place",
    "type": "city"
  }
]
```

## 🔧 Requisitos del Sistema

- **Docker Desktop** instalado y corriendo
- **Node.js** (para comandos npm)
- **4GB RAM** mínimo disponible
- **20GB espacio** en disco libre
- **Conexión a internet** (para descarga inicial)

## � Información Técnica

- **Puerto:** 5002
- **Datos:** Solo Bolivia (descarga automática)
- **Formato:** JSON
- **Base de datos:** PostgreSQL con PostGIS
- **Archivo de datos:** `bolivia-latest.osm.pbf` (excluido de Git)

## 🐛 Solución de Problemas

### Problema: Test devuelve arrays vacíos [] o sin datos JSON

**Causa:** Nominatim aún está importando los datos de Bolivia.

**Solución:**
```bash
# 1. Verificar el progreso de importación
npm run check-import

# 2. Ver logs en tiempo real para monitorear
npm run logs

# 3. Esperar a que termine la importación (5-10 minutos primera vez)
# 4. Probar nuevamente cuando esté listo
npm test
```

**Indicadores de que está listo:**
- Los logs muestran "FINISHED" en todos los ranks
- `npm run check-import` muestra "✅ Nominatim está listo"
- Las consultas devuelven datos JSON con información real

### Problema: Error "cannot find the file specified" o Docker no responde

**Causa:** Docker Desktop no está instalado o no está corriendo.

**Solución:**
```bash
# 1. Verificar Docker
npm run check-docker

# 2. Si Docker no está instalado:
# - Descarga Docker Desktop desde: https://www.docker.com/products/docker-desktop
# - Instala y reinicia tu computadora
# - Abre Docker Desktop desde el menú de inicio

# 3. Si Docker está instalado pero no corriendo:
# - Abre Docker Desktop
# - Espera a que aparezca "Docker Desktop is running"
# - Vuelve a intentar: npm run install-nominatim
```

### Problema: Test devuelve arrays vacíos [] o sin datos JSON

**Causa:** Nominatim aún está importando los datos de Bolivia.

**Solución:**
```bash
# 1. Verificar el progreso de importación
npm run check-import

# 2. Ver logs en tiempo real para monitorear
npm run logs

# 3. Esperar a que termine la importación (5-10 minutos primera vez)
# 4. Probar nuevamente cuando esté listo
npm test
```

**Indicadores de que está listo:**
- Los logs muestran "FINISHED" en todos los ranks
- `npm run check-import` muestra "✅ Nominatim está listo"
- Las consultas devuelven datos JSON con información real

### Problema: Servicio no responde
```bash
# Ver logs detallados
npm run logs

# Verificar estado de contenedores
npm run status

# Reiniciar servicio
npm restart
```

### Problema: Error de permisos (Linux)
```bash
# Agregar usuario al grupo docker
sudo usermod -aG docker $USER

# Reiniciar sesión o ejecutar
newgrp docker

# Verificar que funciona
npm run check-docker
```

## ❗ Importante

- El archivo de datos de Bolivia (*.osm.pbf) se descarga automáticamente
- Este archivo NO se sube a GitHub (está en .gitignore)
- La primera importación puede tomar tiempo dependiendo de tu conexión
- Una vez importado, el servicio inicia rápidamente