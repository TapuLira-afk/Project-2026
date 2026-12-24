// ============================================================
//  F8 — Separación de superficies en modo claro
//
//  El fondo de página (#EFCC7A ≈ $body-bg) y el fondo de las
//  tarjetas (.task-card) eran idénticos: solo una sombra débil
//  separaba superficies y la jerarquía visual se perdía.
//  Este contrato protege la separación:
//    - la tarjeta debe ser más clara que la página (ratio ≥ 1,15),
//    - los tokens --task-card-bg / --task-card-shadow deben estar
//      definidos en claro y consumirse en la regla .task-card,
//    - el modo oscuro reutiliza las mismas variables (no duplicar).
// ============================================================
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import * as sass from 'sass';

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');

const styles = read('src/styles.scss');
const boardHtml = read('src/app/core/components/board/board.html');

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

describe('Superficies en modo claro (F8)', () => {
  const vars = compileVars({
    card: 'v.$task-card-bg-light',
    page: 'v.$body-bg',
  });

  it('define $task-card-bg-light como color explícito', () => {
    expect(vars.card).toBeTruthy();
  });

  it('la tarjeta es más clara que la página (separación ≥ 1,15:1)', () => {
    const cardRgb = toRgb(vars.card);
    const pageRgb = toRgb(vars.page);
    expect(luminance(cardRgb)).toBeGreaterThan(luminance(pageRgb));
    expect(contrastRatio(cardRgb, pageRgb)).toBeGreaterThanOrEqual(1.15);
  });

  it('define --task-card-bg y --task-card-shadow en :root (claro)', () => {
    const lightBlock = styles.slice(0, styles.indexOf('[data-bs-theme="dark"]'));
    const rootBlock = lightBlock.slice(lightBlock.indexOf(':root'));
    expect(rootBlock).toContain('--task-card-bg:');
    expect(rootBlock).toContain('--task-card-shadow:');
  });

  it('.task-card consume las variables de superficie fuera del bloque oscuro', () => {
    const lightBlock = styles.slice(0, styles.indexOf('[data-bs-theme="dark"]'));
    const taskCardRule = lightBlock.match(/\.task-card\s*{[^}]*}/);
    expect(taskCardRule).not.toBeNull();
    expect(taskCardRule![0]).toContain('background-color: var(--task-card-bg)');
    expect(taskCardRule![0]).toContain('box-shadow: var(--task-card-shadow)');
  });

  it('la tarjeta del board ya no depende de bg-body ni shadow-sm', () => {
    // bg-body pintaba la tarjeta con el color de página (F8) y
    // shadow-sm pisaba la sombra propia con !important.
    const taskCardTag = boardHtml.match(/class="[^"]*task-card[^"]*"/);
    expect(taskCardTag).not.toBeNull();
    expect(taskCardTag![0]).not.toMatch(/\bbg-body\b/);
    expect(taskCardTag![0]).not.toMatch(/\bshadow-sm\b/);
  });
});
