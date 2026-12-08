import { forwardRef } from 'react';
import { RoundedBox } from '@react-three/drei';

// Pintura com verniz (clearcoat) e vidro liso: refletem o estúdio de luz da cena.
const PINTURA = { color: '#ece8e1', metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 };
const VIDRO = { color: '#0d1218', metalness: 1, roughness: 0.04 };
const PNEU = { color: '#111214', roughness: 0.9 };
const ARO = { color: '#9aa0a6', metalness: 0.9, roughness: 0.25 };

// Rodas: [x, z]. Dianteiras em x positivo (o carro anda para +x).
export const RODAS = [
  [1.15, 0.78],
  [1.15, -0.78],
  [-1.15, 0.78],
  [-1.15, -0.78],
];

function Roda({ posicao, destaque, rodaRef }) {
  return (
    <group position={[posicao[0], 0.36, posicao[1]]} ref={rodaRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.26, 32]} />
        <meshStandardMaterial {...PNEU} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, Math.sign(posicao[1]) * 0.135]}>
        <cylinderGeometry args={[0.22, 0.22, 0.02, 24]} />
        <meshStandardMaterial {...ARO} emissive={destaque ?? '#000'} emissiveIntensity={destaque ? 2.2 : 0} />
      </mesh>
    </group>
  );
}

/**
 * Carro estilizado feito só com primitivas: nada para baixar, funciona offline.
 * `destaques` = { rodaDianteira: '#cor', farol: '#cor', ... } acende peças (usado também na #16).
 * `rodasRef` recebe os grupos das rodas para girá-las de fora.
 */
const Carro = forwardRef(function Carro({ destaques = {}, rodasRef }, ref) {
  return (
    <group ref={ref}>
      {/* carroceria */}
      <RoundedBox args={[3.2, 0.62, 1.55]} radius={0.22} smoothness={4} position={[0, 0.68, 0]} castShadow>
        <meshPhysicalMaterial
          {...PINTURA}
          emissive={destaques.carroceria ?? '#000'}
          emissiveIntensity={destaques.carroceria ? 0.6 : 0}
        />
      </RoundedBox>
      {/* cabine */}
      <RoundedBox args={[1.7, 0.55, 1.35]} radius={0.2} smoothness={4} position={[-0.2, 1.18, 0]} castShadow>
        <meshStandardMaterial {...VIDRO} />
      </RoundedBox>
      {/* faixa laranja de oficina */}
      <mesh position={[0, 0.62, 0.78]}>
        <boxGeometry args={[2.9, 0.06, 0.01]} />
        <meshStandardMaterial color="#d9480f" emissive="#d9480f" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.62, -0.78]}>
        <boxGeometry args={[2.9, 0.06, 0.01]} />
        <meshStandardMaterial color="#d9480f" emissive="#d9480f" emissiveIntensity={0.4} />
      </mesh>
      {/* faróis e lanternas */}
      {[0.5, -0.5].map((z) => (
        <group key={z}>
          <mesh position={[1.61, 0.74, z]}>
            <boxGeometry args={[0.02, 0.12, 0.34]} />
            <meshStandardMaterial
              color="#fff"
              emissive={destaques.farol ?? '#fff6e0'}
              emissiveIntensity={destaques.farol ? 4 : 1.6}
            />
          </mesh>
          <mesh position={[-1.61, 0.74, z]}>
            <boxGeometry args={[0.02, 0.1, 0.3]} />
            <meshStandardMaterial color="#300" emissive="#ff2a1a" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
      {RODAS.map((p, i) => (
        <Roda
          key={i}
          posicao={p}
          destaque={i < 2 ? destaques.rodaDianteira : destaques.rodaTraseira}
          rodaRef={(el) => {
            if (rodasRef) rodasRef.current[i] = el;
          }}
        />
      ))}
    </group>
  );
});

export default Carro;
