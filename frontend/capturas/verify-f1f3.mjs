// Verificación en vivo de F1/F2/F3 (fase 1, contraste AA):
// mide los colores computados de badge de vencida, descripción y botón «Atajos»
// en modo claro y oscuro, y calcula el ratio de contraste WCAG.
//
// Uso (contenedor playwright):
//   DOCKER_HOST=unix:///run/kiri/docker.sock docker compose exec -T playwright \
//     node capturas/verify-f1f3.mjs
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://frontend:80';

const measure = () => {
  // Helpers self-contained (page.evaluate serializa solo esta función).
  const lum = ([r, g, b]) => {
    const f = c => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (fg, bg) => {
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  };
  const parse = str => str.match(/\d+/g).slice(0, 3).map(Number);

  const out = { theme: document.documentElement.getAttribute('data-bs-theme') };

  // F1: badge de vencida (bg-danger) y badge de fecha en plazo (bg-success)
  const overdue = document.querySelector('.task-card .badge.bg-danger');
  const onTime = document.querySelector('.task-card .badge.bg-success');
  const pick = el => el && {
    color: getComputedStyle(el).color,
    background: getComputedStyle(el).backgroundColor,
    text: el.textContent.trim().slice(0, 30),
  };
  out.overdueBadge = pick(overdue);
  out.onTimeBadge = pick(onTime);

  // F2: descripción de tarjeta sobre el fondo de la tarjeta
  const card = document.querySelector('.task-card');
  const desc = card?.querySelector('p.small');
  out.description = desc && {
    color: getComputedStyle(desc).color,
    cardBg: getComputedStyle(card).backgroundColor,
  };

  // F3: botón «Atajos» sobre el fondo de página
  const btn = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Atajos' || /Atajos/.test(b.textContent));
  const atajos = btn || document.querySelector('.btn-outline-secondary');
  out.atajos = atajos && {
    color: getComputedStyle(atajos).color,
    background: getComputedStyle(atajos).backgroundColor,
    pageBg: getComputedStyle(document.body).backgroundColor,
  };

  out.ratios = {};
  if (out.overdueBadge) {
    out.ratios.overdue = +ratio(parse(out.overdueBadge.color), parse(out.overdueBadge.background)).toFixed(2);
  }
  if (out.onTimeBadge) {
    out.ratios.onTime = +ratio(parse(out.onTimeBadge.color), parse(out.onTimeBadge.background)).toFixed(2);
  }
  if (out.description) {
    out.ratios.description = +ratio(parse(out.description.color), parse(out.description.cardBg)).toFixed(2);
  }
  if (out.atajos) {
    out.ratios.atajosOverPage = +ratio(parse(out.atajos.color), parse(out.atajos.pageBg)).toFixed(2);
    out.ratios.atajosOverBtnBg = +ratio(parse(out.atajos.color), parse(out.atajos.background)).toFixed(2);
  }
  return out;
};

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForSelector('.task-card', { timeout: 20000 });
await page.waitForTimeout(800);

const light = await page.evaluate(measure);

// Asegura modo oscuro: si no lo es, hace toggle y espera.
const isDark = () => page.evaluate(() => document.documentElement.getAttribute('data-bs-theme') === 'dark');
if (!(await isDark())) {
  await page.click('[data-testid="theme-toggle"]');
  await page.waitForTimeout(800);
}
const dark = await page.evaluate(measure);

// Restaura modo claro para no dejar el estado alterado.
if (await isDark()) {
  await page.click('[data-testid="theme-toggle"]');
  await page.waitForTimeout(500);
}

console.log(JSON.stringify({ light, dark }, null, 1));
await browser.close();
