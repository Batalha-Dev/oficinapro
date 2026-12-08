import { forwardRef, useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Color, Group, Vector3 } from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';

// Modelo e decodificadores servidos pelo próprio Vite (public/): nada vem da internet.
export const URL_CARRO = '/modelos/carro-conceito/carro.gltf';
const DRACO = '/decoders/draco/';
const BASIS = '/decoders/basis/';

// Mesmo tamanho do carro procedural antigo: ~3,4 de comprimento, rodas no chão (y = 0).
const COMPRIMENTO = 3.4;
const RODAS = ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR'];

let ktx2; // um único KTX2Loader por página (ele cria workers)
function comKtx2(gl) {
  return (loader) => {
    if (!ktx2) ktx2 = new KTX2Loader().setTranscoderPath(BASIS).detectSupport(gl);
    loader.setKTX2Loader(ktx2);
  };
}

/**
 * Carro realista ("Car Concept", Khronos, CC-BY 4.0; créditos em public/modelos/carro-conceito/CREDITOS.md).
 * Mesma interface do Carro procedural:
 * - `rodasRef.current[i]` recebe os grupos das 4 rodas (dianteiras primeiro) para girá-las de fora;
 * - `destaques = { rodaDianteira, rodaTraseira, farol, carroceria }` acende peças (usado na #16).
 */
const CarroReal = forwardRef(function CarroReal({ destaques = {}, rodasRef }, ref) {
  const gl = useThree((s) => s.gl);
  const { scene } = useGLTF(URL_CARRO, DRACO, false, comKtx2(gl));

  // Clona para poder ter mais de um carro na página e normaliza escala e posição.
  const { modelo, escala, deslocamento, rodas, materiais } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.castShadow = true;
      }
    });
    const caixa = new Box3().setFromObject(m);
    const tam = caixa.getSize(new Vector3());
    const e = COMPRIMENTO / Math.max(tam.x, tam.z);
    const centro = caixa.getCenter(new Vector3());
    // Cada roda do arquivo tem uma rotação própria "congelada": girar rotation.z faria ela bambolear.
    // Por isso cada uma ganha um pivô no centro dela, com o eixo z local alinhado ao eixo da roda
    // (o eixo x do pai, que no arquivo é a largura do carro). Girar pivo.rotation.z rola a roda.
    const r = RODAS.map((n) => {
      const roda = m.getObjectByName(n);
      const pivo = new Group();
      pivo.name = `${n}Pivo`;
      roda.parent.add(pivo);
      pivo.position.copy(roda.position);
      pivo.rotation.set(0, -Math.PI / 2, 0);
      pivo.updateMatrixWorld(true);
      pivo.attach(roda);
      return pivo;
    });
    const mats = {};
    for (const [chave, prefixos] of Object.entries({
      rodaDianteira: ['WheelFront'],
      rodaTraseira: ['WheelRear'],
      farol: ['BodyHeadlights'],
      carroceria: ['BodyHood', 'BodyRoofPanel', 'BodyPanelsColor', 'BodyDoor'],
    })) {
      mats[chave] = [];
      m.traverse((o) => {
        if (o.isMesh && prefixos.some((p) => o.name.startsWith(p) || o.parent?.name.startsWith(p)))
          mats[chave].push(o.material);
      });
    }
    return {
      modelo: m,
      escala: e,
      deslocamento: [-centro.x * e, -caixa.min.y * e, -centro.z * e],
      rodas: r,
      materiais: mats,
    };
  }, [scene]);

  useLayoutEffect(() => {
    if (rodasRef) rodas.forEach((r, i) => (rodasRef.current[i] = r));
  }, [rodas, rodasRef]);

  // Acende as peças pedidas (mesmo efeito do carro procedural: brilho emissivo na cor dada).
  useLayoutEffect(() => {
    for (const [chave, lista] of Object.entries(materiais)) {
      const cor = destaques[chave];
      for (const mat of lista) {
        if (!mat.emissive) continue;
        mat.emissive = new Color(cor ?? '#000');
        mat.emissiveIntensity = cor ? 1.6 : 0;
      }
    }
  }, [destaques, materiais]);

  return (
    <group ref={ref}>
      {/* No arquivo o carro aponta para +z; giramos 90° para ele andar para +x como na vitrine. */}
      <group rotation-y={Math.PI / 2}>
        <group scale={escala} position={deslocamento}>
          <primitive object={modelo} />
        </group>
      </group>
    </group>
  );
});

export default CarroReal;
