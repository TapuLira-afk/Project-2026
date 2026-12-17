// Captura el estado de tablero vacío (la BD debe estar vacía al ejecutar).
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://frontend:80';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForSelector('.bi-emoji-smile', { timeout: 20000 });
await page.waitForTimeout(600);
await page.screenshot({ path: '/app/capturas/00-empty.png' });
console.log('shot 00-empty');

await browser.close();
