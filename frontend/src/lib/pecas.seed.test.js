import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PECAS, pecaDoItem } from './pecas.js';

// Garante a issue #37: a OS #6 do seed acende cada grupo de peças do carro 3D.
// Lê o seed.js do backend como texto (não roda o Prisma) e passa os itens pelo mapa real.
// Caminho a partir da pasta frontend (onde o Vitest roda); no jsdom import.meta.url não é file://.
const seed = readFileSync(path.resolve(process.cwd(), '../backend/prisma/seed.js'), 'utf8');
const bloco = seed.slice(seed.indexOf("'Revisão completa antes de viagem'"));
const itens = [...bloco.slice(0, bloco.indexOf(']);')).matchAll(/descricao: '([^']+)'/g)].map((m) => m[1]);

describe('seed da OS #6 × mapa de peças', () => {
  it('encontra os itens da OS #6 no seed', () => {
    expect(itens.length).toBeGreaterThanOrEqual(Object.keys(PECAS).length);
  });

  it('acende todos os grupos de peças', () => {
    expect(new Set(itens.map(pecaDoItem))).toEqual(new Set(Object.keys(PECAS)));
  });

  it('cada item acende um único grupo (nenhum é ambíguo)', () => {
    for (const item of itens) {
      const t = item.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      const grupos = Object.entries(PECAS).filter(([, p]) => p.termos.test(t));
      expect(
        grupos.map(([id]) => id),
        item
      ).toHaveLength(1);
    }
  });
});
