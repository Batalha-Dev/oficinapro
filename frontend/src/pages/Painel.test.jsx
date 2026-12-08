import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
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

describe('<Painel /> pelo teclado', () => {
  const montar = async () => {
    const fetch = mockApi();
    render(
      <MemoryRouter>
        <Painel />
      </MemoryRouter>
    );
    const card = await screen.findByRole('article', { name: /OS #7/ });
    return { fetch, card };
  };
  const patches = (fetch) => fetch.mock.calls.filter(([, op]) => op?.method === 'PATCH');
  const anuncio = () => document.querySelector('[aria-live]');

  test('Espaço pega, setas escolhem só colunas válidas e Espaço solta', async () => {
    const { fetch, card } = await montar();
    const user = userEvent.setup();
    card.focus();

    await user.keyboard(' ');
    expect(anuncio()).toHaveTextContent('OS #7 pega. Coluna: Em andamento');
    // De ABERTA só valem Em andamento e Cancelada (RN5): a seta pula Concluída.
    await user.keyboard('{ArrowRight}');
    expect(anuncio()).toHaveTextContent('Coluna: Cancelada');
    await user.keyboard('{ArrowRight}');
    expect(anuncio()).toHaveTextContent('Coluna: Em andamento');

    await user.keyboard(' ');
    await waitFor(() => expect(patches(fetch)).toHaveLength(1));
    expect(patches(fetch)[0][1].body).toBe(JSON.stringify({ status: 'EM_ANDAMENTO' }));
    expect(anuncio()).toHaveTextContent('OS #7 movida para Em andamento');
  });

  test('Esc cancela sem mudar o status', async () => {
    const { fetch, card } = await montar();
    const user = userEvent.setup();
    card.focus();
    await user.keyboard(' {ArrowRight}{Escape}');
    expect(anuncio()).toHaveTextContent('Movimento da OS #7 cancelado');
    expect(patches(fetch)).toHaveLength(0);
    expect(document.querySelector('.coluna-alvo')).toBeNull();
  });

  test('enquanto o card está pego, a coluna escolhida fica destacada', async () => {
    const { card } = await montar();
    const user = userEvent.setup();
    card.focus();
    await user.keyboard(' ');
    const emAndamento = screen.getByRole('heading', { name: 'Em andamento' }).closest('.coluna');
    expect(emAndamento).toHaveClass('coluna-alvo');
  });

  test('Espaço num botão do card continua sendo clique, não pega o card', async () => {
    const { fetch } = await montar();
    const user = userEvent.setup();
    screen.getByRole('button', { name: 'Iniciar' }).focus();
    await user.keyboard(' ');
    await waitFor(() => expect(patches(fetch)).toHaveLength(1));
    expect(anuncio()).toHaveTextContent('');
  });

  test('todos os cards entram na ordem do Tab', async () => {
    const { card } = await montar();
    expect(card).toHaveAttribute('tabindex', '0');
  });
});
