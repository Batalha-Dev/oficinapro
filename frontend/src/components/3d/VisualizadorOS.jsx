import { lazy, useMemo, useState } from 'react';
import Cena from './Cena.jsx';
import { usePode3D } from './usePode3D.js';
import { PECAS, pecasDaOS } from '../../lib/pecas.js';
import { PINTURA_PADRAO } from '../../lib/pintura.js';
import SeletorPintura from './SeletorPintura.jsx';

// O conteúdo 3D (three.js, drei, modelo) só é baixado quando a cena abre: o painel continua leve.
const CenaOS = lazy(() => import('./CenaOS.jsx'));

/**
 * Visualizador 3D da OS (#16): o carro com as peças dos itens da OS acesas.
 * Clicar numa peça (no carro ou na legenda) seleciona os itens dela na tabela.
 * Sem WebGL, fica só a legenda — que é a mesma informação em 2D.
 */
export default function VisualizadorOS({ itens, selecionada, onSelecionar }) {
  const { pode, animar } = usePode3D();
  const [pintura, setPintura] = useState(PINTURA_PADRAO);
  const mapa = useMemo(() => pecasDaOS(itens), [itens]);
  const ids = Object.keys(mapa);

  // Todas as peças da OS acesas na própria cor; com uma selecionada, só ela fica acesa.
  const cores = useMemo(() => Object.fromEntries(Object.keys(mapa).map((id) => [id, PECAS[id].cor])), [mapa]);

  const alternar = (id) => onSelecionar(selecionada === id ? null : id);

  const legenda = (
    <ul className="visualizador-legenda" aria-label="Peças desta OS">
      {ids.length === 0 && <li className="card-meta">Nenhum item desta OS está ligado a uma peça do carro.</li>}
      {ids.map((id) => (
        <li key={id}>
          <button
            type="button"
            className={selecionada === id ? 'ativa' : ''}
            aria-pressed={selecionada === id}
            onClick={() => alternar(id)}
            style={{ '--cor-peca': PECAS[id].cor }}
          >
            <span className="visualizador-ponto" aria-hidden="true" />
            {PECAS[id].nome}
            <span className="visualizador-qtd">{mapa[id].length}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="painel visualizador">
      <div className="visualizador-topo">
        <h2>Peças no carro</h2>
        {/* Só faz sentido com o carro 3D na tela. */}
        {pode && <SeletorPintura valor={pintura} onMudar={setPintura} />}
      </div>
      <Cena
        className="visualizador-cena"
        altura="300px"
        rotulo={`Carro 3D com ${ids.length} peça(s) desta OS destacadas`}
        camera={{ position: [4.2, 2.2, 4.6], fov: 35 }}
        reserva={null}
      >
        <CenaOS
          pecas={selecionada ? { [selecionada]: cores[selecionada] } : cores}
          onPeca={alternar}
          girar={animar && !selecionada}
          pintura={pintura}
        />
      </Cena>
      {legenda}
    </div>
  );
}
