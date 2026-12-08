import { useEffect, useRef } from 'react';
import { DURACAO } from '../lib/movimento.js';

// Feedback curto depois de salvar ("Cliente salvo"). Some sozinho.
export default function Salvo({ mensagem, onSumir }) {
  // Guarda o callback num ref para o timer não reiniciar a cada render do pai.
  const sumir = useRef(onSumir);
  sumir.current = onSumir;

  useEffect(() => {
    if (!mensagem) return;
    const t = setTimeout(() => sumir.current(), DURACAO.salvo);
    return () => clearTimeout(t);
  }, [mensagem]);

  if (!mensagem) return null;
  return (
    <div className="salvo" role="status">
      <span aria-hidden="true">✓</span> {mensagem}
    </div>
  );
}
