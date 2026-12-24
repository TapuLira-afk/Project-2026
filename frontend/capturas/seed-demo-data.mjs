// Inserta los datos de demo de TaskBoard con fechas relativas al día de ejecución.
//
// F18 (crítica /impeccable): los datos de ejemplo estaban fijados en fechas
// absolutas del pasado y 6/9 tareas salían vencidas — el tablero «sonaba a
// alarma» en el primer contacto y las fechas no correspondían a «hoy». Este
// seed recalcula todas las fechas como «hoy ± N días» y deja una mezcla sana:
// 2 tareas vencidas (−2 y −14 días) y 2 tareas sin fecha límite.
//
// El dataset reproduce las 9 tarjetas del fixture original
// (capturas/shots/01-board.png), restauradas por OCR y con la ortografía
// corregida. Se conserva «Tests de k6» porque capture-main.mjs busca «k6».
//
// Uso (anfitrión):   API_URL=http://localhost:4201 node capturas/seed-demo-data.mjs
// Uso (contenedor):  docker compose exec playwright \
//                      sh -c 'API_URL=http://backend:8080 node capturas/seed-demo-data.mjs'
// API_URL por defecto: http://localhost:4201
//
// El script es idempotente: primero borra las tareas existentes (borrado
// suave vía API, que exige el ETag de la versión) y después inserta el
// dataset, de modo que ejecutarlo varias veces deja siempre el mismo estado.

const API = process.env.API_URL || 'http://localhost:4201';

// Dataset de demo restaurado del fixture 01-board.png.
// dueInDays: desplazamiento en días respecto a «hoy»; null = sin fecha límite.
const TASKS = [
  { title: 'Revisar PR #42',    description: 'Review del merge request',      status: 'To Do',       tags: ['codigo'],              dueInDays: 1 },
  { title: 'Actualizar README', description: 'Documentar endpoints nuevos',   status: 'To Do',       tags: ['docs'],                dueInDays: 3 },
  { title: 'Diseñar logotipo',  description: 'Banner para la demo',           status: 'To Do',       tags: ['diseño'],              dueInDays: null },
  { title: 'Grabar demo video', description: 'Tarea creada desde curl',       status: 'To Do',       tags: [],                      dueInDays: 7 },
  { title: 'Preparar demo',     description: 'Grabar la demo del video',      status: 'In Progress', tags: ['demo', 'urgente'],     dueInDays: -2 },
  { title: 'Tests de k6',       description: 'Ejecutar smoke y load',         status: 'In Progress', tags: ['test', 'rendimiento'], dueInDays: 2 },
  { title: 'Deploy a k3s',      description: 'Aplicar manifiestos con Flux',  status: 'Done',        tags: ['devops'],              dueInDays: -14 },
  { title: 'Corregir ETag 412', description: 'Manejar conflictos de versión', status: 'Done',        tags: ['bug'],                 dueInDays: null },
  { title: 'Configurar Flux',   description: 'GitOps en el cluster',          status: 'Done',        tags: ['gitops'],              dueInDays: 5 },
];

async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`${method} ${path} → ${res.status} ${detail}`);
  }
  return res.status === 204 ? null : res.json();
}

// Fecha local de «hoy ± N días» en formato ISO (yyyy-mm-dd), sin el desfase
// UTC que introduciría toISOString().
function dayOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// 1) Vaciar el historial: el fixture original (06-history) se capturó con el
//    historial a cero («0 registros») porque los datos de demo se insertan
//    por API y la UI solo registra historial al operar manualmente. Vaciarlo
//    mantiene el seed idempotente y fiel al fixture: las entradas antiguas
//    de pruebas no deben aparecer en las capturas.
await api('/api/history', { method: 'DELETE' });
console.log('Historial vaciado');

// 2) Vaciar el tablero: borrado suave de todas las tareas existentes.
//    El DELETE exige el ETag con la versión actual de la tarea.
const existing = await api('/api/tasks');
for (const task of existing) {
  await api(`/api/tasks/${task.id}`, {
    method: 'DELETE',
    headers: { 'If-Match': `"${task.version}"` },
  });
}
console.log(`Tareas eliminadas: ${existing.length}`);

// 3) Etiquetas: crear/asegurar las del seed y descartar las que queden sin
//    usar (mejor esfuerzo: si alguna no se puede borrar por FK, se ignora).
const tagNames = [...new Set(TASKS.flatMap(t => t.tags))];
const tagsByName = {};
for (const name of tagNames) {
  tagsByName[name] = await api('/api/tags/get-or-create', { method: 'POST', body: { name } });
}

const keptTags = new Set(tagNames);
const allTags = await api('/api/tags');
for (const tag of allTags) {
  if (keptTags.has(tag.name)) continue;
  try {
    await api(`/api/tags/${tag.id}`, { method: 'DELETE' });
  } catch (err) {
    console.warn(`La etiqueta «${tag.name}» no se pudo eliminar (se ignora): ${err.message}`);
  }
}

// 4) Crear las tareas en el orden deseado del tablero.
const created = [];
for (const t of TASKS) {
  if (t.title.length > 20) {
    throw new Error(`El título «${t.title}» supera los 20 caracteres que permite la API`);
  }
  const task = await api('/api/tasks', {
    method: 'POST',
    body: {
      title: t.title,
      description: t.description,
      status: t.status,
      tag: t.tags.map(name => tagsByName[name]),
      dueDate: t.dueInDays === null ? null : dayOffset(t.dueInDays),
    },
  });
  created.push(task);
  console.log(`Creada: ${task.title} (${t.status}, vence ${task.dueDate ?? 'sin fecha'})`);
}

// 5) Fijar el orden de las columnas: el backend ordena por position y, sin
//    valores explícitos, el orden quedaría a merced del motor de BD.
await api('/api/tasks/reorder', {
  method: 'POST',
  body: created.map((task, position) => ({ id: task.id, position })),
});

console.log(`Seed completado: ${created.length} tareas con fechas relativas a ${dayOffset(0)}.`);
