import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import Cena from './Cena.jsx';
import MedidorFPS, { medirFps } from './MedidorFPS.jsx';

// O canvas falso deixa o teste disparar "desempenho ruim" ou um erro de WebGL.
let canvasFalso = () => <div>canvas-3d</div>;
vi.mock('./CenaCanvas.jsx', () => ({ default: (props) => canvasFalso(props) }));

function comWebGL() {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
}

describe('fallback 2D', () => {
  it('troca pela versão 2D quando o desempenho cai', async () => {
    comWebGL();
    let avisar;
    canvasFalso = ({ onDesempenhoRuim }) => {
      avisar = onDesempenhoRuim;
      return <div>canvas-3d</div>;
    };
    render(<Cena reserva={<p>versão 2D</p>} />);
    await screen.findByText('canvas-3d');
    act(() => avisar());
    expect(screen.getByText('versão 2D')).toBeInTheDocument();
    expect(screen.queryByText('canvas-3d')).not.toBeInTheDocument();
  });

  it('troca pela versão 2D quando o WebGL quebra no meio', async () => {
    comWebGL();
    vi.spyOn(console, 'error').mockImplementation(() => {}); // React loga o erro capturado
    canvasFalso = () => {
      throw new Error('contexto WebGL perdido');
    };
    render(<Cena reserva={<p>versão 2D</p>} />);
    expect(await screen.findByText('versão 2D')).toBeInTheDocument();
  });

  it('com o 3D desligado manualmente (plano B) mostra só a versão 2D', () => {
    comWebGL();
    localStorage.setItem('oficinapro:3d', 'off');
    render(<Cena reserva={<p>versão 2D</p>} />);
    expect(screen.getByText('versão 2D')).toBeInTheDocument();
  });
});

describe('medidor de FPS', () => {
  it('fica escondido sem ?fps na URL', () => {
    render(<MedidorFPS />);
    expect(screen.queryByLabelText('Quadros por segundo')).not.toBeInTheDocument();
  });

  it('conta os quadros de uma janela de tempo', () => {
    let agora = 0;
    const fila = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => fila.push(cb));
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    vi.spyOn(performance, 'now').mockReturnValue(0);
    const aoMedir = vi.fn();
    const parar = medirFps(aoMedir, 1000);
    // quadros espaçados em ~16,7 ms; o 61º fecha a janela de 1 s
    for (let i = 0; i < 61; i++) {
      agora += 1000 / 60;
      fila.shift()(agora);
    }
    expect(aoMedir).toHaveBeenCalledWith(60);
    parar();
  });
});
