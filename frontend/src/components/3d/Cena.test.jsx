import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Cena from './Cena.jsx';

vi.mock('./CenaCanvas.jsx', () => ({ default: () => <div>canvas-3d</div> }));

describe('Cena', () => {
  it('mostra a versão 2D quando não há WebGL', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    render(<Cena reserva={<p>versão 2D</p>} />);
    expect(screen.getByText('versão 2D')).toBeInTheDocument();
  });

  it('carrega o canvas quando há WebGL', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    render(<Cena reserva={<p>versão 2D</p>} rotulo="Carro 3D" />);
    expect(screen.getByRole('img', { name: 'Carro 3D' })).toBeInTheDocument();
    expect(await screen.findByText('canvas-3d')).toBeInTheDocument();
  });
});
