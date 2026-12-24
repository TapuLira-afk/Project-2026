// Captura el tablero en tema oscuro (1440x900) para la evidencia visual del re-crítica.
// Se ejecuta dentro del contenedor playwright: BASE_URL=http://localhost:4201 (relay).
import { chromium } from '@playwright/test';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://frontend:80';
const OUT = '/app/capturas/shots';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForSelector('.task-card', { timeout: 20000 });
await page.waitForTimeout(500);

// Activar tema oscuro
await page.click('[data-testid="theme-toggle"]');
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/critique-dark-1440.png` });
console.log('dark shot ok');

// Volver a tema claro para no dejar estado persistido
await page.click('[data-testid="theme-toggle"]');
await page.waitForTimeout(600);
await browser.close();