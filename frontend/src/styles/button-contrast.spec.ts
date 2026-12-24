// ============================================================
//  F10 — Contraste de .btn-outline-secondary en modo claro
//
//  El texto terracota 600 (#BC5B22) sobre el fondo amarillo de
//  página (#EFCC7A) medía 2,92:1 — violación del AA (4,5:1) que
//  PRODUCT.md:47 exige, justo en el botón «Atajos» que anuncia el
//  sistema de accesibilidad. El contrato protege la solución:
//    - un token de texto más oscuro ($btn-outline-text-light)
//      con contraste ≥ 4,5:1 sobre las superficies claras donde
//      se usan estos botones: página, tarjeta y popover blanco,
//    - la regla clara consume el token también en el borde (el
//      límite no-textual necesita ≥ 3:1 para ser percibido),
//    - el hover mantiene el texto legible sobre el fondo nuevo.
// ============================================================
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import * as sass from 'sass';

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');

const styles = read('src/styles.scss');
const lightBlock = styles.slice(0, styles.indexOf('[data-bs-theme="dark"]'));

// Compila las variables reales y extrae colores del probe.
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

/** Extrae una regla de primer nivel (incluye sus bloques anidados). */
function extractRule(block: string, selector: string): string {
  const start = block.indexOf(`${selector} {`);
  if (start === -1) return '';
  const end = block.indexOf('\n}', start);
  return block.slice(start, end + 2);
}

describe('Contraste de .btn-outline-secondary en modo claro (F10)', () => {
  const vars = compileVars({
    text: 'v.$btn-outline-text-light',
    page: 'v.$body-bg',
    card: 'v.$task-card-bg-light',
    hoverText: 'v.$task-card-bg-light',
  });

  it('define un token de texto claro para los botones outline', () => {
    expect(vars.text).toBeTruthy();
  });

  it('el token pasa AA (≥ 4,5:1) sobre la página y la tarjeta', () => {
    const text = toRgb(vars.text);
    expect(contrastRatio(text, toRgb(vars.page))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(text, toRgb(vars.card))).toBeGreaterThanOrEqual(4.5);
  });

  it('el token también pasa sobre el popover blanco', () => {
    const text = toRgb(vars.text);
    expect(contrastRatio(text, [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
  });

  it('la regla clara consume el token en texto y borde', () => {
    const rule = extractRule(lightBlock, '.btn-outline-secondary');
    expect(rule).not.toBe('');
    expect(rule).toContain('color: $btn-outline-text-light');
    expect(rule).toContain('border-color: $btn-outline-text-light');
  });

  it('el hover usa texto claro legible sobre el fondo del botón', () => {
    const rule = extractRule(lightBlock, '.btn-outline-secondary');
    expect(rule).toContain('&:hover');
    expect(rule).toContain('background-color: $btn-outline-text-light');
    expect(rule).toContain('color: $task-card-bg-light');

    const hover = contrastRatio(toRgb(vars.hoverText), toRgb(vars.text));
    expect(hover).toBeGreaterThanOrEqual(4.5);
  });
});
