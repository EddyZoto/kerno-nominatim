# 🗺️ Kerno Nominatim - Servicio de Geocodificación

Servicio de geocodificación basado en OpenStreetMap usando Nominatim para Bolivia.

## 📋 Descripción

Este servicio proporciona:
- **Geocodificación directa**: Convertir direcciones en coordenadas (lat, lon)
- **Geocodificación inversa**: Convertir coordenadas en direcciones
- **Búsqueda de lugares**: Encontrar ubicaciones por nombre
- **Datos actualizados**: Información de OpenStreetMap para Bolivia

## 🚀 Instalación y Configuración

### Prerrequisitos

- Docker Desktop instalado
- Al menos 8GB de RAM disponible
- 50GB de espacio en disco libre
- Conexión a internet estable

### 1. Clonar y Configurar

```bash
# Navegar a la carpeta del proyecto
cd kerno-nominatim

# Crear carpeta de configuración
mkdir nominatim-config
```

### 2. Configuración Personalizada (Opcional)

Crear archivo `nominatim-config/local.php`:

```php
<?php
// Configuración personalizada para Bolivia
$aConfigOverride = array(
    'CONST_Default_Language' => 'es',
    'CONST_Default_Country' => 'bo',
    'CONST_Search_BatchMode' => true,
    'CONST_Search_NameOnlySearchFrequencyThreshold' => 500,
);
```

### 3. Iniciar Servicios

```bash
# Iniciar todos los servicios
docker-compose up -d

# Ver logs de instalación (primera vez toma 30-60 minutos)
docker-compose logs -f nominatim
```

### 4. Verificar Instalación

```bash
# Verificar que los servicios estén corriendo
docker-compose ps

# Probar el servicio
curl "http://localhost:8080/search?q=La+Paz,+Bolivia&format=json&limit=1"
```

## 🔧 Scripts de Administración

### Iniciar Servicios
```bash
# Windows
start-nominatim.bat

# Linux/Mac
./start-nominatim.sh
```

### Detener Servicios
```bash
# Windows
stop-nominatim.bat

# Linux/Mac
./stop-nominatim.sh
```

### Reiniciar Servicios
```bash
# Windows
restart-nominatim.bat

# Linux/Mac
./restart-nominatim.sh
```

### Ver Logs
```bash
# Windows
logs-nominatim.bat

# Linux/Mac
./logs-nominatim.sh
```

## 📡 API Endpoints

### Búsqueda (Geocodificación Directa)
```http
GET http://localhost:8080/search?q={query}&format=json&limit={limit}
```

**Ejemplo:**
```bash
curl "http://localhost:8080/search?q=Plaza+Murillo+La+Paz&format=json&limit=5"
```

**Respuesta:**
```json
[
  {
    "place_id": 123456,
    "licence": "Data © OpenStreetMap contributors, ODbL 1.0. https://osm.org/copyright",
    "osm_type": "way",
    "osm_id": 789012,
    "boundingbox": ["-16.4955", "-16.4945", "-68.1345", "-68.1335"],
    "lat": "-16.495",
    "lon": "-68.134",
    "display_name": "Plaza Murillo, La Paz, Bolivia",
    "class": "amenity",
    "type": "plaza",
    "importance": 0.75
  }
]
```

### Geocodificación Inversa
```http
GET http://localhost:8080/reverse?lat={lat}&lon={lon}&format=json
```

**Ejemplo:**
```bash
curl "http://localhost:8080/reverse?lat=-16.495&lon=-68.134&format=json"
```

### Detalles de Lugar
```http
GET http://localhost:8080/details?osmtype={type}&osmid={id}&format=json
```

## 🔍 Ejemplos de Uso

### Buscar Direcciones en La Paz
```bash
# Buscar calles
curl "http://localhost:8080/search?q=Avenida+Arce+La+Paz&format=json&limit=3"

# Buscar zonas
curl "http://localhost:8080/search?q=Sopocachi+La+Paz&format=json&limit=3"

# Buscar edificios importantes
curl "http://localhost:8080/search?q=Palacio+Quemado+La+Paz&format=json&limit=1"
```

### Geocodificación Inversa
```bash
# Obtener dirección desde coordenadas del centro de La Paz
curl "http://localhost:8080/reverse?lat=-16.5000&lon=-68.1500&format=json"
```

### Búsqueda Estructurada
```bash
# Búsqueda por componentes
curl "http://localhost:8080/search?street=Avenida+Arce&city=La+Paz&country=Bolivia&format=json"
```

## ⚙️ Configuración Avanzada

### Variables de Entorno

| Variable | Descripción | Valor por Defecto |
|----------|-------------|-------------------|
| `PBF_URL` | URL del archivo OSM para Bolivia | Bolivia latest |
| `REPLICATION_URL` | URL de actualizaciones | Bolivia updates |
| `THREADS` | Número de hilos para procesamiento | 4 |
| `NOMINATIM_PASSWORD` | Contraseña de administración | kerno2024 |

### Optimización de Rendimiento

Para mejor rendimiento, ajustar en `docker-compose.yml`:

```yaml
environment:
  THREADS: 8  # Aumentar según CPU disponible
  
# En nominatim-db, ajustar:
command: >
  postgres
  -c shared_buffers=4GB      # 25% de RAM total
  -c effective_cache_size=12GB # 75% de RAM total
  -c maintenance_work_mem=2GB
```

## 🔄 Actualizaciones

### Actualizar Datos de OpenStreetMap
```bash
# Entrar al contenedor
docker exec -it kerno-nominatim bash

# Ejecutar actualización
nominatim replication --once
```

### Actualizar Automáticamente
Agregar a crontab para actualizaciones diarias:
```bash
0 2 * * * docker exec kerno-nominatim nominatim replication --once
```

## 🐛 Solución de Problemas

### Problema: Servicio no inicia
```bash
# Verificar logs
docker-compose logs nominatim

# Verificar espacio en disco
df -h

# Reiniciar servicios
docker-compose down && docker-compose up -d
```

### Problema: Búsquedas lentas
```bash
# Verificar índices de base de datos
docker exec -it kerno-nominatim-db psql -U nominatim -d nominatim -c "\\di"

# Reconstruir índices si es necesario
docker exec -it kerno-nominatim nominatim index --rebuild
```

### Problema: Sin resultados para Bolivia
```bash
# Verificar importación de datos
docker exec -it kerno-nominatim nominatim admin --check-database
```

## 📊 Monitoreo

### Verificar Estado del Servicio
```bash
# Estado de contenedores
docker-compose ps

# Uso de recursos
docker stats kerno-nominatim kerno-nominatim-db

# Logs en tiempo real
docker-compose logs -f
```

### Métricas de Rendimiento
```bash
# Estadísticas de base de datos
docker exec -it kerno-nominatim-db psql -U nominatim -d nominatim -c "
SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes
FROM pg_stat_user_tables 
ORDER BY n_tup_ins DESC LIMIT 10;"
```

## 🔐 Seguridad

### Configuración de Producción
```yaml
# En docker-compose.yml para producción
environment:
  NOMINATIM_PASSWORD: "tu_password_seguro_aqui"
  
# Exponer solo en localhost
ports:
  - "127.0.0.1:8080:8080"
```

### Backup de Base de Datos
```bash
# Crear backup
docker exec kerno-nominatim-db pg_dump -U nominatim nominatim > backup_nominatim_$(date +%Y%m%d).sql

# Restaurar backup
docker exec -i kerno-nominatim-db psql -U nominatim nominatim < backup_nominatim_20240101.sql
```

## 📞 Soporte

Para problemas o consultas:
- Revisar logs: `docker-compose logs`
- Documentación oficial: [Nominatim Documentation](https://nominatim.org/release-docs/latest/)
- Issues del proyecto: Crear issue en el repositorio

## 🏷️ Versiones

- **Nominatim**: 4.4
- **PostgreSQL**: 15 con PostGIS 3.3
- **Datos**: Bolivia (OpenStreetMap)
- **Última actualización**: Mayo 2026