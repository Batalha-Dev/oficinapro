import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import { MotionConfig, motion } from 'motion/react';
import Cena from '../components/3d/Cena.jsx';
import CenaVitrine from '../components/3d/CenaVitrine.jsx';
import { usePode3D } from '../components/3d/usePode3D.js';
import { ATOS, COR_ATO, atoDoProgresso } from '../lib/vitrine.js';
import SeletorPintura from '../components/3d/SeletorPintura.jsx';
import { PINTURA_PADRAO } from '../lib/pintura.js';
import Botao3D from '../components/3d/Botao3D.jsx';

// Alias com maiúscula: o ESLint do projeto (sem plugin React) não enxerga uso em <motion.div>.
const MotionDiv = motion.div;
const ENTRADA = {
  initial: { opacity: 0, y: 40, filter: 'blur(8px)' },
  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport: { amount: 0.5 },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
};

function lerProgresso() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}

// Marcações "+" nas bordas, como uma régua de estúdio.
function Marcas() {
  return (
    <div className="vitrine-marcas" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i}>+</span>
      ))}
    </div>
  );
}

// Página pública de abertura (#15): a história de uma OS contada pelo scroll sobre uma cena 3D.
export default function Vitrine() {
  const { pode, animar } = usePode3D();
  const [pintura, setPintura] = useState(PINTURA_PADRAO);
  const raiz = useRef();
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
      // Barra de progresso via variável CSS: não re-renderiza o React a cada pixel.
      raiz.current?.style.setProperty('--progresso', progresso.current.toFixed(4));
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
    <MotionConfig reducedMotion="user">
      <div className="vitrine" ref={raiz} style={{ '--cor-ato': COR_ATO[ato] }}>
        <Cena
          className="vitrine-cena"
          altura="100vh"
          rotulo="Carro 3D passando pelas etapas de uma ordem de serviço"
          camera={{ position: [3, 2.4, 7] }}
          reserva={<div className="vitrine-cena vitrine-cena-2d" aria-hidden="true" />}
        >
          <CenaVitrine progresso={progresso} mouse={mouse} pintura={pintura} />
        </Cena>
        <div className="vitrine-grao" aria-hidden="true" />
        {/* Escolha da pintura do carro (#38): fica fixa no canto enquanto a página rola. */}
        {pode && <SeletorPintura className="vitrine-pintura" valor={pintura} onMudar={setPintura} />}

        <header className="vitrine-topo">
          <span className="vitrine-marca">OficinaPro</span>
          <p className="vitrine-manifesto">
            Gestão de oficina mecânica
            <br />
            do portão à entrega.
          </p>
          <div className="vitrine-acoes">
            <Botao3D className="botao-3d-vitrine" />
            <Link to="/" className="vitrine-botao">
              Entrar <span aria-hidden="true">●</span>
            </Link>
          </div>
        </header>

        <nav className="vitrine-progresso" aria-label="Etapas">
          <div className="vitrine-trilho" aria-hidden="true">
            <div className="vitrine-trilho-cheio" />
          </div>
          <ol>
            {ATOS.map((a, i) => (
              <li key={a.id} className={i === ato ? 'ativo' : ''} aria-current={i === ato ? 'step' : undefined}>
                <span>{String(i + 1).padStart(2, '0')}</span> {a.titulo}
              </li>
            ))}
          </ol>
        </nav>

        <main>
          <section className="vitrine-abertura">
            <MotionDiv {...ENTRADA}>
              <p className="vitrine-sobretitulo">OficinaPro · Nota 2</p>
              <h1 className="vitrine-titulo">
                Do portão
                <br />
                <em>à entrega.</em>
              </h1>
            </MotionDiv>
            <div className="vitrine-rodape">
              <Marcas />
              <span className="vitrine-dica">Role para explorar</span>
            </div>
          </section>

          {ATOS.map((a, i) => (
            <section key={a.id} className="vitrine-ato" data-lado={i % 2 ? 'esq' : 'dir'}>
              <MotionDiv className="vitrine-ato-cartao" {...ENTRADA}>
                <span className="vitrine-ato-num">{String(i + 1).padStart(2, '0')}</span>
                <h2>{a.titulo}</h2>
                <p>{a.texto}</p>
              </MotionDiv>
            </section>
          ))}

          <section className="vitrine-final">
            <MotionDiv {...ENTRADA}>
              <h2 className="vitrine-titulo">
                Abra a <em>oficina.</em>
              </h2>
            </MotionDiv>
            <Link to="/" className="vitrine-botao vitrine-botao-grande">
              Entrar no painel <span aria-hidden="true">→</span>
            </Link>
            {/* Crédito exigido pela licença CC-BY 4.0 do modelo 3D. */}
            <p className="vitrine-creditos">
              Modelo 3D “Car Concept” — Khronos Group, a partir de um modelo em domínio público de Unity Fan.{' '}
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
                CC-BY 4.0
              </a>
              . Logotipo removido.
            </p>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}
