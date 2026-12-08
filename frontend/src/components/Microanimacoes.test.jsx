import { describe, expect, test, vi } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Contador from './Contador.jsx';
import Modal from './Modal.jsx';
import Salvo from './Salvo.jsx';
import { DURACAO } from '../lib/movimento.js';

function reduzirMovimento(reduzir) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduzir });
}

describe('microanimações', () => {
  test('todas as durações do painel ficam abaixo de 300 ms', () => {
    expect(DURACAO.contador * 1000).toBeLessThan(300);
    expect(DURACAO.modalSaida).toBeLessThan(300);
  });

  test('com prefers-reduced-motion o contador mostra o valor final na hora', () => {
    reduzirMovimento(true);
    render(<Contador valor={42} />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  test('com prefers-reduced-motion o modal fecha sem esperar a animação', async () => {
    reduzirMovimento(true);
    const onFechar = vi.fn();
    render(
      <Modal titulo="Teste" onFechar={onFechar}>
        oi
      </Modal>
    );
    await userEvent.setup().click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onFechar).toHaveBeenCalledTimes(1);
  });

  test('com movimento o modal toca a saída antes de fechar', async () => {
    reduzirMovimento(false);
    vi.useFakeTimers();
    const onFechar = vi.fn();
    render(
      <Modal titulo="Teste" onFechar={onFechar}>
        oi
      </Modal>
    );
    act(() => screen.getByRole('button', { name: 'Fechar' }).click());
    expect(document.querySelector('.modal-saindo')).not.toBeNull();
    expect(onFechar).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(DURACAO.modalSaida));
    expect(onFechar).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  test('o aviso de salvo some sozinho', () => {
    vi.useFakeTimers();
    const onSumir = vi.fn();
    render(<Salvo mensagem="Cliente salvo" onSumir={onSumir} />);
    expect(screen.getByRole('status')).toHaveTextContent('Cliente salvo');
    act(() => vi.advanceTimersByTime(DURACAO.salvo));
    expect(onSumir).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});

describe('<Modal /> fecha uma vez só', () => {
  test('dois Esc seguidos chamam onFechar uma vez', () => {
    reduzirMovimento(false);
    const onFechar = vi.fn();
    vi.useFakeTimers();
    render(
      <Modal titulo="Teste" onFechar={onFechar}>
        oi
      </Modal>
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.keyDown(window, { key: 'Escape' });
    act(() => vi.runAllTimers());
    vi.useRealTimers();
    expect(onFechar).toHaveBeenCalledTimes(1);
  });
});
