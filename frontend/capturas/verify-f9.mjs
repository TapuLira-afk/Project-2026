// Verificación en vivo de F9: etiqueta del theme-toggle vs tema aplicado.
// docker compose exec -e BASE_URL=http://localhost:4201 playwright node capturas/verify-f9.mjs
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://frontend:80';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(BASE, { waitUntil: 'networkidle' });

const read = () => page.evaluate(() => {
  const btn = document.querySelector('[data-testid="theme-toggle"]');
  const root = document.documentElement;
  const body = document.body;
  return {
    htmlAttrs: { theme: root.getAttribute('data-bs-theme'), cls: root.className },
    bodyCls: body.className,
    ariaLabel: btn?.getAttribute('aria-label') ?? null,
    ariaPressed: btn?.getAttribute('aria-pressed') ?? null,
    hiddenText: btn?.querySelector('span.visually-hidden')?.textContent.trim() ?? null,
    icon: btn?.querySelector('i')?.className ?? null
  };
});

const before = await read();
// Asegura estado oscuro: si no lo es, hace un click y espera.
const isDark = () => page.evaluate(() => {
  const h = document.documentElement;
  return h.getAttribute('data-bs-theme') === 'dark' || /dark/.test(h.className) || /dark/.test(document.body.className);
});
if (!(await isDark())) {
  await page.click('[data-testid="theme-toggle"]');
  await page.waitForTimeout(700);
}
const dark = await read();

// Vuelve a claro para dejar el estado inicial.
if (await isDark()) {
  await page.click('[data-testid="theme-toggle"]');
  await page.waitForTimeout(500);
}
const backToLight = await read();

console.log(JSON.stringify({ before, dark, backToLight }, null, 1));
await browser.close();
