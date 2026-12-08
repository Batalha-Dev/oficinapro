import { useEffect, useRef, useState } from 'react';
import { animate } from 'motion';
import { semMovimento, DURACAO } from '../lib/movimento.js';

// Número que "conta" até o valor novo. Sem movimento, mostra o valor final direto.
export default function Contador({ valor, formatar = (n) => Math.round(n) }) {
  const alvo = Number(valor) || 0;
  const [atual, setAtual] = useState(() => (semMovimento() ? alvo : 0));
  const anterior = useRef(atual);

  useEffect(() => {
    if (semMovimento()) {
      setAtual(alvo);
      return;
    }
    const controle = animate(anterior.current, alvo, {
      duration: DURACAO.contador,
      ease: 'easeOut',
      onUpdate: (v) => {
        anterior.current = v;
        setAtual(v);
      },
    });
    return () => controle.stop();
  }, [alvo]);

  return <>{formatar(atual)}</>;
}
