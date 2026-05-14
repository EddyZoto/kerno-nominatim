<table>
<tr>
<td width="200">
<img src="https://www.trabajopolis.bo/attachment/images/cw1200_ch630_sw1185_sh615_clfff_q100_id604751_9b927178699af51.jpeg" width="200" alt="Kernotec"/>
</td>
<td>

**Desarrollado por [Kernotec](https://www.kernotec.com/)**

**Kerno Nominatim**  
Servicio de geocodificación local basado en OpenStreetMap con datos de Bolivia.  
Permite buscar lugares por nombre y obtener direcciones a partir de coordenadas.

**Tecnologías:** Docker · Nominatim 4.4 · PostgreSQL 15 + PostGIS · Node.js

</td>
</tr>
</table>

---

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
---
## ℹ️ Información técnica

| Parámetro  | Valor                        |
|------------|------------------------------|
| Puerto     | 5002                         |
| Imagen     | mediagis/nominatim:4.4       |
| Base datos | PostgreSQL 15 + PostGIS 3.3  |
| Datos      | Bolivia (Geofabrik, ~162 MB) |
| Formato    | JSON                         |
