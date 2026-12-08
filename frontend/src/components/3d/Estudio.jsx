import { Environment, Lightformer } from '@react-three/drei';

// Estúdio de luz feito no código (Lightformers): dá reflexos brilhantes na pintura e no vidro
// sem baixar nenhum HDRI — continua funcionando offline.
export default function Estudio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#0b0c0e']} />
      {[-3, 0, 3].map((x) => (
        <Lightformer
          key={x}
          form="rect"
          intensity={2.4}
          position={[x, 5, 0]}
          rotation-x={Math.PI / 2}
          scale={[0.6, 8, 1]}
        />
      ))}
      <Lightformer
        form="rect"
        intensity={1.2}
        color="#d9480f"
        position={[-8, 2, -2]}
        rotation-y={Math.PI / 2}
        scale={[10, 1.2, 1]}
      />
      <Lightformer form="ring" intensity={0.8} position={[6, 3, 6]} scale={3} />
    </Environment>
  );
}
