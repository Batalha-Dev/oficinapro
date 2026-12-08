import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';

// Separado de Cena.jsx para o three.js (~600 kB) só ser baixado quando uma tela 3D abrir.
export default function CenaCanvas({ children, animar, camera, onDesempenhoRuim }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [4, 2.5, 6], fov: 40, ...camera }}
      frameloop={animar ? 'always' : 'demand'}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      {/* Só desiste do 3D depois de várias quedas seguidas e nunca com a aba escondida:
          aba em segundo plano desacelera o navegador e não significa PC fraco. */}
      <PerformanceMonitor
        flipflops={3}
        onFallback={() => {
          if (!document.hidden) onDesempenhoRuim?.();
        }}
      />
      <AdaptiveDpr pixelated />
      <color attach="background" args={['#14161a']} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.4} />
      <pointLight position={[-4, 2, -3]} intensity={18} color="#d9480f" />
      {children}
    </Canvas>
  );
}
