// ============================================================
//  F13 — prefers-reduced-motion global
//
//  El bloque prefers-reduced-motion de styles.scss solo anulaba
//  el hover de .btn-trash: el arrastre CDK, los toasts, el cambio
//  de tema y demás transiciones seguían animándose aunque el
//  usuario hubiera pedido reducir el movimiento.
//  Este contrato protege el bloque global:
//    - debe existir un @media (prefers-reduced-motion: reduce)
//      a nivel superior del fichero,
//    - dentro debe haber una regla universal (*, *::before,
//      *::after) que neutralice animaciones y transiciones
//      (duraciones ~0 con !important),
//    - y debe fijar scroll-behavior: auto.
// ============================================================
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');
const styles = read('src/styles.scss');

/** Extrae los bloques @media (prefers-reduced-motion: reduce) de primer nivel. */
function reducedMotionBlocks(source: string): string[] {
  const blocks: string[] = [];
  const marker = /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/g;
  let match: RegExpExecArray | null;
  while ((match = marker.exec(source)) !== null) {
    // Solo bloques a nivel superior: el '@media' debe iniciar la línea.
    const lineStart = source.lastIndexOf('\n', match.index - 1) + 1;
    if (source.slice(lineStart, match.index).trim() !== '') continue;

    let depth = 1;
    let i = match.index + match[0].length;
    const bodyStart = i;
    while (i < source.length && depth > 0) {
      const ch = source[i];
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      i++;
    }
    blocks.push(source.slice(bodyStart, i - 1));
    marker.lastIndex = i;
  }
  return blocks;
}

describe('styles.scss — prefers-reduced-motion global (F13)', () => {
  const blocks = reducedMotionBlocks(styles);

  it('existe al menos un bloque @media (prefers-reduced-motion: reduce)', () => {
    expect(blocks.length).toBeGreaterThanOrEqual(1);
  });

  it('hay un bloque global que neutraliza animaciones y transiciones', () => {
    const globalBlock = blocks.find(b => /\*\s*,\s*\*::before/.test(b) || /\*,\s*\*::before/.test(b));
    expect(globalBlock, 'debe existir una regla universal dentro del bloque reduce').toBeTruthy();

    // Duraciones prácticamente nulas con !important (receta estándar a11y)
    expect(globalBlock).toMatch(/animation-duration:\s*0(\.\d+)?m?s\s*!important/);
    expect(globalBlock).toMatch(/transition-duration:\s*0(\.\d+)?m?s\s*!important/);
    expect(globalBlock).toMatch(/animation-iteration-count:\s*1\s*!important/);
  });

  it('el bloque global fija scroll-behavior: auto', () => {
    const globalBlock = blocks.find(b => /\*\s*,\s*\*::before/.test(b));
    expect(globalBlock).toMatch(/scroll-behavior:\s*auto\s*!important/);
  });

  it('la regla .btn-trash sigue presente (no se perdió lo que ya cubría)', () => {
    expect(blocks.some(b => /\.btn-trash/.test(b))).toBe(true);
  });
});
