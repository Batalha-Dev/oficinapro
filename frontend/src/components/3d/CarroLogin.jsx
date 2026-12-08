import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// Carro procedural (só primitivas, nada baixado da internet: roda offline na apresentação).
// Fica girando devagar num elevador de oficina atrás do formulário de login.
const RODAS = [
  [-1.1, 0.35, 0.8],
  [1.1, 0.35, 0.8],
  [-1.1, 0.35, -0.8],
  [1.1, 0.35, -0.8],
];

export default function CarroLogin({ animar = true }) {
  const grupo = useRef();

  useFrame((_, delta) => {
    if (animar && grupo.current) grupo.current.rotation.y += delta * 0.25;
  });

  return (
    <group ref={grupo} position={[3.1, -1.2, 0]}>
      {/* carroceria */}
      <mesh position={[0, 0.75, 0]}>
        <boxGeometry args={[3, 0.6, 1.5]} />
        <meshStandardMaterial color="#d9480f" metalness={0.4} roughness={0.35} />
      </mesh>
      {/* cabine */}
      <mesh position={[-0.15, 1.3, 0]}>
        <boxGeometry args={[1.7, 0.55, 1.35]} />
        <meshStandardMaterial color="#2b2f36" metalness={0.6} roughness={0.15} />
      </mesh>
      {RODAS.map((p) => (
        <mesh key={p.join()} position={p} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.3, 24]} />
          <meshStandardMaterial color="#111" roughness={0.8} />
        </mesh>
      ))}
      {/* elevador / piso da oficina */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.6, 48]} />
        <meshStandardMaterial color="#2a2d33" roughness={0.9} />
      </mesh>
      <gridHelper args={[14, 28, '#3a3e46', '#24272c']} position={[0, -0.03, 0]} />
    </group>
  );
}
