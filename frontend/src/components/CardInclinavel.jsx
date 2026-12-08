import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

// Inclinação máxima do card (graus) quando o mouse está na borda.
const INCLINACAO = 8;
// Alias com maiúscula: o ESLint do projeto não enxerga uso em <MotionDiv>.
const MotionDiv = motion.div;
const MOLA = { stiffness: 260, damping: 20, mass: 0.6 };

// Envolve o conteúdo do card do kanban com profundidade:
// inclina seguindo o mouse e, só quando `entrar` é true (o card acabou de mudar
// de coluna), entra com uma mola. Carregar o painel não anima nada (issue #33).
// O arrastar continua sendo o drag nativo do <article> pai (kanban.js intacto).
export default function CardInclinavel({ arrastando, entrar = false, children }) {
  const semAnimacao = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, MOLA);
  const rotateY = useSpring(ry, MOLA);

  if (semAnimacao) return <div className="card-inclinavel">{children}</div>;

  function mover(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5; // -0.5 .. 0.5
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * INCLINACAO * 2);
    rx.set(-py * INCLINACAO * 2);
  }

  function zerar() {
    rx.set(0);
    ry.set(0);
  }

  return (
    <MotionDiv
      className="card-inclinavel"
      style={{ rotateX, rotateY, transformPerspective: 700 }}
      data-entrando={entrar || undefined}
      initial={entrar ? { scale: 0.92, y: -8, opacity: 0 } : false}
      animate={arrastando ? { scale: 1.04, y: -4, opacity: 1 } : { scale: 1, y: 0, opacity: 1 }}
      transition={{ type: 'spring', ...MOLA }}
      onMouseMove={mover}
      onMouseLeave={zerar}
    >
      {children}
    </MotionDiv>
  );
}
