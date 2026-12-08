import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from './Login.jsx';
import { sessao } from '../api/client.js';

vi.mock('../components/3d/CenaCanvas.jsx', () => ({ default: () => <div>canvas-3d</div> }));

const resposta = (status, corpo) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(corpo) });

async function preencher() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('E-mail'), 'mecanico@oficinapro.com');
  await user.type(screen.getByLabelText('Senha'), 'qualquer');
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('<Login />', () => {
  test('login certo salva a sessão e avisa o App', async () => {
    const dados = { token: 't1', usuario: { id: 1, nome: 'Mecânico' } };
    vi.spyOn(globalThis, 'fetch').mockReturnValue(resposta(200, dados));
    const onEntrar = vi.fn();
    render(
      <MemoryRouter>
        <Login onEntrar={onEntrar} />
      </MemoryRouter>
    );
    await preencher();
    expect(onEntrar).toHaveBeenCalledWith(dados);
    expect(sessao.ler().token).toBe('t1');
  });

  test('login errado mostra a mensagem do servidor e não entra', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(resposta(401, { erro: 'E-mail ou senha incorretos' }));
    const onEntrar = vi.fn();
    render(
      <MemoryRouter>
        <Login onEntrar={onEntrar} />
      </MemoryRouter>
    );
    await preencher();
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos');
    expect(onEntrar).not.toHaveBeenCalled();
  });

  test('mostra o acesso de demonstração e preenche o formulário com um clique', async () => {
    render(
      <MemoryRouter>
        <Login onEntrar={vi.fn()} />
      </MemoryRouter>
    );
    const quadro = screen.getByRole('region', { name: 'Acesso de demonstração' });
    expect(quadro).toHaveTextContent('mecanico@oficinapro.com');
    expect(quadro).toHaveTextContent('oficina123');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Preencher' }));
    expect(screen.getByLabelText('E-mail')).toHaveValue('mecanico@oficinapro.com');
    expect(screen.getByLabelText('Senha')).toHaveValue('oficina123');
  });

  test('sem WebGL o login mostra só o fundo 2D e o formulário continua lá', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    render(
      <MemoryRouter>
        <Login onEntrar={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.queryByRole('img', { name: /carro/i })).not.toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
  });

  test('com WebGL a cena 3D aparece atrás do formulário', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});
    render(
      <MemoryRouter>
        <Login onEntrar={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByRole('img', { name: /carro/i })).toBeInTheDocument();
    expect(await screen.findByText('canvas-3d')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  });
});
