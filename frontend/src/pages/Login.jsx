import { lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, sessao } from '../api/client.js';
import Cena from '../components/3d/Cena.jsx';
import { usePode3D } from '../components/3d/usePode3D.js';

// Lazy: o carro usa @react-three/fiber, que só deve ser baixado se houver 3D.
const CarroLogin = lazy(() => import('../components/3d/CarroLogin.jsx'));

// Usuário criado pelo seed (backend/prisma/seed.js). Só existe no banco local de demonstração,
// por isso pode ficar visível: é para o professor entrar e avaliar.
export const DEMO = { email: 'mecanico@oficinapro.com', senha: 'oficina123' };

export default function Login({ onEntrar }) {
  const [form, setForm] = useState({ email: '', senha: '' });
  const [falha, setFalha] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const { animar } = usePode3D();

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setFalha(null);
    try {
      const dados = await api.post('/auth/login', form);
      sessao.salvar(dados);
      onEntrar(dados);
    } catch (err) {
      setFalha(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      {/* Sem WebGL (ou PC lento) a reserva é null e fica só o gradiente 2D do .login */}
      <Cena className="login-cena" rotulo="Carro girando num elevador de oficina" camera={{ position: [0, 1.6, 10] }}>
        <CarroLogin animar={animar} />
      </Cena>
      <div className="login-faixa" aria-hidden="true" />
      <form className="login-cartao form" onSubmit={enviar}>
        <div className="login-marca">
          <span className="marca-icone" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />
            </svg>
          </span>
          <h1>OficinaPro</h1>
        </div>
        <p className="sub">Entre para abrir a oficina.</p>
        <label>
          E-mail
          <input
            type="email"
            required
            autoFocus
            autoComplete="username"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            required
            autoComplete="current-password"
            value={form.senha}
            onChange={(e) => setForm({ ...form, senha: e.target.value })}
          />
        </label>
        {falha && (
          <p className="erro-form" role="alert">
            {falha}
          </p>
        )}
        <button className="btn btn-primario btn-largo" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
        <Link to="/inicio" className="login-vitrine">
          Conheça o OficinaPro →
        </Link>
        <section className="login-demo" aria-labelledby="login-demo-titulo">
          <div className="login-demo-topo">
            <h2 id="login-demo-titulo">Acesso de demonstração</h2>
            <button type="button" className="btn btn-sm" onClick={() => setForm(DEMO)}>
              Preencher
            </button>
          </div>
          <dl>
            <dt>E-mail</dt>
            <dd>{DEMO.email}</dd>
            <dt>Senha</dt>
            <dd>{DEMO.senha}</dd>
          </dl>
        </section>
      </form>
    </main>
  );
}
