import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VisualizadorOS from './VisualizadorOS.jsx';

vi.mock('./CenaCanvas.jsx', () => ({ default: () => <div>canvas-3d</div> }));

const ITENS = [
  { id: 1, descricao: 'Troca de óleo' },
  { id: 2, descricao: 'Filtro de óleo' },
  { id: 3, descricao: 'Pastilhas de freio' },
  { id: 4, descricao: 'Mão de obra' },
];

describe('<VisualizadorOS />', () => {
  it('sem WebGL mostra só a legenda com as peças da OS e quantos itens cada uma tem', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    render(<VisualizadorOS itens={ITENS} selecionada={null} onSelecionar={vi.fn()} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Motor\s*2/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Freios\s*1/ })).toBeInTheDocument();
  });

  it('com WebGL mostra o carro 3D e a legenda', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    render(<VisualizadorOS itens={ITENS} selecionada={null} onSelecionar={vi.fn()} />);
    expect(screen.getByRole('img', { name: /2 peça\(s\)/ })).toBeInTheDocument();
    expect(await screen.findByText('canvas-3d')).toBeInTheDocument();
  });

  it('clicar na legenda seleciona a peça; clicar de novo desmarca', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const onSelecionar = vi.fn();
    const { rerender } = render(<VisualizadorOS itens={ITENS} selecionada={null} onSelecionar={onSelecionar} />);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole('button', { name: /Motor/ }));
    expect(onSelecionar).toHaveBeenLastCalledWith('motor');

    rerender(<VisualizadorOS itens={ITENS} selecionada="motor" onSelecionar={onSelecionar} />);
    expect(screen.getByRole('button', { name: /Motor/ })).toHaveAttribute('aria-pressed', 'true');
    await usuario.click(screen.getByRole('button', { name: /Motor/ }));
    expect(onSelecionar).toHaveBeenLastCalledWith(null);
  });

  it('avisa quando nenhum item da OS é ligado a uma peça', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    render(<VisualizadorOS itens={[{ id: 9, descricao: 'Mão de obra' }]} selecionada={null} onSelecionar={vi.fn()} />);
    expect(screen.getByText(/Nenhum item desta OS/)).toBeInTheDocument();
  });
});
