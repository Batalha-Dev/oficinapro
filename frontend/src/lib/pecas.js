// Liga os itens de uma OS às peças do carro 3D (#16).
// Fica fora dos componentes 3D para ser testado sem WebGL.
// `nos` = nomes (ou começo dos nomes) dos objetos no modelo "Car Concept" que acendem.

export const PECAS = {
  motor: {
    nome: 'Motor',
    cor: '#f08c00',
    termos: /\b(oleo|filtro|vela|correia|motor|arrefecimento|radiador)/,
    nos: ['Engine'],
  },
  freio: {
    nome: 'Freios',
    cor: '#e03131',
    termos: /\b(pastilha|discos?\b|freio|fluido de freio)/,
    nos: ['WheelFrontLBrake', 'WheelFrontRBrake', 'WheelRearLBrake', 'WheelRearRBrake'],
  },
  roda: {
    nome: 'Rodas e pneus',
    cor: '#1c7ed6',
    termos: /\b(pneu|alinhamento|balanceamento|rodas?\b|calibragem)/,
    nos: ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR'],
  },
  farol: {
    nome: 'Faróis',
    cor: '#fab005',
    termos: /\b(farol|farois|lampada|lanterna)/,
    nos: ['BodyHeadlights', 'BodyTaillights'],
  },
  parabrisa: {
    nome: 'Para-brisa',
    cor: '#15aabf',
    termos: /\b(para-?brisa|vidro|palheta|limpador)/,
    nos: ['BodyWindshield'],
  },
  carroceria: {
    nome: 'Carroceria',
    cor: '#be4bdb',
    termos: /\b(funilaria|pintura|para-?choque|capo|lataria|porta)/,
    nos: ['BodyHood', 'BodyRoofPanel', 'BodyPanelsColor', 'BodyDoor'],
  },
};

// "Lâmpada do FAROL" → "lampada do farol"
const normalizar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Peça do carro ligada à descrição de um item, ou null se for um serviço genérico. */
export function pecaDoItem(descricao) {
  const t = normalizar(descricao);
  if (!t) return null;
  // A ordem importa: "disco de freio" é freio, não roda.
  for (const [id, peca] of Object.entries(PECAS)) if (peca.termos.test(t)) return id;
  return null;
}

/** { peca: [ids dos itens] } só com as peças que aparecem na OS. */
export function pecasDaOS(itens) {
  const mapa = {};
  for (const item of itens) {
    const peca = pecaDoItem(item.descricao);
    if (peca) (mapa[peca] ??= []).push(item.id);
  }
  return mapa;
}
