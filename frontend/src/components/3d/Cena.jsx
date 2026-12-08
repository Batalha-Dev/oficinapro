import { Component, Suspense, lazy, useState } from 'react';
import { usePode3D } from './usePode3D.js';

const CenaCanvas = lazy(() => import('./CenaCanvas.jsx'));

// Se o WebGL quebrar no meio da apresentação, cai para o 2D em vez de derrubar a página.
class ProtecaoErro extends Component {
  state = { erro: false };
  static getDerivedStateFromError() {
    return { erro: true };
  }
  render() {
    return this.state.erro ? this.props.reserva : this.props.children;
  }
}

/**
 * Cena 3D reutilizável (vitrine, login, visualizador da OS).
 *
 * <Cena reserva={<Versao2D />} altura="60vh">
 *   <meshStandardMaterial ... />
 * </Cena>
 *
 * Mostra `reserva` quando não há WebGL, quando o 3D foi desligado,
 * quando o canvas dá erro ou quando o desempenho cai demais.
 */
export default function Cena({ children, reserva = null, altura = '100%', camera, rotulo = 'Cena 3D', className }) {
  const { pode, animar } = usePode3D();
  const [lento, setLento] = useState(false);

  if (!pode || lento) return reserva;

  return (
    <div className={className} style={{ height: altura, position: 'relative' }} role="img" aria-label={rotulo}>
      <ProtecaoErro reserva={reserva}>
        <Suspense fallback={<div className="cena-carregando" aria-hidden="true" />}>
          <CenaCanvas animar={animar} camera={camera} onDesempenhoRuim={() => setLento(true)}>
            {children}
          </CenaCanvas>
        </Suspense>
      </ProtecaoErro>
    </div>
  );
}
