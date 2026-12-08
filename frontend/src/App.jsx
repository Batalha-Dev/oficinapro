import { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { sessao } from './api/client.js';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Painel from './pages/Painel.jsx';
import Clientes from './pages/Clientes.jsx';
import Veiculos from './pages/Veiculos.jsx';
import VeiculoHistorico from './pages/VeiculoHistorico.jsx';
import OrdemDetalhe from './pages/OrdemDetalhe.jsx';
import MedidorFPS from './components/3d/MedidorFPS.jsx';

// A vitrine traz o three.js: só é baixada por quem abre /inicio.
const Vitrine = lazy(() => import('./pages/Vitrine.jsx'));

export default function App() {
  const { pathname } = useLocation();
  const [usuario, setUsuario] = useState(() => sessao.ler()?.usuario ?? null);

  // A API dispara este evento quando recebe 401 (token vencido ou inválido).
  useEffect(() => {
    const sair = () => setUsuario(null);
    window.addEventListener('oficinapro:sessao-expirada', sair);
    return () => window.removeEventListener('oficinapro:sessao-expirada', sair);
  }, []);

  // Vitrine é pública: aparece com ou sem login.
  if (pathname === '/inicio')
    return (
      <Suspense fallback={<div className="vitrine" />}>
        <Vitrine />
        <MedidorFPS />
      </Suspense>
    );

  if (!usuario)
    return (
      <>
        <Login onEntrar={(d) => setUsuario(d.usuario)} />
        <MedidorFPS />
      </>
    );

  const sair = () => {
    sessao.limpar();
    setUsuario(null);
  };

  return (
    <>
      <MedidorFPS />
      <Routes>
        <Route element={<Layout usuario={usuario} onSair={sair} />}>
          <Route path="/" element={<Painel />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/veiculos" element={<Veiculos />} />
          <Route path="/veiculos/:id" element={<VeiculoHistorico />} />
          <Route path="/ordens/:id" element={<OrdemDetalhe />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
