import { Suspense } from 'react';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import CarroReal from './CarroReal.jsx';
import Carro from './Carro.jsx';
import Estudio from './Estudio.jsx';

// Conteúdo 3D do visualizador da OS (#16), carregado sob demanda pelo VisualizadorOS.
export default function CenaOS({ pecas, onPeca, girar, pintura }) {
  return (
    <>
      <Estudio />
      {/* Enquanto o modelo real carrega, aparece o carro feito no código. */}
      <Suspense fallback={<Carro />}>
        <CarroReal pecas={pecas} onPeca={onPeca} pintura={pintura} />
      </Suspense>
      <ContactShadows position={[0, 0.01, 0]} opacity={0.7} scale={8} blur={2.2} far={2} />
      <OrbitControls
        makeDefault
        target={[0, 0.6, 0]}
        enablePan={false}
        minDistance={4}
        maxDistance={9}
        maxPolarAngle={Math.PI / 2.1}
        autoRotate={girar}
        autoRotateSpeed={0.6}
      />
    </>
  );
}
