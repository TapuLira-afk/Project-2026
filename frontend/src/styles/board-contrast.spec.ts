// ============================================================
//  F1–F3 — Contraste de elementos del board (cierre Fase 1, Lote A)
//
//  La re-crítica de 2026-12-24 reportó F1 (badge de vencida en dark
//  a 2,3:1), F2 (descripción a 2,1:1 por un `#a8a898`) y F3 (hint
//  «Atajos» a 3,6:1). Ninguno se reproduce en el build actual:
//    - Sonda en vivo (capturas/verify-f1f3.mjs, Playwright, ambos
//      temas): badge 6,69:1, descripción 12,97:1 claro / 12,54:1
//      dark, «Atajos» 5,51:1 claro / 6,99:1 dark — todo ≥ 4,5:1 (AA,
//      exigencia de PRODUCT.md:47).
//    - `#a8a898` nunca existió en el historial (git log --all -S
//      'a8a898' vacío): la descripción siempre heredó $body-color.
//    - El badge lleva `text-white` desde el primer commit (e59da3b):
//      2,3:1 exigiría texto oscuro sobre rojo, estado inexistente.
//    - El light de F3 (#BC5B22, 2,92:1) correspondía a la numeración
//      antigua y ya fue corregido en cb7da13.
//  Este contrato fija los tokens medidos para que el contraste de
//  estos tres elementos no regresa en silencio:
//    F1: texto blanco sobre $danger y $success — los badges
//        bg-danger/bg-success no cambian de color entre temas.
//    F2: $body-color sobre $task-card-bg-light (claro) y
//        $dark-color1 sobre $dark-color4 (dark); la descripción
//        no debe adquirir ninguna clase de color.
//    F3 (solo dark): $dark-color2 sobre $dark-color5 — el modo
//        claro ya está fijado por button-contrast.spec.ts (F10
//        antigua). Verificación de mutación: si algún token se
//        aclara o se añade una clase de color, este spec falla.
// ============================================================
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import * as sass from 'sass';

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');

const styles = read('src/styles.scss');
const darkBlock = styles.slice(styles.indexOf('[data-bs-theme="dark"]'));
const boardHtml = read('src/app/core/components/board/board.html');
const darkVars = read('src/styles/_variables-dark.scss');

// Compila las variables claras reales y extrae colores del probe.
function compileVars(exprs: Record<string, string>): Record<string, string> {
  const body = Object.entries(exprs)
    .map(([name, expr]) => `.probe-${name} { color: ${expr}; }`)
    .join('\n');
  const { css } = sass.compileString(`@use 'variables' as v;\n${body}`,
    { loadPaths: [resolve(process.cwd(), 'src/styles')] },
  );
  const out: Record<string, string> = {};
  for (const match of css.matchAll(/\.probe-([\w-]+)\s*{\s*color:\s*([^;]+);/g)) {
    out[match[1]] = match[2].trim();
  }
  return out;
}

function toRgb(color: string): [number, number, number] {
  const hex = color.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgb = color.match(/^rgb\(([\d.]+)%,\s*([\d.]+)%,\s*([\d.]+)%\)$/);
  if (rgb) {
    return rgb.slice(1).map(p => Math.round((parseFloat(p) / 100) * 255)) as [number, number, number];
  }
  const rgbPx = color.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
  if (rgbPx) return [Number(rgbPx[1]), Number(rgbPx[2]), Number(rgbPx[3])];
  throw new Error(`Color no soportado en el probe: ${color}`);
}

function luminance([r, g, b]: [number, number, number]): number {
  const [rr, gg, bb] = [r, g, b].map(channel => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rr + 0.7152 * gg + 0.0722 * bb;
}

function contrastRatio(a: [number, number, number], b: [number, number, number]): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Variable hex de _variables-dark.scss (mismo patrón que theme-contrast.spec.ts). */
function hexVar(name: string): string | null {
  const match = darkVars.match(new RegExp(`\\$${name}:\\s*(#[0-9A-Fa-f]{6})`));
  return match ? match[1] : null;
}

/** Extrae una regla de primer nivel (incluye sus bloques anidados). */
function extractRule(block: string, selector: string): string {
  const start = block.indexOf(`${selector} {`);
  if (start === -1) return '';
  const end = block.indexOf('\n}', start);
  return block.slice(start, end + 2);
}

/** Utilidades de color de Bootstrap que fijarían el color de un texto. */
const COLOR_CLASSES = [
  'text-white', 'text-muted', 'text-secondary', 'text-primary', 'text-success',
  'text-danger', 'text-info', 'text-warning', 'text-light', 'text-dark',
  'text-body', 'text-body-secondary', 'text-body-tertiary', 'text-black',
  'text-white-50', 'text-black-50', 'text-reset',
];

describe('F1 — Badge de fecha límite (vencida / en plazo)', () => {
  it('el badge mantiene texto blanco y los bindings bg-danger/bg-success', () => {
    const badge = boardHtml.match(/<span class="badge text-white"[\s\S]*?>/);
    expect(badge).not.toBeNull();
    expect(badge![0]).toContain('[class.bg-danger]="isOverdue(task)"');
    expect(badge![0]).toContain('[class.bg-success]="!isOverdue(task)"');
  });

  it('el texto blanco pasa AA sobre $danger (vencida, ambos temas)', () => {
    const vars = compileVars({ danger: 'v.$danger' });
    expect(contrastRatio([255, 255, 255], toRgb(vars['danger']))).toBeGreaterThanOrEqual(4.5);
  });

  it('el texto blanco pasa AA sobre $success (en plazo, ambos temas)', () => {
    const vars = compileVars({ success: 'v.$success' });
    expect(contrastRatio([255, 255, 255], toRgb(vars['success']))).toBeGreaterThanOrEqual(4.5);
  });
});

describe('F2 — Descripción de la tarjeta', () => {
  it('la descripción no adquiere ninguna clase de color de Bootstrap', () => {
    const p = boardHtml.match(/<p\b[^>]*class="([^"]*fw-normal mb-0 small me-4[^"]*)"[^>]*>/);
    expect(p).not.toBeNull();
    const classes = p![1].split(/\s+/);
    for (const colorClass of COLOR_CLASSES) {
      expect(classes).not.toContain(colorClass);
    }
  });

  it('pasa AA en modo claro: $body-color sobre $task-card-bg-light', () => {
    const vars = compileVars({ text: 'v.$body-color', card: 'v.$task-card-bg-light' });
    expect(contrastRatio(toRgb(vars['text']), toRgb(vars['card']))).toBeGreaterThanOrEqual(4.5);
  });

  it('pasa AA en modo oscuro: $dark-color1 sobre $dark-color4', () => {
    const text = hexVar('dark-color1');
    const card = hexVar('dark-color4');
    expect(text).not.toBeNull();
    expect(card).not.toBeNull();
    expect(contrastRatio(toRgb(text as string), toRgb(card as string))).toBeGreaterThanOrEqual(4.5);
  });
});

describe('F3 — Hint «Atajos» en modo oscuro', () => {
  it('la regla oscura consume $dark-color2 en texto', () => {
    const rule = extractRule(darkBlock, '.btn-outline-secondary');
    expect(rule).not.toBe('');
    expect(rule).toContain('color: $dark-color2');
  });

  it('pasa AA en modo oscuro: $dark-color2 sobre $dark-color5', () => {
    const text = hexVar('dark-color2');
    const bg = hexVar('dark-color5');
    expect(text).not.toBeNull();
    expect(bg).not.toBeNull();
    expect(contrastRatio(toRgb(text as string), toRgb(bg as string))).toBeGreaterThanOrEqual(4.5);
  });
});