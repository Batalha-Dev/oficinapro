// true quando o usuário pediu menos movimento (ou o ambiente não informa, como nos testes).
export function semMovimento() {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Duração das animações do painel: curtas de propósito (aceite da issue #21: < 300 ms).
export const DURACAO = { contador: 0.28, modalSaida: 150, salvo: 2200 };
