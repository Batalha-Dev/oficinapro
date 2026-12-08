import { useEffect, useState } from 'react';

// Conta quadros por segundo com requestAnimationFrame.
// Só aparece com ?fps na URL: serve para medir a máquina da apresentação (issue #19).
export function medirFps(aoMedir, janelaMs = 1000) {
  let quadros = 0;
  let inicio = performance.now();
  let id;
  const passo = (agora) => {
    quadros++;
    if (agora - inicio >= janelaMs) {
      aoMedir(Math.round((quadros * 1000) / (agora - inicio)));
      quadros = 0;
      inicio = agora;
    }
    id = requestAnimationFrame(passo);
  };
  id = requestAnimationFrame(passo);
  return () => cancelAnimationFrame(id);
}

export default function MedidorFPS() {
  const ativo = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('fps');
  const [fps, setFps] = useState(null);

  useEffect(() => (ativo ? medirFps(setFps) : undefined), [ativo]);

  if (!ativo) return null;
  return (
    <output className="medidor-fps" aria-label="Quadros por segundo">
      {fps ?? '…'} FPS
    </output>
  );
}
