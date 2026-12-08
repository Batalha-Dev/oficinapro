import { useCallback, useEffect, useRef, useState } from 'react';
import { semMovimento, DURACAO } from '../lib/movimento.js';

export default function Modal({ titulo, onFechar, children }) {
  const [saindo, setSaindo] = useState(false);
  const fechando = useRef(false); // evita fechar duas vezes (Esc + clique durante a saída)

  // Toca a animação de saída antes de desmontar; sem movimento, fecha na hora.
  const fechar = useCallback(() => {
    if (fechando.current) return;
    fechando.current = true;
    if (semMovimento()) return onFechar();
    setSaindo(true);
    setTimeout(onFechar, DURACAO.modalSaida);
  }, [onFechar]);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && fechar();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [fechar]);

  return (
    <div
      className={`modal-fundo ${saindo ? 'modal-saindo' : ''}`}
      onMouseDown={(e) => e.target === e.currentTarget && fechar()}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-topo">
          <h2>{titulo}</h2>
          <button className="btn-icone" onClick={fechar} aria-label="Fechar">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
