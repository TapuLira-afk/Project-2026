import http from 'k6/http';
import { check, sleep } from 'k6';
import { API_URL, TEST_TYPE, options as baseOptions } from '../config/config.js';
import { TestUtils } from '../lib/testUtils.js';
import { ReportGenerator } from '../lib/reportGenerator.js';

export const options = { ...baseOptions };

const checks = TestUtils.getChecksForTestType(TEST_TYPE);
const sleepTimes = TestUtils.getSleepTimes(TEST_TYPE);

const JSON_HEADERS = { 'Content-Type': 'application/json' };

// Estados válidos del dominio (según lo devuelto por la API real)
const STATUS_INITIAL = 'To Do';
const STATUS_FINAL = 'Done';

export default function test() {
    console.log(`Ejecutando test: ${TEST_TYPE}`);
    console.log(`API_URL usada: ${API_URL}`);

    // ─────────────────────────────────────────────
    // 1. GET /tasks  ->  equivale a getTasks()
    // ─────────────────────────────────────────────
    const getRes = http.get(`${API_URL}/tasks`, { name: '/tasks (GET)' });
    if (getRes.status === 0) {
        console.error(`No se pudo conectar a ${API_URL}/tasks: ${getRes.error}`);
    }
    check(getRes, checks.GET);
    sleep(sleepTimes[0]);

    // ─────────────────────────────────────────────
    // 2. POST /tasks  ->  equivale a createTask(task)
    //    El cliente NO envía id: lo genera la BD.
    //    Tampoco envía version: lo gestiona el backend.
    // ─────────────────────────────────────────────
    const newTask = {
        title: `task-${__VU}-${__ITER}`,
        description: 'creada por k6',
        status: STATUS_INITIAL,
    };
    const postRes = http.post(`${API_URL}/tasks`, JSON.stringify(newTask), {
        headers: JSON_HEADERS,
        name: '/tasks (POST)',
    });
    if (postRes.status === 0) {
        console.error(`POST falló a nivel de red: ${postRes.error}`);
    }
    check(postRes, checks.POST);

    // Leer id y version que el backend asignó (protegido con safeJson)
    const created = TestUtils.safeJson(postRes);
    if (!created || created.id == null) {
        console.warn(`POST no devolvió un recurso válido (status=${postRes.status}); se omite GET by id / PUT / DELETE`);
        sleep(sleepTimes[5] ?? 0.5);
        return;
    }
    sleep(sleepTimes[1]);

    // ─────────────────────────────────────────────
    // 3. GET /tasks/:id  ->  equivale a getTask(id)
    // ─────────────────────────────────────────────
    const getOneRes = http.get(`${API_URL}/tasks/${created.id}`, {
        name: '/tasks/:id (GET)',
    });
    check(getOneRes, checks.GET_BY_ID);
    sleep(sleepTimes[2]);

    // ─────────────────────────────────────────────
    // 4. PUT /tasks/:id  ->  equivale a updateTask(task)
    //    Envía If-Match con la version del POST.
    // ─────────────────────────────────────────────
    const updated = {
        ...created,
        title: `${created.title}-upd`,
        status: STATUS_FINAL,
    };
    const putHeaders = { ...JSON_HEADERS };
    if (created.version != null) {
        putHeaders['If-Match'] = `"${created.version}"`;
    }
    const putRes = http.put(`${API_URL}/tasks/${created.id}`, JSON.stringify(updated), {
        headers: putHeaders,
        name: '/tasks/:id (PUT)',
    });
    check(putRes, checks.PUT);

    // La BD incrementa la version -> refrescarla para el DELETE
    const updatedTask = TestUtils.safeJson(putRes) || updated;
    sleep(sleepTimes[3]);

    // ─────────────────────────────────────────────
    // 5. DELETE /tasks/:id  ->  equivale a deleteTask(task)
    //    Envía If-Match con la version del PUT.
    // ─────────────────────────────────────────────
    const delHeaders = {};
    if (updatedTask.version != null) {
        delHeaders['If-Match'] = `"${updatedTask.version}"`;
    }
    const delRes = http.del(`${API_URL}/tasks/${created.id}`, null, {
        headers: delHeaders,
        name: '/tasks/:id (DELETE)',
    });
    check(delRes, checks.DELETE);
    sleep(sleepTimes[4]);

    sleep(sleepTimes[5] ?? 0.5);
}

export function handleSummary(data) {
    const testType = TEST_TYPE || data.root_group?.name || 'unknown';
    const now = new Date().toISOString().replace(/[:.]/g, '-');
    const prefix = `target/report_${testType}_${now}`;
    return {
        [`${prefix}.md`]: ReportGenerator.toMarkdown(data),
        [`${prefix}.csv`]: ReportGenerator.toCSV(data),
        [`${prefix}.html`]: ReportGenerator.toHTML(data),
        'results.json': JSON.stringify(data, null, 2),
    };
}