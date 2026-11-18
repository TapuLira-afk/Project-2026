---
tags:
  - k6
  - guia
  - kubernetes
  - ci-cd
  - gitlab
  - gitlab-runner
  - pruebas-rendimiento
  - documentacion
fecha: 2026-07-22
notas:
---
---
## 📘 Guía de pruebas de rendimiento con Grafana K6

[Grafana k6](https://grafana.com/docs/k6/latest/) es una herramienta moderna de código abierto para pruebas de carga y rendimiento. Está desarrollada en Go, pero los scripts de prueba se escriben en **JavaScript**, lo que la hace accesible para cualquier equipo de desarrollo o QA.

### 🚀 Instalación

En Arch Linux y derivadas puedes usar el gestor de paquetes:

```bash
sudo pacman -S k6
# o con el asistente AUR
yay -S k6
```

Para otros sistemas operativos consulta la [documentación oficial](https://grafana.com/docs/k6/latest/get-started/installation/).

### 📁 Estructura recomendada del proyecto

Organiza tus pruebas siguiendo este esquema para mantener el código limpio y reutilizable:

```text
├── config
│   └── config.js          # Opciones globales y variables de entorno
├── lib
│   ├── reportGenerator.js # Generador de informes Markdown/CSV/HTML
│   └── testUtils.js       # Funciones de ayuda (umbrales, checks, sleeps)
├── package.json           # Scripts npm para ejecutar las pruebas
└── tests
    └── test.js            # Script principal de la prueba
```

---

## ⚙️ Archivo de configuración (`config/config.js`)

Centraliza las variables de entorno y las opciones de k6.  
Los valores pueden sobrescribirse al lanzar la prueba con `-e VARIABLE=valor`.

```javascript
// config/config.js

// ---- Variables de entorno (con valores por defecto) ----
// URL base de la API a probar
export const API_URL = __ENV.API_URL || 'http://taskboard.local/api';

// Tipo de test: smoke, load, stress, spike, soak...
export const TEST_TYPE = __ENV.TEST_TYPE || 'smoke';

// Número máximo de usuarios virtuales (VUs)
const VUS = parseInt(__ENV.VUS) || 5;

// Duración total de la prueba, como cadena (ej: '30s', '2m', '5m')
const DURATION_SEC = __ENV.DURATION_SEC || '30s';

// ---- Opciones de configuración de k6 ----
// Las stages se generan dinámicamente con TestUtils según el tipo de prueba
export const options = {
    // Escalado gradual de usuarios virtuales durante la duración indicada
    stages: TestUtils.stagesGenerator(DURATION_SEC, VUS),

    // Umbrales de éxito/fracaso que definen los criterios de aceptación
    thresholds: TestUtils.getThresholdsForTestType(TEST_TYPE),
};
```

**Comentario importante**: `TestUtils` es una clase auxiliar que debes implementar (o adaptar) con la lógica de generación de etapas y umbrales. Más abajo se muestra un ejemplo.

---

## 🧰 Clases de utilidad (`lib/testUtils.js` y `lib/reportGenerator.js`)

### 🔧 Ejemplo de `testUtils.js`

Define los escenarios de carga, los umbrales de rendimiento, los criterios de validación (`checks`) y los tiempos de espera entre peticiones, todo en función del tipo de prueba.

```javascript
// lib/testUtils.js

export class TestUtils {
    /**
     * Genera las stages de k6 en función de la duración y los VUs máximos.
     * Para pruebas sencillas (smoke) simplemente mantiene los VUs constantes.
     * Para otros tipos se puede implementar una rampa ascendente/descendente.
     *
     * @param {string} duration - Duración total (ej: '30s')
     * @param {number} vus - Usuarios virtuales objetivo
     * @returns {Array<{duration: string, target: number}>}
     */
    static stagesGenerator(duration, vus) {
        // Ejemplo simple: mantener VUs constantes durante toda la prueba
        return [
            { duration: duration, target: vus }
        ];
    }

    /**
     * Devuelve los thresholds según el tipo de prueba.
     * Los thresholds son límites que, de superarse, marcan la prueba como fallida.
     *
     * @param {string} testType - Tipo de test (smoke, load, etc.)
     * @returns {object}
     */
    static getThresholdsForTestType(testType) {
        const thresholds = {
            // Por defecto: 99% de las requests deben ser < 2000ms, <1% de fallos
            'http_req_duration': ['p(99)<2000'],
            'http_req_failed': ['rate<0.01']
        };

        // Umbrales más estrictos para pruebas de humo
        if (testType === 'smoke') {
            thresholds['http_req_duration'] = ['p(99)<500'];
            thresholds['http_req_failed'] = ['rate<0.01'];
        }
        return thresholds;
    }

    /**
     * Devuelve el objeto de checks (validaciones) para cada endpoint según el tipo de prueba.
     *
     * @param {string} testType
     * @returns {object} con propiedades GET, POST, PUT, DELETE, cada una un objeto de checks
     */
    static getChecksForTestType(testType) {
        // Ejemplo común: verificar código de estado y que el tiempo de respuesta sea razonable
        return {
            GET: {
                'status is 200': (r) => r.status === 200,
                'response time < 500ms': (r) => r.timings.duration < 500
            },
            POST: {
                'status is 201': (r) => r.status === 201,
                'response time < 800ms': (r) => r.timings.duration < 800
            },
            PUT: {
                'status is 200': (r) => r.status === 200,
                'response time < 800ms': (r) => r.timings.duration < 800
            },
            DELETE: {
                'status is 204': (r) => r.status === 204,
                'response time < 500ms': (r) => r.timings.duration < 500
            }
        };
    }

    /**
     * Devuelve un array con tiempos de sleep (en segundos) entre cada paso.
     * El índice 0 = después de GET, 1 = después de POST, etc.
     *
     * @param {string} testType
     * @returns {number[]}
     */
    static getSleepTimes(testType) {
        // Los sleeps simulan el tiempo de "pensamiento" del usuario
        return [1, 2, 1, 1, 1];  // personalizar según el tipo de prueba
    }
}
```

### 📊 Generador de informes (`lib/reportGenerator.js`)

Convierte los datos de salida de k6 (`handleSummary`) a formatos Markdown, CSV y HTML.  
Código original con comentarios añadidos:

```javascript
// lib/reportGenerator.js

import { API_URL, TEST_TYPE } from '../config/config.js';

export class ReportGenerator {
    /**
     * Genera un informe completo en Markdown.
     * @param {object} data - Datos completos de la prueba proporcionados por handleSummary.
     * @returns {string} Contenido Markdown.
     */
    static toMarkdown(data) {
        const m = data.metrics;
        const rootGroup = data.root_group;

        // Extraemos las métricas clave de forma segura
        const totalRequests = m.http_reqs?.values?.count || 0;
        const failedRequests = m.http_req_failed?.values?.rate || 0;
        const avgDuration = m.http_req_duration?.values?.avg || 0;
        const p95Duration = m.http_req_duration?.values['p(95)'] || 0;
        const p99Duration = m.http_req_duration?.values['p(99)'] || 0;
        const maxDuration = m.http_req_duration?.values?.max || 0;
        const checksRate = m.checks?.values?.rate || 0;
        const totalIterations = m.iterations?.values?.count || 0;
        const avgIterationDuration = m.iteration_duration?.values?.avg || 0;
        const dataReceived = m.data_received?.values?.count || 0;
        const dataSent = m.data_sent?.values?.count || 0;
        const vusMax = m.vus_max?.values?.value || 0;

        // Función auxiliar para formatear bytes de forma legible
        const formatBytes = (bytes) => {
            if (bytes < 1024) return `${bytes} B`;
            if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
            return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        };

        // Construcción del documento Markdown
        let md = `# Informe de Prueba de Rendimiento - ${data.state.testRunDurationMs ? (data.state.testRunDurationMs / 1000).toFixed(2) + 's' : 'N/A'}\n\n`;
        md += `**Tipo de prueba:** ${TEST_TYPE}\n`;
        md += `**URL base:** ${API_URL}\n`;
        md += `**Fecha:** ${new Date().toISOString()}\n\n`;

        md += `## Resumen General\n`;
        md += `- **Duración total:** ${data.state.testRunDurationMs ? (data.state.testRunDurationMs / 1000).toFixed(2) + 's' : 'N/A'}\n`;
        md += `- **Iteraciones completadas:** ${totalIterations}\n`;
        md += `- **VUs máximos:** ${vusMax}\n`;
        md += `- **Peticiones totales:** ${totalRequests}\n`;
        md += `- **Tasa de fallos:** ${(failedRequests * 100).toFixed(2)}%\n`;
        md += `- **Checks exitosos:** ${(checksRate * 100).toFixed(2)}%\n\n`;

        md += `## Tiempos de Respuesta (ms)\n`;
        md += `| Métrica | Valor |\n`;
        md += `|---------|-------|\n`;
        md += `| Promedio | ${avgDuration.toFixed(2)} |\n`;
        md += `| P95 | ${p95Duration.toFixed(2)} |\n`;
        md += `| P99 | ${p99Duration.toFixed(2)} |\n`;
        md += `| Máximo | ${maxDuration.toFixed(2)} |\n\n`;

        md += `## Transferencia de Datos\n`;
        md += `- **Recibidos:** ${formatBytes(dataReceived)}\n`;
        md += `- **Enviados:** ${formatBytes(dataSent)}\n\n`;

        md += `## Umbrales (Thresholds)\n`;
        if (m.http_req_duration?.thresholds) {
            md += `| Métrica | Umbral | Superado |\n`;
            md += `|---------|--------|----------|\n`;
            for (const [name, th] of Object.entries(m.http_req_duration.thresholds)) {
                md += `| ${name} | ${th.threshold} | ${th.ok ? 'Sí' : 'No'} |\n`;
            }
        }
        if (m.http_req_failed?.thresholds) {
            for (const [name, th] of Object.entries(m.http_req_failed.thresholds)) {
                md += `| ${name} | ${th.threshold} | ${th.ok ? 'Sí' : 'No'} |\n`;
            }
        }
        if (m.checks?.thresholds) {
            for (const [name, th] of Object.entries(m.checks.thresholds)) {
                md += `| ${name} | ${th.threshold} | ${th.ok ? 'Sí' : 'No'} |\n`;
            }
        }
        md += `\n`;

        // Sección de checks por grupo (recorrido recursivo)
        md += `## Checks por Grupo\n`;
        if (rootGroup) {
            function processGroup(group, depth = 0) {
                if (group.checks && group.checks.length > 0) {
                    md += `${'  '.repeat(depth)}- **${group.name || 'Global'}**\n`;
                    group.checks.forEach(c => {
                        md += `${'  '.repeat(depth + 1)}- ${c.name}: ${c.passes} / ${c.fails + c.passes} (${((c.passes / (c.passes + c.fails)) * 100).toFixed(2)}%)\n`;
                    });
                }
                if (group.groups) {
                    group.groups.forEach(sub => processGroup(sub, depth + 1));
                }
            }
            processGroup(rootGroup);
        }

        md += `\n---\n*Informe generado con K6 y ReportGenerator*`;
        return md;
    }

    /**
     * Genera un informe CSV con las métricas principales.
     * @param {object} data - Datos completos de la prueba.
     * @returns {string} CSV con cabecera y una fila por métrica.
     */
    static toCSV(data) {
        const m = data.metrics;
        const headers = ['Metric', 'Value', 'Unit'];
        const rows = [];

        // Función de ayuda para añadir filas
        const addRow = (name, value, unit = '') => {
            rows.push([name, value, unit].join(','));
        };

        addRow('Total Requests', m.http_reqs?.values?.count || 0);
        addRow('Failed Requests Rate', (m.http_req_failed?.values?.rate || 0).toFixed(4));
        addRow('Avg Duration (ms)', (m.http_req_duration?.values?.avg || 0).toFixed(2), 'ms');
        addRow('P95 Duration (ms)', (m.http_req_duration?.values['p(95)'] || 0).toFixed(2), 'ms');
        addRow('P99 Duration (ms)', (m.http_req_duration?.values['p(99)'] || 0).toFixed(2), 'ms');
        addRow('Max Duration (ms)', (m.http_req_duration?.values?.max || 0).toFixed(2), 'ms');
        addRow('Checks Success Rate', (m.checks?.values?.rate || 0).toFixed(4));
        addRow('Iterations', m.iterations?.values?.count || 0);
        addRow('Avg Iteration Duration (ms)', (m.iteration_duration?.values?.avg || 0).toFixed(2), 'ms');
        addRow('Data Received (bytes)', m.data_received?.values?.count || 0, 'bytes');
        addRow('Data Sent (bytes)', m.data_sent?.values?.count || 0, 'bytes');
        addRow('Max VUs', m.vus_max?.values?.value || 0);
        addRow('Test Duration (ms)', data.state?.testRunDurationMs || 0, 'ms');

        return headers.join(',') + '\n' + rows.join('\n');
    }

    /**
     * Genera un informe HTML con estilos básicos incrustados.
     * @param {object} data - Datos completos de la prueba.
     * @returns {string} Documento HTML completo.
     */
    static toHTML(data) {
        const m = data.metrics;
        const totalRequests = m.http_reqs?.values?.count || 0;
        const failedRate = (m.http_req_failed?.values?.rate || 0) * 100;
        const avgDuration = m.http_req_duration?.values?.avg || 0;
        const p95Duration = m.http_req_duration?.values['p(95)'] || 0;
        const p99Duration = m.http_req_duration?.values['p(99)'] || 0;
        const maxDuration = m.http_req_duration?.values?.max || 0;
        const checksRate = (m.checks?.values?.rate || 0) * 100;
        const iterations = m.iterations?.values?.count || 0;
        const avgIterDuration = m.iteration_duration?.values?.avg || 0;
        const dataRec = m.data_received?.values?.count || 0;
        const dataSent = m.data_sent?.values?.count || 0;
        const vusMax = m.vus_max?.values?.value || 0;
        const testDuration = data.state?.testRunDurationMs || 0;

        const formatBytes = (bytes) => {
            if (bytes < 1024) return `${bytes} B`;
            if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
            return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        };

        return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Informe de Prueba K6 - ${TEST_TYPE}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 2rem; background: #f5f5f5; }
        .container { max-width: 800px; margin: auto; background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #333; border-bottom: 2px solid #6c5ce7; padding-bottom: 0.5rem; }
        h2 { color: #6c5ce7; margin-top: 2rem; }
        table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
        th, td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #6c5ce7; color: white; }
        .success { color: green; font-weight: bold; }
        .fail { color: red; font-weight: bold; }
        .metric { font-family: monospace; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Informe de Prueba K6 - ${TEST_TYPE}</h1>
        <p><strong>URL base:</strong> ${API_URL}</p>
        <p><strong>Duración:</strong> ${(testDuration / 1000).toFixed(2)}s</p>

        <h2>Resumen General</h2>
        <table>
            <tr><th>Métrica</th><th>Valor</th></tr>
            <tr><td>Iteraciones</td><td>${iterations}</td></tr>
            <tr><td>VUs máximos</td><td>${vusMax}</td></tr>
            <tr><td>Peticiones totales</td><td>${totalRequests}</td></tr>
            <tr><td>Tasa de fallos</td><td class="${failedRate > 1 ? 'fail' : 'success'}">${failedRate.toFixed(2)}%</td></tr>
            <tr><td>Checks exitosos</td><td class="${checksRate > 95 ? 'success' : 'fail'}">${checksRate.toFixed(2)}%</td></tr>
        </table>

        <h2>Tiempos de Respuesta (ms)</h2>
        <table>
            <tr><th>Métrica</th><th>Valor</th></tr>
            <tr><td>Promedio</td><td class="metric">${avgDuration.toFixed(2)}</td></tr>
            <tr><td>P95</td><td class="metric">${p95Duration.toFixed(2)}</td></tr>
            <tr><td>P99</td><td class="metric">${p99Duration.toFixed(2)}</td></tr>
            <tr><td>Máximo</td><td class="metric">${maxDuration.toFixed(2)}</td></tr>
        </table>

        <h2>Transferencia de Datos</h2>
        <table>
            <tr><th>Dirección</th><th>Cantidad</th></tr>
            <tr><td>Recibidos</td><td>${formatBytes(dataRec)}</td></tr>
            <tr><td>Enviados</td><td>${formatBytes(dataSent)}</td></tr>
        </table>

        <h2>Umbrales</h2>
        <table>
            <tr><th>Métrica</th><th>Umbral</th><th>Resultado</th></tr>
            ${Object.entries(m).filter(([_, v]) => v.thresholds).map(([name, metric]) =>
                Object.entries(metric.thresholds).map(([tName, t]) =>
                    `<tr><td>${name} (${tName})</td><td>${t.threshold}</td><td class="${t.ok ? 'success' : 'fail'}">${t.ok ? '✅' : '❌'}</td></tr>`
                ).join('')
            ).join('')}
        </table>

        <p><small>Generado el ${new Date().toLocaleString()}</small></p>
    </div>
</body>
</html>`;
    }
}
```

---

## 🧪 Script de prueba dinámico (`tests/test.js`)

Este script ejecuta un flujo CRUD completo (GET → POST → PUT → DELETE) usando los parámetros dinámicos según el tipo de prueba.

```javascript
// tests/test.js

// Importaciones necesarias
import http from 'k6/http';
import { check, sleep } from 'k6';
import { API_URL, options as baseOptions, TEST_TYPE } from '../config/config.js';
import { TestUtils } from '../lib/testUtils.js';
import { ReportGenerator } from '../lib/reportGenerator.js';

// Opciones de la prueba (stages y thresholds) desde la configuración
export const options = { ...baseOptions };

// Obtenemos los checks y los tiempos de espera según el tipo de test
const checks = TestUtils.getChecksForTestType(TEST_TYPE);
const sleepTimes = TestUtils.getSleepTimes(TEST_TYPE);

// Función principal que se ejecuta por cada VU en cada iteración
export default function () {
    console.log(`Ejecutando test: ${TEST_TYPE}`);

    // 1. GET – Obtener lista de tareas
    const getRes = http.get(`${API_URL}/tasks`, { name: '/tasks (GET)' });
    check(getRes, checks.GET);               // Validamos la respuesta
    sleep(sleepTimes[0]);                    // Simulamos pausa de usuario

    // 2. POST – Crear una nueva tarea
    const payload = JSON.stringify({ title: 'test', description: 'test', status: 'Done' });
    const postRes = http.post(`${API_URL}/tasks`, payload, {
        headers: { 'Content-Type': 'application/json' },
        name: '/tasks (POST)',               // Nombre descriptivo para las métricas
    });
    check(postRes, checks.POST);

    let createdId = null;
    try {
        // Guardamos el ID del recurso creado para las operaciones siguientes
        createdId = postRes.json().id;
    } catch (e) {
        console.error('Error obteniendo ID del POST');
    }
    sleep(sleepTimes[1]);

    if (createdId) {
        // 3. PUT – Actualizar la tarea recién creada
        const putRes = http.put(`${API_URL}/tasks/${createdId}`, payload, {
            headers: { 'Content-Type': 'application/json' },
            name: '/tasks/:id (PUT)',
        });
        check(putRes, checks.PUT);
        sleep(sleepTimes[2]);

        // 4. DELETE – Eliminar la tarea
        const delRes = http.del(`${API_URL}/tasks/${createdId}`, null, {
            name: '/tasks/:id (DELETE)',
        });
        check(delRes, checks.DELETE);
        sleep(sleepTimes[3]);
    }

    sleep(sleepTimes[4]);   // Pausa adicional al final de la iteración
}

/**
 * handleSummary se ejecuta al finalizar la prueba y permite
 * generar informes personalizados en múltiples formatos.
 */
export function handleSummary(data) {
    // Determinamos el tipo de test (por si se ha definido en otro lugar)
    const testType = TEST_TYPE || data.root_group?.name || 'unknown';

    // Marcamos la fecha/hora para los nombres de archivo (sin caracteres problemáticos)
    const now = new Date().toISOString().replace(/[:.]/g, '-');
    const prefix = `target/report_${testType}_${now}`;  // La carpeta target debe existir

    return {
        // Genera informes en los tres formatos, más el JSON crudo
        [`${prefix}.md`]:  ReportGenerator.toMarkdown(data),
        [`${prefix}.csv`]: ReportGenerator.toCSV(data),
        [`${prefix}.html`]: ReportGenerator.toHTML(data),
        'results.json': JSON.stringify(data, null, 2),   // Respuesta completa en bruto
    };
}
```

---

## 📦 Archivo `package.json`

Los scripts definidos aquí facilitan la ejecución de diferentes escenarios de prueba con un solo comando.

```json
{
    "name": "k6-performance-tests",
    "version": "1.0.0",
    "description": "Suite de pruebas de rendimiento con K6",
    "scripts": {
        "test:smoke": "mkdir -p target && echo '  Smoke Test  ' && k6 run -e TEST_TYPE=smoke -e VUS=5 -e DURATION_SEC=30s tests/test.js",
        "test:load": "mkdir -p target && echo '  Load Test  ' && k6 run -e TEST_TYPE=load -e VUS=50 -e DURATION_SEC=2m tests/test.js",
        "test:stress": "mkdir -p target && echo '  Stress Test  ' && k6 run -e TEST_TYPE=stress -e VUS=200 -e DURATION_SEC=5m tests/test.js",
        "test:spike": "mkdir -p target && echo '  Spike Test  ' && k6 run -e TEST_TYPE=spike -e VUS=500 -e DURATION_SEC=10s tests/test.js",
        "test:soak": "mkdir -p target && echo '  Soak Test  ' && k6 run -e TEST_TYPE=soak -e VUS=30 -e DURATION_SEC=30m tests/test.js",
        "test:all": "npm run test:smoke && npm run test:load && npm run test:stress && npm run test:spike && npm run test:soak",
        "clean": "rm -rf target"
    },
    "devDependencies": {
        "k6": "^0.49.0",
        "k6-reporter": "^2.2.0"
    }
}
```

**Explicación de los scripts:**
- `test:smoke` – Prueba de humo con 5 VUs durante 30s para validar la funcionalidad básica.
- `test:load` – Prueba de carga con 50 VUs durante 2 minutos.
- `test:stress` – Prueba de estrés con 200 VUs durante 5 minutos.
- `test:spike` – Prueba de pico (spike) con 500 VUs durante solo 10s, para ver reacción a tráfico repentino.
- `test:soak` – Prueba de resistencia (soak) con 30 VUs durante 30 minutos.
- `test:all` – Ejecuta todas las pruebas secuencialmente.
- `clean` – Borra la carpeta `target` con los informes generados.

---

## ▶️ Comandos de ejecución

Para lanzar cualquiera de las pruebas definidas, usa:

```bash
# Prueba de humo
npm run test:smoke

# Prueba de carga
npm run test:load

# Prueba de estrés
npm run test:stress

# Prueba de pico
npm run test:spike

# Prueba de resistencia
npm run test:soak

# Ejecutar todas las pruebas en orden
npm run test:all

# Limpiar informes anteriores
npm run clean
```

Los resultados se generarán automáticamente en la carpeta `target/` con nombres como `report_smoke_2026-07-22T10-30-00-000Z.md`, `.csv` y `.html`. Además, el archivo `results.json` contendrá la salida cruda de k6 por si necesitas procesarla con otras herramientas.

---
## Integración con Kubernetes y GitLab CI/CD

Esta guía describe el proceso completo para ejecutar pruebas de carga con k6 dentro de un pipeline de GitLab, utilizando un **GitLab Runner** desplegado en un clúster **Kubernetes** (por ejemplo, K3s). Incluye la configuración del runner, la definición del pipeline, la gestión de artefactos y la solución de problemas frecuentes.

### Prerrequisitos

- **Clúster Kubernetes** en funcionamiento (K3s, minikube, EKS…).
- **Helm v3.8+** instalado localmente y configurado para acceder al clúster.
- **GitLab** (autoalojado o GitLab.com) con un proyecto y un **token de registro** para el runner.
- **Repositorio** con el código de la aplicación y los scripts de k6 (estructura recomendada en la sección anterior).
- **kubectl** configurado para interactuar con tu clúster.

---

## 1. Instalación del GitLab Runner con ejecutor Kubernetes

Utilizaremos el chart oficial de Helm para desplegar un runner que ejecutará los jobs en pods efímeros dentro del clúster.

### 1.1 Añadir el repositorio Helm

```bash
helm repo add gitlab https://charts.gitlab.io
helm repo update
```

### 1.2 Crear el archivo `values.yaml` para el runner

Define la conexión con tu GitLab, los recursos asignados a los pods y la política de DNS. Los comentarios explican cada campo.

```yaml
# values.yaml
# URL de tu instancia de GitLab (ajusta si es autoalojado)
gitlabUrl: "https://gitlab.com"
# Token de registro obtenido en: Settings > CI/CD > Runners de tu proyecto/grupo
runnerToken: "TU_TOKEN_DE_REGISTRO"

# Habilita los permisos RBAC necesarios para crear pods
rbac:
  create: true

# Número máximo de jobs concurrentes que este runner puede ejecutar
concurrent: 10

runners:
  # Configuración en formato TOML inyectada dentro del runner
  config: |
    [[runners]]
      name = "kubernetes-runner"
      executor = "kubernetes"
      [runners.kubernetes]
        # Namespace donde se crearán los pods de ejecución
        namespace = "gitlab-runner"
        # Imagen por defecto si el job no especifica una
        image = "alpine:latest"
        # Recursos de CPU/Memoria para cada job (ajústalos a tu capacidad)
        cpu_request = "100m"
        cpu_limit = "200m"
        memory_request = "256Mi"
        memory_limit = "512Mi"
        # Política de DNS: ClusterFirst para resolver servicios internos del clúster
        dns_policy = "ClusterFirst"
```

### 1.3 Desplegar el runner con Helm

```bash
# Crear el namespace para el runner (si no existe)
kubectl create namespace gitlab-runner

# Instalar/actualizar el runner usando el archivo values.yaml
helm install gitlab-runner -f values.yaml gitlab/gitlab-runner --namespace gitlab-runner
```

### 1.4 Verificar que el runner está activo

```bash
kubectl get pods -n gitlab-runner
```

Deberías ver al menos un pod con nombre `gitlab-runner-xxxxx` en estado `Running`. Además, en la interfaz de GitLab, en **Settings > CI/CD > Runners**, aparecerá un runner con el nombre que hayas definido y una etiqueta verde.

---

## 2. Configuración del pipeline en `.gitlab-ci.yml`

A continuación se muestra un pipeline de ejemplo que ejecuta una prueba de humo (smoke) con k6 contra una API desplegada en el mismo clúster. Los comentarios explican cada bloque.

```yaml
# .gitlab-ci.yml

# Definición de etapas del pipeline
stages:
  - test
  # - build, deploy, etc.

# Variables globales que estarán disponibles en todos los jobs
variables:
  # Versión de la imagen de k6 a utilizar
  K6_IMAGE: grafana/k6:latest

# -------------------------------------------------------------------
# Job: prueba de humo (smoke test) con k6
# -------------------------------------------------------------------
k6:smoke:
  stage: test
  # Usamos la imagen oficial de k6. "entrypoint: [""]" evita
  # que se ejecute el entrypoint por defecto y permite usar nuestro script.
  image:
    name: $K6_IMAGE
    entrypoint: [""]
  variables:
    # URL de la API bajo prueba. Debe ser accesible desde los pods del runner.
    # Si tu aplicación expone un Service en el clúster:
    API_URL: "http://backend-service.default.svc.cluster.local:8080/api"
    # O si utilizas NodePort / Ingress, por ejemplo:
    # API_URL: "http://192.168.1.110:32501/api"
  script:
    # Preparamos los directorios para los informes
    - mkdir -p k6-tests/target
    - mkdir -p target
    # Mensaje informativo
    - echo "Iniciando smoke test contra $API_URL"
    # Ejecutamos k6 pasando las variables de entorno necesarias.
    # El script test.js debe estar en la ruta k6-tests/tests/ (ajusta según tu estructura)
    - k6 run -e TEST_TYPE=smoke -e VUS=5 -e DURATION_SEC=30s -e API_URL=$API_URL k6-tests/tests/test.js
  artifacts:
    # Los informes de rendimiento se publicarán como artefactos del pipeline
    reports:
      # GitLab puede interpretar este reporte en su panel de Performance
      load_performance: results.json
    paths:
      - results.json                 # JSON crudo de resultados
      - k6-tests/target/**/*         # Informes generados por handleSummary (MD, CSV, HTML)
    expire_in: 1 week                # Conservación de los artefactos
  rules:
    # Ejecutar este job solo en la rama principal (main/master)
    - if: $CI_COMMIT_BRANCH == "main"

# Puedes agregar más jobs para otros tipos de prueba (load, stress, etc.)
# usando variables diferentes.
```

### 2.1 Notas sobre la conectividad de red

- Si la API está dentro del mismo clúster, usa su **nombre DNS interno** (formato: `<servicio>.<namespace>.svc.cluster.local`). Por ejemplo: `backend-service.default.svc.cluster.local:8080`.
- Si la API está expuesta mediante **NodePort** o **Ingress**, utiliza la IP del nodo y el puerto correspondiente. Verifica que el pod del runner pueda alcanzar esa IP (por defecto, los pods en K3s pueden salir a la red del nodo).

---
## 3. Comandos de diagnóstico útiles

| Acción                                 | Comando                                                                                                         |
|----------------------------------------|-----------------------------------------------------------------------------------------------------------------|
| Ver estado del runner                  | `kubectl get pods -n gitlab-runner`                                                                             |
| Seguir los logs del runner             | `kubectl logs -f -n gitlab-runner deployment/gitlab-runner`                                                     |
| Inspeccionar un job fallido            | `kubectl logs -n gitlab-runner <nombre-del-pod-del-job>` (los pods de jobs se borran al terminar, actúa rápido) |
| Probar DNS interno                     | `kubectl run test-dns --image=busybox -it --rm --restart=Never -- nslookup backend-service.default.svc.cluster.local` |
| Exponer un servicio como NodePort      | `kubectl patch svc backend-service -p '{"spec":{"type":"NodePort"}}'`                                            |
| Ver consumo de recursos del clúster    | `kubectl top nodes`                                                                                             |
| Ejecutar un shell en un pod de k6      | En el job, añadir `- sleep 3600` y luego `kubectl exec -it <pod> -- /bin/sh`                                    |

---
