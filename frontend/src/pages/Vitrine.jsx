import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import Cena from '../components/3d/Cena.jsx';
import CenaVitrine from '../components/3d/CenaVitrine.jsx';
import { usePode3D } from '../components/3d/usePode3D.js';
import { ATOS, COR_ATO, atoDoProgresso } from '../lib/vitrine.js';

function lerProgresso() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}

// Página pública de abertura (#15): a história de uma OS contada pelo scroll sobre uma cena 3D.
export default function Vitrine() {
  const { animar } = usePode3D();
  const progresso = useRef(0);
  const mouse = useRef({ x: 0, y: 0 });
  const [ato, setAto] = useState(0);

  // Scroll suave (Lenis) só quando o usuário aceita movimento.
  useEffect(() => {
    if (!animar) return undefined;
    const lenis = new Lenis({ lerp: 0.09 });
    let id = requestAnimationFrame(function quadro(t) {
      lenis.raf(t);
      id = requestAnimationFrame(quadro);
    });
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, [animar]);

  useEffect(() => {
    const aoRolar = () => {
      progresso.current = lerProgresso();
      setAto(atoDoProgresso(progresso.current));
    };
    const aoMover = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('pointermove', aoMover, { passive: true });
    return () => {
      window.removeEventListener('scroll', aoRolar);
      window.removeEventListener('pointermove', aoMover);
    };
  }, []);

  return (
    <div className="vitrine" style={{ '--cor-ato': COR_ATO[ato] }}>
      <Cena
        className="vitrine-cena"
        altura="100vh"
        rotulo="Carro 3D passando pelas etapas de uma ordem de serviço"
        camera={{ position: [3, 2.4, 7] }}
        reserva={<div className="vitrine-cena vitrine-cena-2d" aria-hidden="true" />}
      >
        <CenaVitrine progresso={progresso} mouse={mouse} />
      </Cena>

      <header className="vitrine-topo">
        <span className="vitrine-marca">OficinaPro</span>
        <Link to="/" className="btn btn-primario">
          Entrar
        </Link>
      </header>

      <nav className="vitrine-progresso" aria-label="Etapas">
        {ATOS.map((a, i) => (
          <span key={a.id} className={i === ato ? 'ativo' : ''} aria-current={i === ato ? 'step' : undefined}>
            {String(i + 1).padStart(2, '0')}
          </span>
        ))}
      </nav>

      <main>
        <section className="vitrine-abertura">
          <p className="vitrine-sobretitulo">Gestão de oficina mecânica</p>
          <h1 className="vitrine-titulo">
            Do portão
            <br />à entrega.
          </h1>
          <p className="vitrine-dica" aria-hidden="true">
            role para acompanhar ↓
          </p>
        </section>

        {ATOS.map((a, i) => (
          <section key={a.id} className="vitrine-ato" data-lado={i % 2 ? 'esq' : 'dir'}>
            <div className="vitrine-ato-cartao">
              <span className="vitrine-ato-num">{String(i + 1).padStart(2, '0')}</span>
              <h2>{a.titulo}</h2>
              <p>{a.texto}</p>
            </div>
          </section>
        ))}

        <section className="vitrine-final">
          <h2 className="vitrine-titulo">Abra a oficina.</h2>
          <Link to="/" className="btn btn-primario btn-grande">
            Entrar no painel
          </Link>
        </section>
      </main>
    </div>
  );
}
