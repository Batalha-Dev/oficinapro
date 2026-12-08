import { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import Estudio from './Estudio.jsx';
import { Color, MathUtils } from 'three';
import Carro from './Carro.jsx';
import CarroReal from './CarroReal.jsx';
import { COR_ATO, atoDoProgresso, posicaoCarro, anguloCamera } from '../../lib/vitrine.js';

const RAIO_CAMERA = 7.5;
// Tela em pé (celular) corta as laterais: afasta a câmera para o carro caber.
const raioPara = (aspecto) => (aspecto < 1 ? RAIO_CAMERA * Math.min(1.9, 0.8 / aspecto) : RAIO_CAMERA);
const cor = new Color();

// Piso polido da oficina e três faixas nas cores das colunas do kanban.
function Piso() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        {/* Piso polido que reflete o estúdio de luz. O MeshReflectorMaterial (reflexo real)
            redesenha a cena duas vezes por quadro e derrubou para 30 FPS ao rolar. */}
        <meshStandardMaterial color="#121316" metalness={0.85} roughness={0.38} envMapIntensity={0.9} />
      </mesh>
      {['#1c7ed6', '#f08c00', '#2b8a3e'].map((c, i) => (
        <mesh key={c} rotation={[-Math.PI / 2, 0, 0]} position={[(i - 1) * 4, 0.005, 1.6]}>
          <planeGeometry args={[3.6, 0.06]} />
          <meshBasicMaterial color={c} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Tudo que se move com o scroll e o mouse.
 * `progresso` e `mouse` são refs (não estado) para não re-renderizar o React a cada frame.
 */
export default function CenaVitrine({ progresso, mouse, pintura }) {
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
      <fog attach="fog" args={['#0e0f12', 9, 24]} />
      <color attach="background" args={['#0e0f12']} />
      <Estudio />
      <pointLight ref={luz} intensity={22} distance={12} />
      <spotLight ref={destaque} position={[0, 7, 0]} angle={0.5} penumbra={0.8} intensity={60} />
      {/* Enquanto o modelo real (3,4 MB) carrega, o carro feito no código ocupa o lugar. */}
      <Suspense fallback={<Carro ref={carro} rodasRef={rodas} />}>
        <CarroReal ref={carro} rodasRef={rodas} pintura={pintura} />
      </Suspense>
      <ContactShadows position={[0, 0.012, 0]} opacity={0.75} scale={14} blur={2.2} far={2.5} resolution={512} />
      <Piso />
    </>
  );
}
