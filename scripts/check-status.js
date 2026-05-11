#!/usr/bin/env node

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

function log(message, color = '') {
  console.log(`${color}${message}${COLORS.reset}`);
}

function logSuccess(message) {
  log(`✅ ${message}`, COLORS.green);
}

function logError(message) {
  log(`❌ ${message}`, COLORS.red);
}

function logWarning(message) {
  log(`⚠️  ${message}`, COLORS.yellow);
}

function logInfo(message) {
  log(`ℹ️  ${message}`, COLORS.cyan);
}

async function checkContainerStatus(containerName) {
  try {
    const { stdout } = await execAsync(`docker inspect -f '{{.State.Status}}' ${containerName}`);
    return stdout.trim();
  } catch {
    return null;
  }
}

async function checkContainerHealth(containerName) {
  try {
    const { stdout } = await execAsync(`docker inspect -f '{{.State.Health.Status}}' ${containerName}`);
    return stdout.trim();
  } catch {
    return 'none';
  }
}

async function checkEndpoint(url) {
  try {
    await execAsync(`curl -f ${url}`);
    return true;
  } catch {
    return false;
  }
}

async function getDataCount() {
  try {
    const { stdout } = await execAsync('docker exec kerno-nominatim-db psql -U nominatim -d nominatim -c "SELECT COUNT(*) FROM placex;" -t');
    return parseInt(stdout.trim());
  } catch {
    return null;
  }
}

async function getContainerUptime(containerName) {
  try {
    const { stdout } = await execAsync(`docker inspect -f '{{.State.StartedAt}}' ${containerName}`);
    const startTime = new Date(stdout.trim());
    const now = new Date();
    const uptimeMs = now - startTime;
    const uptimeMinutes = Math.floor(uptimeMs / 60000);
    const uptimeHours = Math.floor(uptimeMinutes / 60);
    
    if (uptimeHours > 0) {
      return `${uptimeHours}h ${uptimeMinutes % 60}m`;
    } else {
      return `${uptimeMinutes}m`;
    }
  } catch {
    return 'desconocido';
  }
}

async function main() {
  console.clear();
  log('========================================', COLORS.bright);
  log('  KERNO NOMINATIM - ESTADO DEL SISTEMA', COLORS.bright);
  log('========================================', COLORS.bright);
  console.log();

  // Verificar Docker
  log('🐳 Docker:', COLORS.cyan + COLORS.bright);
  try {
    await execAsync('docker info');
    logSuccess('Docker Desktop está corriendo');
  } catch {
    logError('Docker Desktop no está corriendo');
    console.log();
    return;
  }
  console.log();

  // Verificar PostgreSQL
  log('🗄️  PostgreSQL (Base de Datos):', COLORS.cyan + COLORS.bright);
  const dbStatus = await checkContainerStatus('kerno-nominatim-db');
  const dbHealth = await checkContainerHealth('kerno-nominatim-db');
  const dbUptime = await getContainerUptime('kerno-nominatim-db');

  if (dbStatus === 'running') {
    logSuccess(`Contenedor corriendo (${dbUptime})`);
    
    if (dbHealth === 'healthy') {
      logSuccess('Estado de salud: Saludable');
    } else if (dbHealth === 'unhealthy') {
      logError('Estado de salud: No saludable');
    } else {
      logInfo('Estado de salud: No configurado');
    }

    // Verificar conexión a la base de datos
    try {
      await execAsync('docker exec kerno-nominatim-db pg_isready -U nominatim -d nominatim');
      logSuccess('Base de datos acepta conexiones');
    } catch {
      logError('Base de datos no acepta conexiones');
    }
  } else if (dbStatus === 'exited') {
    logError('Contenedor detenido');
  } else {
    logError('Contenedor no encontrado');
  }
  console.log();

  // Verificar Nominatim
  log('🗺️  Nominatim (Servicio de Geocodificación):', COLORS.cyan + COLORS.bright);
  const nominatimStatus = await checkContainerStatus('kerno-nominatim');
  const nominatimHealth = await checkContainerHealth('kerno-nominatim');
  const nominatimUptime = await getContainerUptime('kerno-nominatim');

  if (nominatimStatus === 'running') {
    logSuccess(`Contenedor corriendo (${nominatimUptime})`);
    
    if (nominatimHealth === 'healthy') {
      logSuccess('Estado de salud: Saludable');
    } else if (nominatimHealth === 'unhealthy') {
      logError('Estado de salud: No saludable');
    } else if (nominatimHealth === 'starting') {
      logWarning('Estado de salud: Iniciando...');
    } else {
      logInfo('Estado de salud: No configurado');
    }

    // Verificar endpoint /status
    const statusOk = await checkEndpoint('http://localhost:5002/status');
    if (statusOk) {
      logSuccess('Endpoint /status responde correctamente');
    } else {
      logError('Endpoint /status no responde');
      logInfo('El servicio puede estar iniciando, espera 1-2 minutos');
    }

    // Verificar endpoint /search
    const searchOk = await checkEndpoint('http://localhost:5002/search?q=La%20Paz&format=json&limit=1');
    if (searchOk) {
      logSuccess('Endpoint /search responde correctamente');
    } else {
      logWarning('Endpoint /search no responde');
      logInfo('La importación de datos puede estar en progreso');
    }
  } else if (nominatimStatus === 'exited') {
    logError('Contenedor detenido');
  } else {
    logError('Contenedor no encontrado');
  }
  console.log();

  // Verificar datos
  log('📊 Datos Importados:', COLORS.cyan + COLORS.bright);
  const dataCount = await getDataCount();
  
  if (dataCount !== null) {
    if (dataCount > 0) {
      logSuccess(`${dataCount.toLocaleString()} lugares en la base de datos`);
      logInfo('Datos de Bolivia importados correctamente');
    } else {
      logWarning('La base de datos está vacía');
      logInfo('La importación puede estar en progreso');
      logInfo('Monitorea con: npm run logs');
    }
  } else {
    logError('No se pudo consultar la base de datos');
  }
  console.log();

  // Resumen
  log('========================================', COLORS.bright);
  log('  RESUMEN', COLORS.bright);
  log('========================================', COLORS.bright);
  console.log();

  if (nominatimStatus === 'running' && dbStatus === 'running' && dataCount > 0) {
    logSuccess('Nominatim está completamente operativo');
    console.log();
    log('🌐 Servicio disponible en: http://localhost:5002', COLORS.cyan);
    log('🧪 Probar búsquedas: npm test', COLORS.cyan);
  } else if (nominatimStatus === 'running' && dbStatus === 'running') {
    logWarning('Nominatim está corriendo pero puede estar importando datos');
    console.log();
    log('📋 Ver progreso: npm run logs', COLORS.cyan);
    log('⏳ Espera 5-10 minutos para la primera importación', COLORS.cyan);
  } else {
    logError('Nominatim no está operativo');
    console.log();
    log('🔧 Soluciones:', COLORS.yellow);
    log('  1. Iniciar servicios: npm start');
    log('  2. Ver logs: npm run logs');
    log('  3. Reiniciar: npm restart');
    log('  4. Limpiar y reinstalar: npm run clean && npm run install');
  }
  console.log();
}

main().catch(error => {
  console.error();
  logError('Error inesperado:');
  console.error(error);
  process.exit(1);
});
