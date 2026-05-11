#!/usr/bin/env node

const http = require('http');
const { execSync, spawnSync } = require('child_process');

function sep(char = '─', len = 50) {
  return char.repeat(len);
}

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, { timeout: 8000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, body: data }); }
      });
    })
      .on('error', reject)
      .on('timeout', () => reject(new Error('Timeout')));
  });
}

async function main() {
  console.log();
  console.log(sep('═'));
  console.log('  KERNO NOMINATIM — ESTADO DE IMPORTACION');
  console.log(sep('═'));
  console.log();

  // ── 1. Contenedores corriendo ────────────────────────────────────────────
  console.log('[1/3] Verificando contenedores...');
  try {
    const result = spawnSync('docker-compose', ['ps'], {
      encoding: 'utf8',
      cwd: process.cwd(),
    });
    const output = (result.stdout || '') + (result.stderr || '');
    if (!output.toLowerCase().includes('up')) {
      console.log('  ❌ Los contenedores no estan corriendo');
      console.log();
      console.log('  Ejecuta: npm start');
      console.log();
      process.exit(1);
    }
    console.log('  ✅ Contenedores corriendo');
  } catch (err) {
    console.log('  ❌ No se pudo consultar docker-compose:', err.message);
    process.exit(1);
  }

  console.log();

  // ── 2. Servicio responde ─────────────────────────────────────────────────
  console.log('[2/3] Verificando si Nominatim ya termino de importar...');
  let listo = false;
  try {
    const { status } = await get('http://localhost:5002/search?q=Bolivia&format=json&limit=1');
    listo = status === 200;
  } catch {
    listo = false;
  }

  if (!listo) {
    console.log('  ⏳ Nominatim aun esta importando datos...');
    console.log();
    console.log('  Ultimas lineas de log relevantes:');
    console.log('  ' + sep());
    try {
      const logs = spawnSync('docker-compose', ['logs', '--tail=20', 'nominatim'], {
        encoding: 'utf8',
        cwd: process.cwd(),
      });
      const lines = ((logs.stdout || '') + (logs.stderr || '')).split('\n');
      const relevant = lines.filter((l) =>
        /ETA|FINISHED|Done|rank|import|ERROR|error/i.test(l)
      );
      if (relevant.length > 0) {
        relevant.slice(-8).forEach((l) => console.log('  ' + l.trim()));
      } else {
        lines.slice(-8).forEach((l) => console.log('  ' + l.trim()));
      }
    } catch {
      console.log('  (no se pudieron obtener los logs)');
    }
    console.log('  ' + sep());
    console.log();
    console.log('  Para ver el progreso completo en tiempo real:');
    console.log('    npm run logs');
    console.log();
    console.log('  Cuando termine veras "FINISHED" en los logs.');
    console.log('  Luego corre: npm test');
    console.log();
    process.exit(0);
  }

  console.log('  ✅ Nominatim esta listo y respondiendo');
  console.log();

  // ── 3. Prueba rapida ─────────────────────────────────────────────────────
  console.log('[3/3] Prueba rapida de consulta...');
  try {
    const { body } = await get('http://localhost:5002/search?q=Bolivia&format=json&limit=1');
    if (Array.isArray(body) && body.length > 0) {
      const r = body[0];
      console.log('  ✅ Consulta exitosa');
      console.log(`  Nombre: ${r.display_name || '(sin nombre)'}`);
      console.log(`  Lat/Lon: ${r.lat}, ${r.lon}`);
    } else {
      console.log('  ⚠️  El servicio responde pero la consulta devolvio datos vacios');
      console.log('  Puede que la importacion aun no haya terminado del todo.');
      console.log('  Espera unos minutos y corre: npm test');
    }
  } catch (err) {
    console.log('  ❌ Error en la consulta:', err.message);
  }

  console.log();
  console.log(sep('═'));
  console.log('  El servicio esta completamente operativo.');
  console.log('  Corre  npm test  para ver todas las pruebas.');
  console.log(sep('═'));
  console.log();
}

main().catch((err) => {
  console.error('Error inesperado:', err.message);
  process.exit(1);
});
