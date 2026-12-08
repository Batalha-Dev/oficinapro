# Roteiro da apresentação — Nota 2 (10 minutos)

Dupla: **Gerente** (Batalha-Dev) e **Colega** (Joao-Vitor-v). Cada um apresenta o que entregou, conforme a divisão em [`docs/superpowers/specs/2026-12-08-experiencia-3d-design.md`](superpowers/specs/2026-12-08-experiencia-3d-design.md).

## Antes de entrar na sala (checklist)

- [ ] Docker Desktop aberto e "Engine running".
- [ ] `npm run demo:reset` (ou `powershell -File scripts\reset-demo.ps1`). Banco limpo, OS de #1 a #6 (a #6 acende todas as peças do carro no visualizador).
- [ ] `npm run dev`, com http://localhost:5173 aberto e **deslogado** (a tela de login tem a cena 3D).
- [ ] Abrir `http://localhost:5173/?fps` uma vez e conferir: **30 FPS ou mais** estáveis. Se ficar abaixo, ativar o plano B do 3D já antes de começar (veja abaixo).
- [ ] Janela do navegador em primeiro plano e **sem economia de energia** (aba oculta ou bateria fraca derrubam o FPS).
- [ ] Abas abertas: o app, o [kanban do GitHub](https://github.com/users/Batalha-Dev/projects/2/views/2), os [PRs fechados](https://github.com/Batalha-Dev/oficinapro/pulls?q=is%3Apr+is%3Aclosed) e o `DOCUMENTACAO_IA.md`.
- [ ] Um terminal pronto na raiz para rodar `npm test`.
- [ ] Ensaiar uma vez cronometrando. Cada bloco tem um tempo máximo: se estourar, pular para o próximo.

## Sequência

| Tempo | Quem | O que mostrar | O que falar |
|---|---|---|---|
| 0:00–1:00 | Gerente | Tela de login com o carro 3D girando ao fundo → entrar com `mecanico@oficinapro.com` / `oficina123` | O problema (oficinas controlam OS no papel/WhatsApp) e o objetivo da nota 2: uma experiência visual de nível profissional **sem** perder engenharia e gestão. |
| 1:00–2:30 | Gerente | Vitrine de abertura 3D com narrativa por scroll (#15) | Carro chega → vira OS → passa pelo kanban → entregue. Modelos procedurais: roda **offline**, sem CDN. |
| 2:30–4:00 | Colega | Painel: números do mês **contando**; passar o mouse nos cards (inclinação); **arrastar** a OS #4 de Aberta para Em andamento (mola ao soltar) | Profundidade só com CSS 3D + Motion, **sem WebGL**, para o painel continuar leve. A regra de status (RN5) é a mesma de antes: `kanban.js` não mudou. Animações < 300 ms. |
| 4:00–5:00 | Gerente | Abrir a OS #4 → visualizador 3D do veículo com as peças do serviço destacadas (#16) → adicionar "Carga de gás" R$ 150 → Concluir | 3D com propósito: a peça destacada vem dos serviços da OS. O total continua calculado **no servidor**, em centavos. |
| 5:00–6:00 | Colega | Clientes → editar e salvar (aviso "Cliente salvo") → abrir e fechar um modal; trocar de página (transição) | Microanimações com função: confirmam a ação. Com `prefers-reduced-motion` nada anima (mostrar a opção do sistema, se der tempo). |
| 6:00–7:15 | Colega | Console: `localStorage.setItem('oficinapro:3d','off')` → recarregar → login e telas em 2D; voltar com `removeItem`. Depois `?fps` na URL. | Fallback 2D: sem WebGL, PC lento ou erro de WebGL a tela troca sozinha (tabela em `docs/arquitetura.md`). Cada caso tem teste automatizado. |
| 7:15–8:30 | Gerente | GitHub: kanban (prints `docs/kanban-prints/04` → `05` → `06`), PRs da dupla com revisão, CI verde; terminal `npm test` | Gestão em dupla de verdade: issue → branch `colega/…` → PR revisado pelo gerente → merge. A CI roda os testes em Node 22 e 24. |
| 8:30–10:00 | Colega + Gerente | `DOCUMENTACAO_IA.md`: itens da nota 2 (14 em diante) | Postura crítica: o card cortado pelo `preserve-3d` achado no print, a medição de FPS falsa (aba oculta) que **não** registramos, o Node 26 fora da faixa. A IA errou, nós revisamos e corrigimos. |

> As partes do Gerente (#15 vitrine e #16 visualizador) dependem dessas issues estarem entregues no dia. Se não estiverem, o Gerente usa o tempo para mostrar a fundação 3D (`Cena`, `usePode3D`) e o Colega estende o bloco do painel.

## Plano B

| Problema na hora | Ação | Quem |
|---|---|---|
| **3D travando ou FPS < 30** | Clicar no botão **3D** no topo (painel ou vitrine, PR #40): as cenas viram 2D na hora. Sem o botão: `localStorage.setItem('oficinapro:3d','off')` no console e recarregar. | Colega |
| **3D não aparece** (sem WebGL no PC da sala) | Nada a fazer: a versão 2D entra sozinha. Mostrar o 3D pelos prints `docs/telas/06-login-3d.png` e `07-painel-kanban-3d.png`. | Gerente |
| Dados bagunçados ou IDs diferentes | `npm run demo:reset` (≈ 20 s) | Colega |
| Docker não sobe | Mostrar os prints em `docs/telas/` e explicar o caso do socket órfão (item 4 da documentação de IA) | Gerente |
| Porta 3333 ou 5173 ocupada | Fechar outros terminais (`npx kill-port 3333 5173`) e rodar `npm run dev` de novo | Colega |
| Estourou o tempo | Pular direto para o bloco 8:30 (documentação de IA), para não terminar sem mostrar o processo | Quem estiver falando |
| Esqueceu a senha | Está no README, seção "Como rodar" | — |

## Prints de apoio

| Arquivo | O que mostra |
|---|---|
| `docs/kanban-prints/04-melhorias-concluidas.png` | Início da nota 2: nota 1 concluída, antes das issues 3D |
| `docs/kanban-prints/05-nota2-meio.png` | Meio da nota 2: fundação 3D feita, PRs do Colega em revisão |
| `docs/kanban-prints/06-nota2-fim.png` | Fim da nota 2 (tirar depois do último merge) |
| `docs/telas/06-login-3d.png` | Login com o carro 3D ao fundo |
| `docs/telas/07-painel-kanban-3d.png` | Kanban com profundidade, card inclinado sob o mouse |
| `docs/telas/08-mobile-painel-3d.png` | Painel em 375 px (colunas planas no celular) |
