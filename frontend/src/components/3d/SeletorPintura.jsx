import { PINTURAS } from '../../lib/pintura.js';

// Três bolinhas para escolher a pintura do carro 3D (issue #38).
export default function SeletorPintura({ valor, onMudar, className = '' }) {
  return (
    <div className={`seletor-pintura ${className}`} role="group" aria-label="Cor da pintura">
      {PINTURAS.map((p) => (
        <button
          key={p.id}
          type="button"
          className="seletor-pintura-cor"
          style={{ '--amostra': p.amostra }}
          aria-pressed={valor === p.id}
          aria-label={p.nome}
          title={p.nome}
          onClick={() => onMudar(p.id)}
        />
      ))}
    </div>
  );
}
