# OficinaPro 2.0 — Experiência 3D (Nota 2)

## Intenção
Elevar o OficinaPro para a apresentação da nota 2 com uma experiência visual no nível de sites
premiados (Lusion, Active Theory), sem perder o que a disciplina avalia: engenharia, gestão e
execução ao vivo. Trabalho em dupla real: gerente (Batalha-Dev + Claude) e colega (conta e Claude próprios).

## Caminho escolhido: B — 3D na vitrine e dentro do painel
- **Vitrine de abertura** (`/inicio`): cena 3D (React Three Fiber) com narrativa por scroll:
  carro chega → vira OS → passa pelo kanban → entregue. Login reaproveita a cena ao fundo.
- **Visualizador 3D na OS**: veículo girável; peças ligadas aos serviços da OS ficam destacadas
  (3D com propósito, não enfeite).
- **Kanban com profundidade**: inclinação e física ao arrastar via CSS 3D + Motion (sem WebGL,
  para o painel continuar rápido).

Descartados: A (3D só na vitrine — usuário quis mais); C (sem 3D — não atende o pedido).

## Restrições
- Roda 100% offline na apresentação: modelos procedurais ou dentro do repositório, sem CDN.
- Fallback 2D automático se WebGL falhar ou o PC for fraco; respeita `prefers-reduced-motion`.
- Node 22–24, Postgres 15–16 (PDF). Testes existentes continuam passando.
- Cada entrega: issue + PR revisado + linha no `DOCUMENTACAO_IA.md`.

## Stack (decisão do gerente)
`three`, `@react-three/fiber`, `@react-three/drei`, `motion`, `lenis`.

## Divisão
- **Gerente:** fundação 3D, vitrine, visualizador da OS, mapa serviço→peça, revisão de PRs, doc de IA.
- **Colega:** kanban com profundidade, fallback/desempenho, transições e microanimações,
  login com cena, testes, prints do kanban e roteiro da apresentação.

## Em aberto
Data da apresentação (define o polimento de cada parte).
