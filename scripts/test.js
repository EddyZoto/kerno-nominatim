#!/usr/bin/env node

const http = require('http');

const BASE_URL = 'http://localhost:5002';

// ─── helpers ────────────────────────────────────────────────────────────────

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, { timeout: 10000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    })
      .on('error', reject)
      .on('timeout', () => reject(new Error('Timeout')));
  });
}

function sep(char = '─', len = 50) {
  return char.repeat(len);
}

function printSearchResult(result) {
  if (!result || typeof result !== 'object') {
    console.log('  (sin datos)');
    return;
  }
  const fields = [
    ['display_name', 'Nombre'],
    ['type',         'Tipo   '],
    ['lat',          'Lat    '],
    ['lon',          'Lon    '],
    ['osm_type',     'OSM    '],
  ];
  for (const [key, label] of fields) {
    if (result[key] !== undefined) {
      const val = String(result[key]);
      // truncate long display_name
      console.log(`  ${label}: ${val.length > 80 ? val.slice(0, 77) + '...' : val}`);
    }
  }
}

function printReverseResult(result) {
  if (!result || typeof result !== 'object') {
    console.log('  (sin datos)');
    return;
  }
  const addr = result.address || {};
  const fields = [
    ['display_name', 'Nombre completo'],
  ];
  for (const [key, label] of fields) {
    if (result[key]) {
      const val = String(result[key]);
      console.log(`  ${label}: ${val.length > 80 ? val.slice(0, 77) + '...' : val}`);
    }
  }
  if (Object.keys(addr).length) {
    console.log('  Dirección desglosada:');
    for (const [k, v] of Object.entries(addr)) {
      console.log(`    ${k}: ${v}`);
    }
  }
}

// ─── main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log();
  console.log(sep('═'));
  console.log('  KERNO NOMINATIM — TEST DEL SERVICIO');
  console.log(sep('═'));
  console.log();

  // ── 1. Health check ──────────────────────────────────────────────────────
  console.log('[1/4] Verificando que el servicio responde...');
  try {
    const { status } = await get(`${BASE_URL}/status.php`);
    if (status === 200) {
      console.log('  ✅ Servicio OK (puerto 5002)');
    } else {
      // status endpoint may not exist in all versions, try search
      await get(`${BASE_URL}/search?q=test&format=json`);
      console.log('  ✅ Servicio OK (puerto 5002)');
    }
  } catch (err) {
    console.log('  ❌ El servicio NO responde en el puerto 5002');
    console.log();
    console.log('  POSIBLES CAUSAS:');
    console.log('  1. Nominatim aún está importando datos (la primera vez tarda)');
    console.log('  2. Los contenedores no están corriendo');
    console.log();
    console.log('  SOLUCIÓN: npm start  →  npm run logs  (espera a que termine)');
    console.log();
    process.exit(1);
  }

  console.log();

  // ── 2. Búsqueda: La Paz ──────────────────────────────────────────────────
  console.log('[2/4] Búsqueda: "La Paz"');
  console.log(`  URL: ${BASE_URL}/search?q=La+Paz&format=json&limit=2`);
  try {
    const { body } = await get(`${BASE_URL}/search?q=La+Paz&format=json&limit=2`);
    if (Array.isArray(body) && body.length > 0) {
      console.log(`  ✅ ${body.length} resultado(s) encontrado(s)`);
      printSearchResult(body[0]);
    } else {
      console.log('  ⚠️  Respuesta vacía — Nominatim puede estar aún importando datos');
    }
  } catch (err) {
    console.log(`  ❌ Error: ${err.message}`);
  }

  console.log();

  // ── 3. Búsqueda: Cochabamba ──────────────────────────────────────────────
  console.log('[3/4] Búsqueda: "Cochabamba"');
  console.log(`  URL: ${BASE_URL}/search?q=Cochabamba&format=json&limit=2`);
  try {
    const { body } = await get(`${BASE_URL}/search?q=Cochabamba&format=json&limit=2`);
    if (Array.isArray(body) && body.length > 0) {
      console.log(`  ✅ ${body.length} resultado(s) encontrado(s)`);
      printSearchResult(body[0]);
    } else {
      console.log('  ⚠️  Respuesta vacía — Nominatim puede estar aún importando datos');
    }
  } catch (err) {
    console.log(`  ❌ Error: ${err.message}`);
  }

  console.log();

  // ── 4. Geocodificación inversa ───────────────────────────────────────────
  console.log('[4/4] Geocodificación inversa (centro de La Paz: -16.495, -68.134)');
  console.log(`  URL: ${BASE_URL}/reverse?lat=-16.495&lon=-68.134&format=json`);
  try {
    const { body } = await get(`${BASE_URL}/reverse?lat=-16.495&lon=-68.134&format=json`);
    if (body && body.display_name) {
      console.log('  ✅ Resultado encontrado');
      printReverseResult(body);
    } else if (body && body.error) {
      console.log(`  ⚠️  Sin resultado: ${body.error}`);
    } else {
      console.log('  ⚠️  Respuesta vacía — Nominatim puede estar aún importando datos');
    }
  } catch (err) {
    console.log(`  ❌ Error: ${err.message}`);
  }

  console.log();
  console.log(sep('═'));
  console.log('  RESUMEN');
  console.log(sep('─'));
  console.log('  ✅ JSON con datos   → servicio funcionando correctamente');
  console.log('  ⚠️  Respuesta vacía → importación aún en curso (npm run logs)');
  console.log('  ❌ Error de conexión → contenedores no corriendo (npm start)');
  console.log(sep('═'));
  console.log();
}

main().catch((err) => {
  console.error('Error inesperado:', err.message);
  process.exit(1);
});
