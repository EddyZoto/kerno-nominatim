# 🗺️ Kerno Nominatim - Geocodificación para Bolivia

Servicio de geocodificación usando OpenStreetMap para Bolivia. Corre en Docker, expone una API REST en el puerto **5002**.

---

## 🚀 Instalación

### Requisitos previos
- **Docker Desktop** instalado y corriendo
- **Node.js** instalado
- 4 GB RAM disponibles, 20 GB de disco libre
- Conexión a internet (solo para la descarga inicial)

### Pasos

```bash
# 1. Instalar dependencias Node
npm install

# 2. (Opcional) Verificar que Docker esté funcionando
npm run check-docker

# 3. Instalar e iniciar Nominatim por primera vez
npm run install-nominatim
```

> ⏱️ **Primera vez:** descarga e importa los datos de Bolivia (~162 MB). Tarda entre 5 y 10 minutos dependiendo de tu hardware y conexión.

---

## 📋 Comandos disponibles

```bash
npm run check-docker       # Verificar que Docker esté funcionando
npm run install-nominatim  # Instalar e iniciar por primera vez
npm run check-import       # Ver progreso de la importación inicial
npm start                  # Iniciar el servicio
npm stop                   # Detener el servicio
npm restart                # Reiniciar el servicio
npm run logs               # Ver logs en tiempo real
npm test                   # Probar el servicio (ver resultados reales)
npm run status             # Ver estado de los contenedores
npm run clean              # Limpiar todo y empezar de cero
```

---

## ✅ Verificar que funciona

### 1. Ver estado de los contenedores
```bash
npm run status
```
Deberías ver dos contenedores corriendo: `kerno-nominatim-db` y `kerno-nominatim`.

### 2. Monitorear la importación inicial
```bash
npm run check-import
# o ver los logs en tiempo real:
npm run logs
```
Cuando la importación termina, los logs muestran `FINISHED` en todos los ranks.

### 3. Probar el servicio
```bash
npm test
```

Verás algo así cuando todo está bien:

```
══════════════════════════════════════════════════
  KERNO NOMINATIM — TEST DEL SERVICIO
══════════════════════════════════════════════════

[1/4] Verificando que el servicio responde...
  ✅ Servicio OK (puerto 5002)

[2/4] Búsqueda: "La Paz"
  ✅ 2 resultado(s) encontrado(s)
  Nombre: La Paz, Bolivia
  Tipo   : administrative
  Lat    : -15
  Lon    : -68.333333

[3/4] Búsqueda: "Cochabamba"
  ✅ 2 resultado(s) encontrado(s)
  Nombre: Cochabamba, Bolivia
  Tipo   : administrative
  Lat    : -17.3330142
  Lon    : -65.5010931

[4/4] Geocodificación inversa (centro de La Paz: -16.495, -68.134)
  ✅ Resultado encontrado
  Nombre completo: Policlínico Central de CNS, Calle Ingavi, Central...
  Dirección desglosada:
    building: Policlínico Central de CNS
    road: Calle Ingavi
    city: La Paz
    country: Bolivia
```

El resumen al final del test es solo una **guía de referencia** — te dice qué significa cada símbolo (✅ / ⚠️ / ❌) por si en el futuro algo falla. Si todo salió ✅, el servicio está funcionando correctamente.

### 4. Probar en el navegador
Abre: http://localhost:5002

---

## 📡 API

### Búsqueda por nombre (geocodificación directa)
```
GET http://localhost:5002/search?q=<lugar>&format=json&limit=<n>
```

Ejemplos:
```
http://localhost:5002/search?q=La+Paz&format=json
http://localhost:5002/search?q=Plaza+Murillo&format=json
http://localhost:5002/search?q=Cochabamba&format=json
```

### Coordenadas → dirección (geocodificación inversa)
```
GET http://localhost:5002/reverse?lat=<lat>&lon=<lon>&format=json
```

Ejemplo:
```
http://localhost:5002/reverse?lat=-16.495&lon=-68.134&format=json
```

### Respuesta de ejemplo (búsqueda)
```json
[
  {
    "place_id": 123456,
    "display_name": "La Paz, Bolivia",
    "lat": "-15.0",
    "lon": "-68.333333",
    "type": "administrative",
    "osm_type": "relation"
  }
]
```

---

## � Docker Desktop — Nota sobre el puerto

En Docker Desktop, Nominatim aparece como un **grupo de compose** llamado `kerno-nominatim`. Dentro del grupo hay dos contenedores:

| Contenedor          | Descripción                        | Puerto         |
|---------------------|------------------------------------|----------------|
| `kerno-nominatim`   | Servicio Nominatim (API REST)      | **5002 → 8080** |
| `kerno-nominatim-db`| Base de datos PostgreSQL/PostGIS   | interno        |

Si en la lista principal de Docker Desktop no ves el puerto, haz click en el grupo `kerno-nominatim` para expandirlo y verás el contenedor con el puerto `5002:8080` mapeado.

---

## 🔄 Empezar de cero (reset completo)

Si algo salió mal durante la instalación, hay datos corruptos, o simplemente quieres reinstalar desde cero:

```bash
npm run clean
```

Este comando:
1. Detiene y elimina los contenedores
2. Elimina los volúmenes de datos (base de datos + datos importados)
3. Deja el entorno limpio para una instalación fresca

Después del clean, instala de nuevo:
```bash
npm run install-nominatim
```

> ⚠️ `npm run clean` **borra todos los datos importados**. La próxima vez que inicies, volverá a descargar e importar Bolivia desde cero (~5-10 min).

---

## 🐛 Solución de problemas

### Test muestra ⚠️ Respuesta vacía `[]`
Nominatim aún está importando los datos. Es normal en la primera instalación.
```bash
npm run check-import   # ver progreso
npm run logs           # ver logs en tiempo real
```
Cuando termine, vuelve a correr `npm test`.

### Test muestra ❌ Error de conexión
Los contenedores no están corriendo.
```bash
npm start
# espera ~30 segundos y prueba de nuevo
npm test
```

### El servicio no responde después de iniciar
```bash
npm run logs     # revisar qué está pasando
npm run status   # ver estado de los contenedores
npm restart      # reiniciar si es necesario
```

### Error de Docker (Docker no encontrado o no corre)
```bash
npm run check-docker
```
Si Docker no está corriendo, abre Docker Desktop y espera a que diga "Docker Desktop is running".

### Datos corruptos o errores de importación
```bash
npm run clean
npm run install-nominatim
```

### Error de permisos en Linux/Mac
```bash
sudo usermod -aG docker $USER
newgrp docker
npm run check-docker
```

---

## ℹ️ Información técnica

| Parámetro       | Valor                                      |
|-----------------|--------------------------------------------|
| Puerto          | 5002                                       |
| Imagen          | mediagis/nominatim:4.4                     |
| Base de datos   | PostgreSQL 15 + PostGIS 3.3                |
| Datos           | Bolivia (Geofabrik, ~162 MB)               |
| Formato API     | JSON                                       |
| Replicación     | Geofabrik Bolivia updates                  |

Los datos de Bolivia (`*.osm.pbf`) se descargan automáticamente y **no se suben a Git** (están en `.gitignore`).
