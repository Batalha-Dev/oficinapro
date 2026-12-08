import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Painel from './Painel.jsx';

const ORDEM = {
  id: 7,
  status: 'ABERTA',
  descricaoProblema: 'Barulho ao frear',
  valorTotal: '150.00',
  abertaEm: '2026-12-01T10:00:00Z',
  veiculo: { placa: 'ABC1234', marca: 'Fiat', modelo: 'Uno', cliente: { nome: 'Ana' } },
};
const RESUMO = {
  faturamentoMes: 0,
  concluidasNoMes: 0,
  ticketMedio: 0,
  porStatus: { ABERTA: 1, EM_ANDAMENTO: 0 },
};

const resposta = (corpo) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(corpo) });

function mockApi() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
    if (String(url).endsWith('/resumo')) return resposta(RESUMO);
    if (String(url).endsWith('/ordens')) return resposta([ORDEM]);
    return resposta({});
  });
}

describe('<Painel /> kanban com profundidade', () => {
  test('arrastar o card inclinável para outra coluna ainda muda o status', async () => {
    const fetch = mockApi();
    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>
    );

    const card = (await screen.findByText('Barulho ao frear')).closest('article');
    expect(card.parentElement).toHaveClass('card-inclinavel');

    const destino = screen.getByRole('heading', { name: 'Em andamento' }).closest('.coluna');
    const dataTransfer = { setData: vi.fn(), effectAllowed: '' };
    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(destino, { dataTransfer });
    fireEvent.drop(destino, { dataTransfer });

    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/ordens/7/status'),
        expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ status: 'EM_ANDAMENTO' }) })
      )
    );
  });
});
