import { useEffect, useState } from 'react';

const CHAVE = 'oficinapro:3d';
const QUERY_MOVIMENTO = '(prefers-reduced-motion: reduce)';
// O evento 'storage' só dispara nas OUTRAS abas; este avisa a aba atual (issue #30).
export const EVENTO_3D = 'oficinapro:3d-mudou';

// Liga/desliga o 3D (plano B da apresentação) e avisa todas as cenas na hora.
export function definir3D(ligado) {
  if (ligado) localStorage.removeItem(CHAVE);
  else localStorage.setItem(CHAVE, 'off');
  window.dispatchEvent(new Event(EVENTO_3D));
}

// Testa WebGL criando um canvas descartável. Alguns navegadores bloqueados lançam erro.
export function temWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function avaliar() {
  if (localStorage.getItem(CHAVE) === 'off') return { pode: false, animar: false, motivo: 'desligado' };
  if (!temWebGL()) return { pode: false, animar: false, motivo: 'sem-webgl' };
  const reduzir = window.matchMedia?.(QUERY_MOVIMENTO).matches ?? false;
  return { pode: true, animar: !reduzir, motivo: null };
}

/**
 * Diz se a tela pode mostrar 3D.
 * - pode:   false → use a versão 2D (sem WebGL, ou 3D desligado com localStorage 'oficinapro:3d' = 'off')
 * - animar: false → mostre a cena parada (usuário pediu menos movimento)
 */
export function usePode3D() {
  const [estado, setEstado] = useState(avaliar);

  useEffect(() => {
    const mq = window.matchMedia?.(QUERY_MOVIMENTO);
    const atualizar = () => setEstado(avaliar());
    mq?.addEventListener?.('change', atualizar);
    window.addEventListener('storage', atualizar);
    window.addEventListener(EVENTO_3D, atualizar);
    return () => {
      mq?.removeEventListener?.('change', atualizar);
      window.removeEventListener('storage', atualizar);
      window.removeEventListener(EVENTO_3D, atualizar);
    };
  }, []);

  return estado;
}
