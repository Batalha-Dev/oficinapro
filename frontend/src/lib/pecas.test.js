import { describe, it, expect } from 'vitest';
import { PECAS, pecaDoItem, pecasDaOS } from './pecas.js';

describe('mapa serviço → peça', () => {
  it.each([
    ['Troca de óleo 5W30', 'motor'],
    ['Filtro de óleo', 'motor'],
    ['Jogo de pastilhas dianteiras', 'freio'],
    ['Disco de freio', 'freio'],
    ['Alinhamento e balanceamento', 'roda'],
    ['Pneu 195/55 R16', 'roda'],
    ['Lâmpada do farol H4', 'farol'],
    ['Palheta do para-brisa', 'parabrisa'],
    ['Funilaria e pintura do para-choque', 'carroceria'],
  ])('"%s" → %s', (descricao, peca) => {
    expect(pecaDoItem(descricao)).toBe(peca);
  });

  it('ignora maiúsculas e acentos', () => {
    expect(pecaDoItem('TROCA DE OLEO')).toBe('motor');
    expect(pecaDoItem('lampada do FAROL')).toBe('farol');
  });

  it('não acha peça para serviço genérico', () => {
    expect(pecaDoItem('Mão de obra revisão')).toBeNull();
    expect(pecaDoItem('Diagnóstico do sistema de A/C')).toBeNull();
    expect(pecaDoItem('')).toBeNull();
  });

  it('não confunde palavras parecidas ("discord" não é disco, "pneumático" é pneu)', () => {
    expect(pecaDoItem('Cabo discord')).toBeNull();
    expect(pecaDoItem('Calibragem pneumática')).toBe('roda');
  });

  it('agrupa os itens da OS por peça, sem repetir', () => {
    const itens = [
      { id: 1, descricao: 'Troca de óleo' },
      { id: 2, descricao: 'Filtro de óleo' },
      { id: 3, descricao: 'Pastilhas' },
      { id: 4, descricao: 'Mão de obra' },
    ];
    expect(pecasDaOS(itens)).toEqual({ motor: [1, 2], freio: [3] });
  });

  it('toda peça tem nome e cor para a legenda', () => {
    for (const p of Object.values(PECAS)) {
      expect(p.nome).toBeTruthy();
      expect(p.cor).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
