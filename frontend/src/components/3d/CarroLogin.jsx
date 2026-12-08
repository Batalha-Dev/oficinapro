import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import CarroReal from './CarroReal.jsx';

// Fundo do login: o mesmo carro realista da vitrine (modelo local, roda offline),
// girando devagar num elevador de oficina à direita do formulário.
export default function CarroLogin({ animar = true }) {
  const grupo = useRef();

  useFrame((_, delta) => {
    if (animar && grupo.current) grupo.current.rotation.y += delta * 0.25;
  });

  return (
    <>
      {/* Reflexos do metal: luzes de estúdio geradas na hora, sem HDR baixado. */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 1.5, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#d9480f" position={[6, 2, -4]} scale={3} />
      </Environment>
      <group position={[3.5, -1.2, 0]}>
        <group ref={grupo}>
          <CarroReal />
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <circleGeometry args={[2.6, 48]} />
          <meshStandardMaterial color="#2a2d33" roughness={0.9} />
        </mesh>
        <ContactShadows
          position={[0, 0.005, 0]}
          scale={7}
          blur={2.4}
          opacity={0.6}
          far={2}
          frames={animar ? Infinity : 1}
        />
        <gridHelper args={[14, 28, '#3a3e46', '#24272c']} position={[0, -0.02, 0]} />
      </group>
    </>
  );
}
