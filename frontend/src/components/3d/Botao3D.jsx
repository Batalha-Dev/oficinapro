import { definir3D, usePode3D } from './usePode3D.js';

// Botão de plano B: liga/desliga o 3D na hora, sem console nem recarregar (issue #30).
export default function Botao3D({ className = '' }) {
  const { motivo } = usePode3D();
  const ligado = motivo !== 'desligado';
  const semWebGL = motivo === 'sem-webgl';
  const rotulo = semWebGL ? '3D indisponível neste navegador' : ligado ? '3D ligado' : '3D desligado';

  return (
    <button
      type="button"
      className={`botao-3d ${ligado ? 'botao-3d-ligado' : ''} ${className}`}
      aria-pressed={ligado}
      aria-label={rotulo}
      title={semWebGL ? rotulo : `${rotulo}: clique para ${ligado ? 'desligar' : 'ligar'}`}
      onClick={() => definir3D(!ligado)}
      disabled={semWebGL}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 16V8l-9-5-9 5v8l9 5 9-5z" />
        <path d="M3.3 7 12 12l8.7-5M12 22V12" />
      </svg>
      <span>3D</span>
    </button>
  );
}
