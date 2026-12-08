// Roteiro da vitrine: o progresso do scroll (0 a 1) vira posição do carro, cor da luz e ato atual.
// Fica fora dos componentes 3D para poder ser testado sem WebGL.

export const ATOS = [
  {
    id: 'chegada',
    titulo: 'O carro chega',
    texto: 'Cliente e veículo cadastrados em segundos. Placa Mercosul validada na hora.',
  },
  {
    id: 'os',
    titulo: 'Vira uma OS',
    texto: 'Diagnóstico, peças e mão de obra numa ordem de serviço com valor calculado.',
  },
  {
    id: 'kanban',
    titulo: 'Anda pelo quadro',
    texto: 'Aberta, em andamento, concluída. A oficina inteira vê o mesmo quadro.',
  },
  {
    id: 'entrega',
    titulo: 'Sai entregue',
    texto: 'Histórico completo do veículo. Na próxima visita, você já sabe tudo.',
  },
];

// Cor de cada etapa = mesmas cores de status do painel.
export const COR_ATO = ['#d9480f', '#1c7ed6', '#f08c00', '#2b8a3e'];

const limitar = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export function atoDoProgresso(p) {
  return Math.min(ATOS.length - 1, Math.floor(limitar(p) * ATOS.length));
}

// Suaviza o começo e o fim de cada movimento.
export const suave = (t) => t * t * (3 - 2 * t);

/**
 * x do carro ao longo do scroll:
 * entra da esquerda (-9 → 0), para no meio durante OS e kanban, sai pela direita (0 → 9).
 */
export function posicaoCarro(p) {
  const v = limitar(p);
  if (v < 0.2) return -9 + 9 * suave(v / 0.2);
  if (v < 0.8) return 0;
  return 9 * suave((v - 0.8) / 0.2);
}

// Ângulo da câmera em volta do carro: gira devagar durante a OS e o kanban.
export function anguloCamera(p) {
  const v = limitar(p);
  return 0.5 + Math.PI * 0.9 * suave(limitar((v - 0.2) / 0.6));
}
