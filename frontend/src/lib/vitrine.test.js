import { describe, it, expect } from 'vitest';
import { ATOS, COR_ATO, atoDoProgresso, posicaoCarro, anguloCamera } from './vitrine.js';

describe('roteiro da vitrine', () => {
  it('tem uma cor para cada ato', () => {
    expect(COR_ATO).toHaveLength(ATOS.length);
  });

  it('divide o scroll em 4 atos e não estoura nas pontas', () => {
    expect(atoDoProgresso(-1)).toBe(0);
    expect(atoDoProgresso(0)).toBe(0);
    expect(atoDoProgresso(0.3)).toBe(1);
    expect(atoDoProgresso(0.6)).toBe(2);
    expect(atoDoProgresso(1)).toBe(3);
    expect(atoDoProgresso(2)).toBe(3);
  });

  it('carro entra pela esquerda, para no meio e sai pela direita', () => {
    expect(posicaoCarro(0)).toBe(-9);
    expect(posicaoCarro(0.2)).toBe(0);
    expect(posicaoCarro(0.5)).toBe(0);
    expect(posicaoCarro(1)).toBe(9);
    expect(posicaoCarro(0.1)).toBeGreaterThan(-9);
    expect(posicaoCarro(0.1)).toBeLessThan(0);
  });

  it('câmera gira só no meio da história', () => {
    expect(anguloCamera(0)).toBeCloseTo(anguloCamera(0.2));
    expect(anguloCamera(0.8)).toBeCloseTo(anguloCamera(1));
    expect(anguloCamera(0.5)).toBeGreaterThan(anguloCamera(0.2));
  });
});
