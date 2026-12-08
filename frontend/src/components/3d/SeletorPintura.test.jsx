import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SeletorPintura from './SeletorPintura.jsx';
import VisualizadorOS from './VisualizadorOS.jsx';

vi.mock('./CenaCanvas.jsx', () => ({ default: () => <div>canvas-3d</div> }));

describe('<SeletorPintura />', () => {
  it('mostra as 3 cores com nome e marca a escolhida com aria-pressed', async () => {
    const onMudar = vi.fn();
    render(<SeletorPintura valor="carmim" onMudar={onMudar} />);
    expect(screen.getByRole('group', { name: 'Cor da pintura' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vermelho carmim' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Pérola furta-cor' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Grafite' }));
    expect(onMudar).toHaveBeenCalledWith('grafite');
  });

  it('no visualizador da OS só aparece quando há 3D', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const { unmount } = render(<VisualizadorOS itens={[]} selecionada={null} onSelecionar={vi.fn()} />);
    expect(screen.queryByRole('group', { name: 'Cor da pintura' })).not.toBeInTheDocument();
    unmount();

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    render(<VisualizadorOS itens={[]} selecionada={null} onSelecionar={vi.fn()} />);
    expect(screen.getByRole('group', { name: 'Cor da pintura' })).toBeInTheDocument();
  });
});
