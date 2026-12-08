import { forwardRef, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Color, Group, Vector3 } from 'three';
import { indiceDaPintura, materialDaVariante } from '../../lib/pintura.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { PECAS } from '../../lib/pecas.js';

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
 * - `rodasRef.current[i]` recebe os grupos das 4 rodas (dianteiras primeiro) para girá-las de fora;
 * - `pecas = { motor: '#cor', freio: '#cor' }` acende as peças (ids de lib/pecas.js) nessa cor;
 * - `onPeca(id)` é chamado ao clicar numa peça acesa;
 * - `pintura` ('carmim' | 'perola' | 'grafite', lib/pintura.js) troca a variante de pintura sem recarregar o modelo.
 */

// Peça de um objeto: o prefixo mais longo que casa com ele ou com um ancestral
// ("WheelFrontLBrakeDisc" é freio, não roda, mesmo estando dentro de "WheelFrontL").
function pecaDoObjeto(obj) {
  let melhor = null;
  let tamanho = 0;
  for (let o = obj; o; o = o.parent) {
    for (const [id, peca] of Object.entries(PECAS)) {
      for (const prefixo of peca.nos) {
        if (o.name.startsWith(prefixo) && prefixo.length > tamanho) {
          melhor = id;
          tamanho = prefixo.length;
        }
      }
    }
  }
  return melhor;
}

const CarroReal = forwardRef(function CarroReal({ pecas = {}, onPeca, rodasRef, pintura }, ref) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const { scene, parser } = useGLTF(URL_CARRO, DRACO, false, comKtx2(gl));
  // Muda quando a pintura termina de trocar, para o destaque de peças ser reaplicado nos materiais novos.
  const [versaoPintura, setVersaoPintura] = useState(0);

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
    // Materiais agrupados por peça; guarda o brilho original para poder apagar o destaque depois.
    const mats = {};
    m.traverse((o) => {
      if (!o.isMesh) return;
      const peca = pecaDoObjeto(o);
      o.userData.peca = peca;
      if (!peca || !o.material.emissive) return;
      o.material.userData.emissiveOriginal = o.material.emissive.clone();
      o.material.userData.intensidadeOriginal = o.material.emissiveIntensity;
      (mats[peca] ??= []).push(o.material);
    });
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

  // Troca a pintura (#38): cada mesh com KHR_materials_variants recebe o material da variante,
  // pedido ao parser do glTF (que guarda em cache: a 2ª troca para a mesma cor é instantânea).
  // O modelo não é recarregado; o material novo é clonado porque o destaque de peças altera o brilho.
  useEffect(() => {
    const indice = indiceDaPintura(pintura);
    if (indice < 0 || !parser) return;
    let cancelado = false;
    const trocas = [];
    modelo.traverse((o) => {
      const mapeamentos = o.isMesh && o.userData.gltfExtensions?.KHR_materials_variants?.mappings;
      const idx = mapeamentos && materialDaVariante(mapeamentos, indice);
      if (idx == null) return;
      trocas.push(
        parser.getDependency('material', idx).then((mat) => {
          if (cancelado) return;
          const antigo = o.material;
          o.material = mat;
          parser.assignFinalMaterial(o);
          o.material = o.material.clone();
          if (o.material.emissive) {
            o.material.userData.emissiveOriginal = o.material.emissive.clone();
            o.material.userData.intensidadeOriginal = o.material.emissiveIntensity;
          }
          // A lista de materiais por peça (destaque) passa a apontar para o material novo.
          for (const lista of Object.values(materiais)) {
            const i = lista.indexOf(antigo);
            if (i >= 0) lista.splice(i, 1, o.material);
          }
          antigo.dispose();
        })
      );
    });
    Promise.all(trocas).then(() => {
      if (cancelado) return;
      setVersaoPintura((v) => v + 1);
      invalidate();
    });
    return () => {
      cancelado = true;
    };
  }, [pintura, modelo, parser, materiais, invalidate]);

  // Acende as peças pedidas com brilho na cor da peça; as outras voltam ao original.
  useLayoutEffect(() => {
    for (const [peca, lista] of Object.entries(materiais)) {
      const cor = pecas[peca];
      for (const mat of lista) {
        mat.emissive.copy(cor ? new Color(cor) : mat.userData.emissiveOriginal);
        mat.emissiveIntensity = cor ? 1.4 : mat.userData.intensidadeOriginal;
      }
    }
  }, [pecas, materiais, versaoPintura]);

  function clicar(e) {
    const peca = e.object.userData.peca;
    if (!onPeca || !peca || !pecas[peca]) return;
    e.stopPropagation();
    onPeca(peca);
  }

  function apontar(e) {
    const acesa = Boolean(onPeca && pecas[e.object.userData.peca]);
    document.body.style.cursor = acesa ? 'pointer' : '';
  }

  return (
    <group ref={ref}>
      {/* No arquivo o carro aponta para +z; giramos 90° para ele andar para +x como na vitrine. */}
      <group rotation-y={Math.PI / 2}>
        <group scale={escala} position={deslocamento}>
          <primitive
            object={modelo}
            onClick={clicar}
            onPointerMove={apontar}
            onPointerOut={() => (document.body.style.cursor = '')}
          />
        </group>
      </group>
    </group>
  );
});

export default CarroReal;
