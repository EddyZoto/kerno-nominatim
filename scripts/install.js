#!/usr/bin/env node

const { spawn, exec } = require('child_process');
const os = require('os');
const path = require('path');
const { promisify } = require('util');
const execAsync = promisify(exec);

const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = '') {
  console.log(`${color}${message}${COLORS.reset}`);
}

function logStep(step, total, message) {
  log(`\n[${step}/${total}] ${message}`, COLORS.cyan + COLORS.bright);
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
  log(`ℹ️  ${message}`, COLORS.blue);
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkDocker() {
  try {
    await execAsync('docker --version');
    return true;
  } catch {
    return false;
  }
}

async function checkDockerRunning() {
  try {
    await execAsync('docker info');
    return true;
  } catch {
    return false;
  }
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
    return null;
  }
}

async function checkNominatimEndpoint() {
  try {
    await execAsync('curl -f http://localhost:5002/status');
    return true;
  } catch {
    return false;
  }
}

async function getContainerLogs(containerName, lines = 10) {
  try {
    const { stdout } = await execAsync(`docker logs ${containerName} --tail ${lines}`);
    return stdout;
  } catch {
    return '';
  }
}

async function waitForContainer(containerName, maxWaitMinutes = 30) {
  const maxWaitMs = maxWaitMinutes * 60 * 1000;
  const startTime = Date.now();
  const checkInterval = 10000; // 10 segundos

  logInfo(`Esperando a que ${containerName} esté listo...`);
  logInfo(`Tiempo máximo de espera: ${maxWaitMinutes} minutos`);

  while (Date.now() - startTime < maxWaitMs) {
    const status = await checkContainerStatus(containerName);
    
    if (status === 'running') {
      const health = await checkContainerHealth(containerName);
      
      if (health === 'healthy' || health === 'none' || health === null) {
        return true;
      }
      
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      process.stdout.write(`\r⏳ Esperando... ${elapsed}s (Estado: ${health || 'iniciando'})    `);
    } else if (status === 'exited') {
      return false;
    }

    await sleep(checkInterval);
  }

  return false;
}

async function main() {
  console.clear();
  log('========================================', COLORS.bright);
  log('  KERNO NOMINATIM - INSTALACIÓN', COLORS.bright);
  log('========================================', COLORS.bright);
  console.log();

  const platform = os.platform();
  logInfo(`Sistema operativo: ${platform}`);
  console.log();

  // Paso 1: Verificar Docker
  logStep(1, 5, 'Verificando Docker Desktop...');
  
  const dockerInstalled = await checkDocker();
  if (!dockerInstalled) {
    logError('Docker no está instalado');
    console.log();
    log('SOLUCIÓN:', COLORS.yellow);
    log('1. Instala Docker Desktop desde: https://www.docker.com/products/docker-desktop');
    log('2. Reinicia tu computadora después de instalar');
    log('3. Vuelve a ejecutar: npm run install');
    process.exit(1);
  }
  logSuccess('Docker está instalado');

  const dockerRunning = await checkDockerRunning();
  if (!dockerRunning) {
    logError('Docker Desktop no está corriendo');
    console.log();
    log('SOLUCIÓN:', COLORS.yellow);
    log('1. Abre Docker Desktop desde el menú de inicio');
    log('2. Espera a que aparezca "Docker Desktop is running"');
    log('3. Vuelve a ejecutar: npm run install');
    process.exit(1);
  }
  logSuccess('Docker Desktop está corriendo');

  // Paso 2: Iniciar contenedores
  logStep(2, 5, 'Iniciando contenedores...');
  logInfo('Puerto: 5002');
  logInfo('Datos: Bolivia (~162 MB)');
  logWarning('Primera vez: 5-10 minutos para descargar e importar datos');
  console.log();

  try {
    await execAsync('docker-compose up -d');
    logSuccess('Contenedores iniciados');
  } catch (error) {
    logError('Error al iniciar contenedores');
    console.log();
    log(error.message, COLORS.red);
    process.exit(1);
  }

  // Paso 3: Validar PostgreSQL
  logStep(3, 5, 'Validando PostgreSQL...');
  
  const dbReady = await waitForContainer('kerno-nominatim-db', 2);
  if (!dbReady) {
    logError('PostgreSQL no se inició correctamente');
    console.log();
    logInfo('Logs de PostgreSQL:');
    const logs = await getContainerLogs('kerno-nominatim-db', 20);
    console.log(logs);
    process.exit(1);
  }
  console.log(); // Nueva línea después del progreso
  logSuccess('PostgreSQL está activo y saludable');

  // Paso 4: Validar Nominatim
  logStep(4, 5, 'Validando Nominatim (esto puede tomar varios minutos)...');
  logInfo('Descargando mapa de Bolivia...');
  logInfo('Importando datos a PostgreSQL...');
  logInfo('Configurando índices y búsqueda...');
  console.log();

  const nominatimReady = await waitForContainer('kerno-nominatim', 30);
  if (!nominatimReady) {
    logError('Nominatim no se inició correctamente');
    console.log();
    logInfo('Últimas líneas del log:');
    const logs = await getContainerLogs('kerno-nominatim', 30);
    console.log(logs);
    console.log();
    logWarning('Si la importación está en progreso, espera unos minutos más');
    logInfo('Puedes monitorear el progreso con: npm run logs');
    process.exit(1);
  }
  console.log(); // Nueva línea después del progreso
  logSuccess('Nominatim está activo');

  // Paso 5: Validar endpoint
  logStep(5, 5, 'Validando servicios...');
  
  // Esperar un poco más para que Apache esté listo
  await sleep(5000);
  
  let endpointReady = false;
  for (let i = 0; i < 6; i++) {
    endpointReady = await checkNominatimEndpoint();
    if (endpointReady) break;
    await sleep(5000);
  }

  if (!endpointReady) {
    logWarning('El endpoint /status no responde aún');
    logInfo('Esto es normal si la importación acaba de terminar');
    logInfo('Espera 1-2 minutos y prueba: npm test');
  } else {
    logSuccess('Endpoint /status responde correctamente');
  }

  // Validar que existen datos
  try {
    const { stdout } = await execAsync('docker exec kerno-nominatim-db psql -U nominatim -d nominatim -c "SELECT COUNT(*) FROM placex;" -t');
    const count = parseInt(stdout.trim());
    
    if (count > 0) {
      logSuccess(`Base de datos contiene ${count.toLocaleString()} lugares`);
    } else {
      logWarning('La base de datos está vacía, la importación puede estar en progreso');
      logInfo('Monitorea con: npm run logs');
    }
  } catch {
    logWarning('No se pudo verificar los datos en la base de datos');
  }

  // Resumen final
  console.log();
  log('========================================', COLORS.green + COLORS.bright);
  log('  ✅ NOMINATIM LISTO', COLORS.green + COLORS.bright);
  log('========================================', COLORS.green + COLORS.bright);
  console.log();
  
  log('📡 Servicio disponible en: http://localhost:5002', COLORS.cyan);
  log('📊 Estado de contenedores: docker-compose ps', COLORS.cyan);
  log('📋 Ver logs: npm run logs', COLORS.cyan);
  log('🧪 Probar servicio: npm test', COLORS.cyan);
  console.log();
  
  log('Comandos disponibles:', COLORS.bright);
  log('  npm start     - Iniciar servicio');
  log('  npm stop      - Detener servicio');
  log('  npm restart   - Reiniciar servicio');
  log('  npm run logs  - Ver logs en tiempo real');
  log('  npm test      - Probar búsquedas');
  log('  npm run clean - Limpiar datos (si hay problemas)');
  console.log();

  if (!endpointReady) {
    logWarning('NOTA: Si el servicio no responde, espera 1-2 minutos más');
    logInfo('La importación puede estar finalizando en segundo plano');
  }
}

main().catch(error => {
  console.error();
  logError('Error inesperado:');
  console.error(error);
  process.exit(1);
});