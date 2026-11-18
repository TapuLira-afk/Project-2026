import { API_URL, TEST_TYPE } from '../config/config.js';

export class ReportGenerator {
    /**
     * Genera un informe en formato Markdown.
     */
    static toMarkdown(data) {
        const m = data.metrics;
        const rootGroup = data.root_group;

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

        const formatBytes = (bytes) => {
            if (bytes < 1024) return `${bytes} B`;
            if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
            return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        };

        const testDurationSec = data.state?.testRunDurationMs
            ? (data.state.testRunDurationMs / 1000).toFixed(2) + 's'
            : 'N/A';

        let md = `# Informe de Prueba de Rendimiento - ${testDurationSec}\n\n`;
        md += `**Tipo de prueba:** ${TEST_TYPE}\n`;
        md += `**URL base:** ${API_URL}\n`;
        md += `**Fecha:** ${new Date().toISOString()}\n\n`;

        md += `## Resumen General\n`;
        md += `- **Duración total:** ${testDurationSec}\n`;
        md += `- **Iteraciones completadas:** ${totalIterations}\n`;
        md += `- **VUs máximos:** ${vusMax}\n`;
        md += `- **Peticiones totales:** ${totalRequests}\n`;
        md += `- **Tasa de fallos:** ${(failedRequests * 100).toFixed(2)}%\n`;
        md += `- **Checks exitosos:** ${(checksRate * 100).toFixed(2)}%\n`;
        md += `- **Duración media de iteración:** ${avgIterationDuration.toFixed(2)} ms\n\n`;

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
        md += `| Métrica | Umbral | Superado |\n`;
        md += `|---------|--------|----------|\n`;
        for (const [name, metric] of Object.entries(m)) {
            if (metric.thresholds) {
                for (const [tName, th] of Object.entries(metric.thresholds)) {
                    md += `| ${name} (${tName}) | ${th.threshold} | ${th.ok ? '✅ Sí' : '❌ No'} |\n`;
                }
            }
        }
        md += `\n`;

        md += `## Checks por Grupo\n`;
        if (rootGroup) {
            const processGroup = (group, depth = 0) => {
                if (group.checks && group.checks.length > 0) {
                    md += `${'  '.repeat(depth)}- **${group.name || 'Global'}**\n`;
                    group.checks.forEach((c) => {
                        const total = c.passes + c.fails;
                        const pct = total > 0 ? ((c.passes / total) * 100).toFixed(2) : '0.00';
                        md += `${'  '.repeat(depth + 1)}- ${c.name}: ${c.passes} / ${total} (${pct}%)\n`;
                    });
                }
                if (group.groups) {
                    group.groups.forEach((sub) => processGroup(sub, depth + 1));
                }
            };
            processGroup(rootGroup);
        }

        md += `\n---\n*Informe generado con K6 y ReportGenerator*`;
        return md;
    }

    /**
     * Genera un informe en formato CSV.
     */
    static toCSV(data) {
        const m = data.metrics;
        const headers = ['Metric', 'Value', 'Unit'];
        const rows = [];

        const addRow = (name, value, unit = '') => {
            rows.push([name, value, unit].join(','));
        };

        addRow('Total Requests', m.http_reqs?.values?.count || 0);
        addRow('Failed Requests Rate', (m.http_req_failed?.values?.rate || 0).toFixed(4));
        addRow('Avg Duration', (m.http_req_duration?.values?.avg || 0).toFixed(2), 'ms');
        addRow('P95 Duration', (m.http_req_duration?.values['p(95)'] || 0).toFixed(2), 'ms');
        addRow('P99 Duration', (m.http_req_duration?.values['p(99)'] || 0).toFixed(2), 'ms');
        addRow('Max Duration', (m.http_req_duration?.values?.max || 0).toFixed(2), 'ms');
        addRow('Checks Success Rate', (m.checks?.values?.rate || 0).toFixed(4));
        addRow('Iterations', m.iterations?.values?.count || 0);
        addRow('Avg Iteration Duration', (m.iteration_duration?.values?.avg || 0).toFixed(2), 'ms');
        addRow('Data Received', m.data_received?.values?.count || 0, 'bytes');
        addRow('Data Sent', m.data_sent?.values?.count || 0, 'bytes');
        addRow('Max VUs', m.vus_max?.values?.value || 0);
        addRow('Test Duration', data.state?.testRunDurationMs || 0, 'ms');

        return headers.join(',') + '\n' + rows.join('\n');
    }

    /**
     * Genera un informe en formato HTML.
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

        const thresholdsRows = Object.entries(m)
            .filter(([, v]) => v.thresholds)
            .flatMap(([name, metric]) =>
                Object.entries(metric.thresholds).map(
                    ([tName, t]) =>
                        `<tr><td>${name} (${tName})</td><td>${t.threshold}</td><td class="${t.ok ? 'success' : 'fail'}">${t.ok ? '✅' : '❌'}</td></tr>`
                )
            )
            .join('');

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
            <tr><td>Duración media iteración</td><td class="metric">${avgIterDuration.toFixed(2)} ms</td></tr>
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
            ${thresholdsRows}
        </table>

        <p><small>Generado el ${new Date().toLocaleString()}</small></p>
    </div>
</body>
</html>`;
    }
}