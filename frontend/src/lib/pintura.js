// Pinturas do modelo "Car Concept" (extensão glTF KHR_materials_variants), na ordem do arquivo:
// o índice é o número da variante no .gltf (issue #38). `amostra` é só a cor da bolinha.
export const PINTURAS = [
  { id: 'carmim', variante: 'Carmine Candy', nome: 'Vermelho carmim', amostra: '#9b1020' },
  // No modelo o "Pearly Swirly" é um furta-cor acinzentado, não branco: a amostra imita isso.
  {
    id: 'perola',
    variante: 'Pearly Swirly',
    nome: 'Pérola furta-cor',
    amostra: 'linear-gradient(135deg, #a7adb5, #6f6478 50%, #8ea39b)',
  },
  { id: 'grafite', variante: 'Torched Graphite', nome: 'Grafite', amostra: '#2f3237' },
];

export const PINTURA_PADRAO = PINTURAS[0].id;

/** Índice da variante no .gltf para o id da pintura (ou -1 se não existir). */
export const indiceDaPintura = (id) => PINTURAS.findIndex((p) => p.id === id);

/**
 * Para um mesh com `KHR_materials_variants`, devolve o índice do material (no .gltf)
 * que corresponde à variante pedida, ou null se aquele mesh não muda com a pintura.
 */
export function materialDaVariante(mapeamentos = [], indiceVariante) {
  const m = mapeamentos.find((mp) => mp.variants.includes(indiceVariante));
  return m ? m.material : null;
}
