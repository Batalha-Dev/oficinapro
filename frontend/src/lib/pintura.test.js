import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PINTURAS, indiceDaPintura, materialDaVariante } from './pintura.js';

// O arquivo do modelo é a fonte da verdade: a ordem das variantes define o índice de cada pintura.
const gltf = JSON.parse(readFileSync(path.resolve(process.cwd(), 'public/modelos/carro-conceito/carro.gltf'), 'utf8'));

describe('pinturas do carro 3D', () => {
  it('batem com as variantes do .gltf, na mesma ordem', () => {
    const doArquivo = gltf.extensions.KHR_materials_variants.variants.map((v) => v.name);
    expect(PINTURAS.map((p) => p.variante)).toEqual(doArquivo);
  });

  it('toda pintura troca o material da lataria', () => {
    // A lataria tem um mapeamento com um material por variante ("Paint ... Carmine/Pearl/Graphite").
    const mapeamentos = gltf.meshes
      .flatMap((m) => m.primitives)
      .map((p) => p.extensions?.KHR_materials_variants?.mappings)
      .find((mp) => mp?.some((m) => gltf.materials[m.material].name.startsWith('Paint')));
    const nomes = PINTURAS.map((p) => gltf.materials[materialDaVariante(mapeamentos, indiceDaPintura(p.id))].name);
    expect(new Set(nomes).size).toBe(PINTURAS.length);
    nomes.forEach((n) => expect(n).toMatch(/^Paint/));
  });

  it('mesh sem a variante pedida não muda', () => {
    expect(materialDaVariante([{ material: 4, variants: [0] }], 2)).toBeNull();
    expect(materialDaVariante(undefined, 0)).toBeNull();
    expect(indiceDaPintura('rosa')).toBe(-1);
  });
});
