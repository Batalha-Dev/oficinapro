import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Botao3D from './Botao3D.jsx';
import Cena from './Cena.jsx';

vi.mock('./CenaCanvas.jsx', () => ({ default: () => <div>canvas-3d</div> }));

function comWebGL(disponivel = true) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(disponivel ? {} : null);
}

function Tela() {
  return (
    <>
      <Botao3D />
      <Cena reserva={<p>versão 2D</p>} />
    </>
  );
}

describe('<Botao3D />', () => {
  it('clicar desliga o 3D na hora e a cena vira 2D, sem recarregar', async () => {
    comWebGL();
    const user = userEvent.setup();
    render(<Tela />);
    expect(await screen.findByText('canvas-3d')).toBeInTheDocument();

    const botao = screen.getByRole('button', { name: '3D ligado' });
    expect(botao).toHaveAttribute('aria-pressed', 'true');
    await user.click(botao);

    expect(screen.getByText('versão 2D')).toBeInTheDocument();
    expect(screen.queryByText('canvas-3d')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3D desligado' })).toHaveAttribute('aria-pressed', 'false');
    expect(localStorage.getItem('oficinapro:3d')).toBe('off');
  });

  it('clicar de novo religa o 3D', async () => {
    comWebGL();
    localStorage.setItem('oficinapro:3d', 'off');
    const user = userEvent.setup();
    render(<Tela />);
    expect(screen.getByText('versão 2D')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '3D desligado' }));
    expect(await screen.findByText('canvas-3d')).toBeInTheDocument();
    expect(localStorage.getItem('oficinapro:3d')).toBeNull();
  });

  it('sem WebGL o botão fica desabilitado e explica o motivo', () => {
    comWebGL(false);
    render(<Botao3D />);
    expect(screen.getByRole('button', { name: '3D indisponível neste navegador' })).toBeDisabled();
  });
});
