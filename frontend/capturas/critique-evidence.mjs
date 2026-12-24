// Evidencia de navegador para el Assessment B del /impeccable critique.
// Se ejecuta dentro del contenedor playwright:
//   docker compose exec -e BASE_URL=http://localhost:4201 [-e INJECT_URL=...] playwright node capturas/critique-evidence.mjs
// Recolecta: consola (por tipo), pageerror, requestfailed, códigos de /api/*, conteo de tarjetas
// por viewport (1440x900 y 390x844) y, si INJECT_URL está definido, intenta inyectar el overlay
// del detector (preflight de mutación + <script>) para observar si la CSP lo bloquea.
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://frontend:80';
const INJECT_URL = process.env.INJECT_URL || '';

const results = {
  base: BASE,
  viewports: [],
  consoleByViewport: {},
  pageerrors: [],
  requestfailed: [],
  apiStatus: {},
  overlay: null
};

const browser = await chromium.launch();

function collect(page, tag) {
  results.consoleByViewport[tag] = [];
  page.on('console', m => {
    const entry = { type: m.type(), text: m.text().slice(0, 240) };
    results.consoleByViewport[tag].push(entry);
  });
  page.on('pageerror', e => results.pageerrors.push({ viewport: tag, message: String(e).slice(0, 240) }));
  page.on('requestfailed', r => results.requestfailed.push({
    viewport: tag,
    url: r.url().replace(BASE, '').slice(0, 120),
    failure: r.failure()?.errorText || '?'
  }));
  page.on('response', r => {
    const u = r.url();
    if (u.includes('/api/')) {
      const key = u.replace(BASE, '').split('?')[0];
      (results.apiStatus[key] ||= []).push(r.status());
    }
  });
}

// ---- Desktop 1440x900 ----
const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
collect(desk, '1440x900');
await desk.goto(BASE, { waitUntil: 'networkidle' });
await desk.waitForSelector('.task-card', { timeout: 20000 });
await desk.waitForTimeout(1500);
results.viewports.push({
  name: '1440x900',
  title: await desk.title(),
  taskCards: await desk.locator('.task-card').count()
});

// ---- Intento de inyección del overlay (solo si INJECT_URL está definido) ----
if (INJECT_URL) {
  try {
    const titleBefore = await desk.evaluate(() => document.title);
    await desk.evaluate((url) => {
      document.title = document.title + ' [preflight]';
      const s = document.createElement('script');
      s.src = url;
      document.head.appendChild(s);
    }, INJECT_URL);
    const titleAfter = await desk.evaluate(() => document.title);
    await desk.waitForTimeout(3000);
    const impeccableLines = (results.consoleByViewport['1440x900'] || [])
      .filter(c => /impeccable|detect\.js|Content Security Policy|Refused/i.test(c.text));
    results.overlay = {
      injectUrl: INJECT_URL,
      mutationWorked: titleBefore !== titleAfter,
      consoleSignals: impeccableLines.slice(0, 10)
    };
  } catch (e) {
    results.overlay = { injectUrl: INJECT_URL, error: String(e).slice(0, 240) };
  }
}

// ---- Móvil 390x844 ----
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
collect(mob, '390x844');
await mob.goto(BASE, { waitUntil: 'networkidle' });
await mob.waitForSelector('.task-card', { timeout: 20000 });
await mob.waitForTimeout(1500);
results.viewports.push({
  name: '390x844',
  title: await mob.title(),
  taskCards: await mob.locator('.task-card').count()
});

await browser.close();
console.log('EVIDENCE_JSON=' + JSON.stringify(results));