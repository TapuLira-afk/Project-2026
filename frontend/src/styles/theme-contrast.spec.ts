// ============================================================
//  F4 — Paleta semántica del modo oscuro
//
//  El modo oscuro debe conservar la semántica de color de los
//  estados (matiz por estado), con contraste WCAG AA garantizado
//  (en CSS se aplica mediante color-contrast()). Este contrato
//  protege la paleta de _variables-dark.scss contra regresiones
//  (p. ej. volver a grises planos o fundir «Hecho» con la tarjeta).
// ============================================================
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const darkVars = readFileSync(
  resolve(process.cwd(), 'src/styles/_variables-dark.scss'),
  'utf8',
);

function hexVar(name: string): string | null {
  const match = darkVars.match(new RegExp(`\\$${name}:\\s*(#[0-9A-Fa-f]{6})`));
  return match ? match[1] : null;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(channel => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Saturación HSL 0–1: 0 = gris plano, >0 = tiene matiz. */
function saturation(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(v => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  return (max - min) / (1 - Math.abs(max + min - 1));
}

const HEADERS = [
  'dark-header-to-do',
  'dark-header-in-progress',
  'dark-header-done',
] as const;

describe('Paleta semántica oscura (F4)', () => {
  it.each(HEADERS)('define $%s como hex de 6 dígitos', name => {
    expect(hexVar(name)).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it.each(HEADERS)('garantiza contraste AA (≥ 4,5:1) en $%s', name => {
    const bg = hexVar(name);
    expect(bg).not.toBeNull();
    // color-contrast() elige el mejor de negro/blanco; ese mejor debe superar AA.
    const best = Math.max(
      contrastRatio(bg as string, '#FFFFFF'),
      contrastRatio(bg as string, '#000000'),
    );
    expect(best).toBeGreaterThanOrEqual(4.5);
  });

  it('cada cabecera tiene matiz propio (saturación ≥ 0,2, no gris plano)', () => {
    for (const name of HEADERS) {
      const bg = hexVar(name);
      expect(bg).not.toBeNull();
      expect(saturation(bg as string)).toBeGreaterThanOrEqual(0.2);
    }
  });

  it('ninguna cabecera se funde con el fondo de tarjeta ($dark-color4)', () => {
    const card = hexVar('dark-color4');
    expect(card).not.toBeNull();
    for (const name of HEADERS) {
      expect(hexVar(name)).not.toBe(card);
    }
  });

  it('las 3 cabeceras son distinguibles entre sí', () => {
    const values = HEADERS.map(name => hexVar(name));
    expect(new Set(values).size).toBe(3);
  });
});
