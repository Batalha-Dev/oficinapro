import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { usePode3D, temWebGL } from './usePode3D.js';

function simularWebGL(disponivel) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((tipo) =>
    disponivel && tipo.startsWith('webgl') ? {} : null
  );
}

function simularReducedMotion(ativo) {
  vi.spyOn(window, 'matchMedia').mockImplementation((q) => ({
    matches: ativo && q.includes('prefers-reduced-motion'),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

describe('usePode3D', () => {
  it('libera 3D quando há WebGL e não há pedido de menos movimento', () => {
    simularWebGL(true);
    simularReducedMotion(false);
    const { result } = renderHook(() => usePode3D());
    expect(result.current).toEqual({ pode: true, animar: true, motivo: null });
  });

  it('bloqueia 3D sem WebGL', () => {
    simularWebGL(false);
    simularReducedMotion(false);
    const { result } = renderHook(() => usePode3D());
    expect(result.current.pode).toBe(false);
    expect(result.current.motivo).toBe('sem-webgl');
  });

  it('mantém 3D mas sem animação com prefers-reduced-motion', () => {
    simularWebGL(true);
    simularReducedMotion(true);
    const { result } = renderHook(() => usePode3D());
    expect(result.current).toEqual({ pode: true, animar: false, motivo: null });
  });

  it('respeita o desligamento manual (plano B da apresentação)', () => {
    simularWebGL(true);
    simularReducedMotion(false);
    localStorage.setItem('oficinapro:3d', 'off');
    const { result } = renderHook(() => usePode3D());
    expect(result.current.pode).toBe(false);
    expect(result.current.motivo).toBe('desligado');
  });

  it('temWebGL não quebra se getContext lançar erro', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(temWebGL()).toBe(false);
  });
});
