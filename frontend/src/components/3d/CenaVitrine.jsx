import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { Color, MathUtils } from 'three';
import Carro from './Carro.jsx';
import { COR_ATO, atoDoProgresso, posicaoCarro, anguloCamera } from '../../lib/vitrine.js';

const RAIO_CAMERA = 7.5;
// Tela em pé (celular) corta as laterais: afasta a câmera para o carro caber.
const raioPara = (aspecto) => (aspecto < 1 ? RAIO_CAMERA * Math.min(1.9, 0.8 / aspecto) : RAIO_CAMERA);
const cor = new Color();

// Piso da oficina: três faixas com as cores das colunas do kanban.
function Piso() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#1a1c20" roughness={0.85} />
      </mesh>
      {['#1c7ed6', '#f08c00', '#2b8a3e'].map((c, i) => (
        <mesh key={c} rotation={[-Math.PI / 2, 0, 0]} position={[(i - 1) * 4, 0.005, 1.6]}>
          <planeGeometry args={[3.6, 0.08]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.8} />
        </mesh>
      ))}
      <gridHelper args={[60, 60, '#2a2d33', '#22252a']} position={[0, 0.002, 0]} />
    </group>
  );
}

/**
 * Tudo que se move com o scroll e o mouse.
 * `progresso` e `mouse` são refs (não estado) para não re-renderizar o React a cada frame.
 */
export default function CenaVitrine({ progresso, mouse }) {
  const carro = useRef();
  const rodas = useRef([]);
  const luz = useRef();
  const destaque = useRef();
  const xAnterior = useRef(posicaoCarro(0));

  useFrame((state, dt) => {
    const p = progresso.current;
    const x = posicaoCarro(p);

    // carro e rodas girando conforme anda
    if (carro.current) carro.current.position.x = MathUtils.damp(carro.current.position.x, x, 6, dt);
    const andou = carro.current ? carro.current.position.x - xAnterior.current : 0;
    xAnterior.current = carro.current?.position.x ?? x;
    rodas.current.forEach((r) => r && (r.rotation.z -= andou / 0.36));

    // câmera orbita com o scroll e se inclina um pouco com o mouse
    const a = anguloCamera(p) + mouse.current.x * 0.15;
    const raio = raioPara(state.size.width / state.size.height);
    // câmera acompanha só 35% do carro: assim ele entra e sai de cena de verdade
    const alvoX = (carro.current?.position.x ?? 0) * 0.35;
    state.camera.position.x = MathUtils.damp(state.camera.position.x, alvoX + Math.sin(a) * raio, 4, dt);
    state.camera.position.z = MathUtils.damp(state.camera.position.z, Math.cos(a) * raio, 4, dt);
    state.camera.position.y = MathUtils.damp(state.camera.position.y, 2.4 + mouse.current.y * 0.6, 4, dt);
    state.camera.lookAt(alvoX, 0.7, 0);

    // luz que segue o mouse, na cor do ato atual
    cor.set(COR_ATO[atoDoProgresso(p)]);
    if (luz.current) {
      luz.current.position.set(alvoX + mouse.current.x * 4, 3, mouse.current.y * -3 + 2);
      luz.current.color.lerp(cor, 1 - Math.exp(-4 * dt));
    }
    if (destaque.current) destaque.current.color.lerp(cor, 1 - Math.exp(-4 * dt));
  });

  return (
    <>
      <fog attach="fog" args={['#14161a', 10, 26]} />
      <pointLight ref={luz} intensity={30} distance={14} />
      <spotLight ref={destaque} position={[0, 7, 0]} angle={0.5} penumbra={0.8} intensity={60} />
      <Carro ref={carro} rodasRef={rodas} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.6} scale={20} blur={2.4} far={3} />
      <Piso />
    </>
  );
}
