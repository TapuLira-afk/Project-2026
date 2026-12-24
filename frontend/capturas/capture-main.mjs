// Captura la UI real de TaskBoard en 1920x1080 para el video.
// Se ejecuta dentro del contenedor playwright (BASE_URL=http://frontend:80).
import { chromium } from '@playwright/test';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://frontend:80';
const OUT = '/app/capturas';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

const shot = async (name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('shot', name);
};

// 01 — Tablero con tareas (tema claro)
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForSelector('.task-card', { timeout: 20000 });
await shot('01-board');

// 02 — Búsqueda filtrando
await page.fill('#searchInput', 'k6');
await page.waitForTimeout(900);
await shot('02-search');
await page.fill('#searchInput', '');
await page.waitForTimeout(600);

// 03 — Tema oscuro
await page.click('[data-testid="theme-toggle"]');
await page.waitForTimeout(800);
await shot('03-board-dark');
await page.click('[data-testid="theme-toggle"]');
await page.waitForTimeout(800);

// 04 — Modal de creación de tarea
await page.click('[aria-label="Crear nueva tarea en To Do"]');
// Selector específico del modal de creación: el genérico [role="dialog"]
// coincidía primero con el offcanvas oculto del sidebar (siempre presente
// en el DOM) y waitForSelector esperaba su visibilidad para siempre.
await page.waitForSelector('#createTaskModalLabel', { timeout: 8000 });
await page.waitForTimeout(600);
await shot('04-modal-create');
await page.keyboard.press('Escape');
await page.waitForTimeout(700);

// 05 — Sidebar (menú lateral) abierto
await page.click('[aria-label="Abrir menú de navegación"]');
await page.waitForTimeout(900);
await shot('05-sidebar');
await page.keyboard.press('Escape');
await page.waitForTimeout(700);

// 06 — Página de historial
await page.goto(`${BASE}/history`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await shot('06-history');

// 07 — Página de gráficos
await page.goto(`${BASE}/charts`, { waitUntil: 'networkidle' });
await page.waitForSelector('canvas', { timeout: 10000 }).catch(() => {});
await page.waitForTimeout(1800);
await shot('07-charts');

// 08 — Documentación de la API (Scalar)
await page.goto('http://backend:8080/scalar', { waitUntil: 'networkidle' }).catch(() => {});
await page.waitForTimeout(2500);
await shot('08-scalar');

await browser.close();
console.log('done');
