# Pergunta Oculta: handoff da UI (React + Tailwind)

São as telas do party game **Pergunta Oculta**, convertidas do protótipo de design para React + TypeScript + Tailwind CSS v4. Os componentes só desenham a tela: recebem dados e callbacks por props. Toda a lógica do jogo (estado, timer, sincronização entre abas, IA) fica do lado de quem integra.

## O que muda em relação ao README do projeto

O design fechou algumas decisões que contradizem o README original. Nesses pontos, **vale este documento**:

| Tema | README do projeto | Decidido no design |
|---|---|---|
| Pontos | `(total − reveladas) + 1` | `total − reveladas`. Com 10 palavras e 4 reveladas, vale 6. |
| Todas as palavras reveladas | Palpite Livre **ou** rodada sem pontos | Rodada sem pontos ("Ninguém acertou", 0 pts). Não tem Palpite Livre. |
| Categoria | Badge no Palco e seleção no Lobby | Não aparece em nenhuma tela, para não dar dica da resposta. O campo `category` pode continuar nos dados. |
| Tempo por turno | Lobby com 30/60/90/∞ (as regras citam 45s) | 30s / 45s / 60s / 90s / ∞, com 60s como padrão. |
| Cor dos jogadores | Escolher a cor | Cada jogador escolhe um bichinho, e a cor vem dele (8 bichinhos com cores distintas). |
| Botões de ação | No Palco | Dois modos: o Palco com os botões (`mode="full"`, um único notebook) **ou** a TV só mostrando (`mode="tv"`) e o **Painel do apresentador** no notebook com as ações. |
| Painel do apresentador | Não existia | Tela nova: pergunta completa e resposta, revelar palavra específica, placar e próxima pergunta (gerar com IA ou escrever). |
| Animação de *flip* | Pedida | Continua pedida, mas **ainda não está implementada** nos componentes (ver "Interações e animações"). |

## Como usar

1. Dependências: `react` 18+ e `tailwindcss` 4.x (com `@tailwindcss/vite` ou o plugin PostCSS).
2. Copie a pasta `src/` para o seu projeto (ex.: `src/features/pergunta-oculta/`).
3. Importe o tema **uma vez** na raiz: `import './features/pergunta-oculta/theme.css'`.
   - O `theme.css` já faz `@import "tailwindcss"`. Se o seu projeto já tem um CSS que importa o Tailwind, mova o bloco `@theme` e os `@utility` para ele e apague as duas primeiras linhas.
   - As fontes (Lilita One e Nunito) vêm do Google Fonts pelo `@import url(...)`. Se preferir, use `<link>` no `index.html` ou hospede as fontes localmente.
4. Renderize cada tela dentro de `<ScreenFrame>`. Elas são desenhadas em tamanho fixo e o frame escala para caber na janela:
   - TV: 1920×1080
   - Painel do apresentador: 1440×900

```tsx
import { ScreenFrame, StageScreen } from './features/pergunta-oculta';

<div style={{ height: '100vh' }}>
  <ScreenFrame width={1920} height={1080}>
    <StageScreen mode="tv" {...props} />
  </ScreenFrame>
</div>
```

`src/preview/Preview.tsx` é uma página de demonstração com todas as telas ligadas a um estado simulado. É o melhor exemplo de como conectar as props.

## Telas

| Componente | Tamanho | O que é |
|---|---|---|
| `LobbyScreen` | 1920×1080 | Jogadores (2 a 8, nome e bichinho), rodadas (5/10/15), tempo por turno (30/45/60/90s ou sem limite), "Iniciar jogo". |
| `StageScreen` | 1920×1080 | Palco. `mode="full"` tem os botões de ação (jogo num único notebook). `mode="tv"` só mostra, e o painel controla. |
| `RoundEndOverlay` | sobre o Palco | Quem acertou e quantos pontos ganhou (ou "Ninguém acertou"), a pergunta completa, a resposta e "Próxima rodada". Use dentro de um container `relative` de 1920×1080. Na TV, omita `onNext`. |
| `PodiumScreen` | 1920×1080 | Pódio do 1º ao 3º, os demais no rodapé, "Voltar ao lobby" e "Jogar novamente". |
| `HostPanelScreen` | 1440×900 | Painel do apresentador. Mostra a pergunta completa e a resposta, revela palavras específicas, tem Acertou/Errou, pausa, placar e a **próxima pergunta** (gerar com IA, gerar outra, editar à mão). |

## Regras do jogo refletidas na UI

- **Pontos da rodada = palavras ainda ocultas** (`roundPoints`). Exemplo: 10 palavras com 4 reveladas valem 6 pontos. Se todas forem reveladas, ninguém pontua.
- **Turno em 2 passos** (`TurnStep`):
  - `'choose'`: o jogador escolhe uma palavra. Só nesse passo as cartas são clicáveis.
  - `'guess'`: o jogador dá o palpite. Errou ou o tempo acabou: a vez passa para o próximo e volta para `'choose'`.
- **Timer** (`timerLevel`): normal (azul), ≤15s atenção (amarelo), ≤5s crítico (vermelho, balançando), 0 esgotado. `secondsLeft: null` significa sem limite (∞). Há também o estado pausado.
- **Tabuleiro**:
  - Até 10 palavras: 5 colunas com cartas de 200px de altura.
  - Até 15: 5 colunas, cartas e fonte um pouco menores.
  - Até 20: 5 colunas em 4 linhas, fonte menor.
  - Mais de 20: 6 colunas.
  - A última palavra revelada tem borda e sombra rosa.
- **Duas abas**: a TV abre o Palco em `mode="tv"`, e o notebook abre o `HostPanelScreen`. As duas precisam do mesmo estado (sugestão: `BroadcastChannel` para abas no mesmo navegador, ou um WebSocket). O selo "TV conectada" vem da prop `tvConnected`.
- **Categorias** não aparecem em nenhuma tela, de propósito: a categoria não deve dar dica da resposta.

## Regras visuais (seguir em qualquer tela nova)

- Fundo roxo com bolinhas (`bg-dots`). Os cards têm borda grossa `border-ink` e uma sombra dura deslocada (`shadow-sticker-*`). Não usar gradientes nem sombras desfocadas.
- **Texto nunca leva sombra.** Quando o texto precisa de destaque, use contorno: `text-outline-N` desenha um contorno ink de N px. Textos dentro de cards ficam sem contorno.
- **Amarelo com moderação.** Ele marca: cartas ocultas, o jogador da vez no placar, a opção selecionada e a resposta.
- Rosa é a cor dos pontos ("Vale X pts", "+6 pts") e da última palavra revelada. Azul é a cor do passo do turno e do timer normal.
- Fontes: `font-display` (Lilita One) para títulos, números e palavras do tabuleiro. `font-body` (Nunito 800/900) para o resto.
- Cada jogador é um bichinho (`Animal`), e a cor do jogador vem dele (`ANIMAL_COLOR`). Há 8 bichinhos, um para cada jogador possível.

## Handoff de UI

Escopo: implementar as telas e os componentes visuais. A lógica do jogo (estado da partida, sincronização entre abas, IA) fica fora daqui: as telas recebem tudo por props.

### Estados de cada tela

| Tela | Estado | Como reproduzir (props) | Referência |
|---|---|---|---|
| Lobby | padrão (4 jogadores) | `players` com 4 itens | `reference/lobby.png` |
| Lobby | mínimo / máximo | 2 jogadores: o "remover" fica desabilitado. 8 jogadores: o "Adicionar jogador" some | não tem imagem |
| Palco | passo "escolha" | `step="choose"`, as cartas ocultas são clicáveis | `reference/stage15-choose.png` |
| Palco | passo "palpite" | `step="guess"`, `latestRevealed` com borda e sombra rosa | `reference/stage.png` |
| Palco | modo TV | `mode="tv"`, sem a barra de botões e com cartas não clicáveis | `reference/stage-tv.png` |
| Palco | 15 e 20 palavras | `question.words` com 15 ou 20 itens | `reference/stage15-choose.png`, `reference/stage20.png` |
| Palco | timer | `secondsLeft`: 42 (normal), 12 (atenção), 4 (crítico), 0 (esgotado), `null` (∞), `paused` | ver `TIMER_STYLE` |
| Fim de rodada | alguém acertou | `result={{ type: 'winner', player, points }}` | `reference/round-end.png` |
| Fim de rodada | ninguém acertou | `result={{ type: 'none' }}` | `reference/round-none.png` |
| Pódio | 4 jogadores | o 4º vai para o rodapé | `reference/podium.png` |
| Pódio | 2 ou 3 jogadores | sem as colunas que faltam | não tem imagem |
| Painel | padrão / 20 palavras | igual ao Palco | `reference/host.png`, `reference/host20.png` |
| Painel | editar próxima pergunta | clique em "Editar" | não tem imagem |
| Painel | TV desconectada | `tvConnected={false}`, o ponto fica vermelho | não tem imagem |

### Interações e animações

| Elemento | Comportamento |
|---|---|
| Botões e cartas clicáveis | Ao pressionar, afundam na direção da sombra (`translate 4px` + sem sombra). O foco do teclado mostra um anel azul (`outline brand-cyan`). |
| Revelar palavra | **A implementar.** O spec pede um *flip* da carta: girar 180° no eixo Y em cerca de 400 ms, com a face amarela (número) virando a branca (palavra). Hoje a carta só troca. |
| Timer | O anel diminui com transição linear de 1 s. No crítico e no esgotado, balança (`animate-wobble`). |
| Fim de rodada | **Sugestão:** fade do fundo + o card entrando de baixo com leve escala, em 200 a 300 ms. Hoje aparece direto. |
| Lobby: avatar | Clicar no avatar troca para o próximo bichinho livre (a cor muda junto). |
| Painel: palavras | Só são clicáveis no passo "escolha". No passo "palpite", o texto de ajuda muda para "Aguardando o palpite do jogador". |
| Painel: editar | Esc ou o "X" fecham. "Salvar" fica desabilitado sem pergunta ou sem resposta. Mexer no texto muda a origem de "Gerada por IA" para "Escrita por você". |
| Atalhos (opcional) | O spec sugere as teclas 1–9 para revelar palavras e Espaço para pausar. Não estão implementados; se entrarem, só valem no Palco em modo `full` e no Painel. |

### Acessibilidade

- As cartas ocultas e os avatares do Lobby são `<button>` com `aria-label` ("Revelar palavra 3", "Trocar bichinho de Bia").
- O passo do turno tem `aria-live="polite"`, o timer tem `role="timer"` e os diálogos têm `role="dialog"` + `aria-modal`.
- Mantenha o contraste ao mudar cores: texto `muted` (#B9A6E8) sobre `panel` (#3D1F8C) só passa com 18px ou mais em negrito.

### Checklist de aceite

- [ ] Cada tela bate com a imagem em `reference/` em 1920×1080 (ou 1440×900 no Painel), com a fonte Lilita One carregada.
- [ ] Todos os estados da tabela acima podem ser mostrados só mudando props.
- [ ] Nenhum texto usa `text-shadow`: destaques usam `text-outline-*`.
- [ ] Com 20 palavras, nenhuma palavra ou número encosta na borda da carta, no Palco e no Painel.
- [ ] O `ScreenFrame` mantém a proporção ao redimensionar a janela, sem barra de rolagem.
- [ ] Os botões têm o efeito de afundar e o foco visível pelo teclado.
- [ ] A animação de *flip* ao revelar está implementada.

## Estrutura

```
src/
  theme.css              tokens (@theme) + utilitários (text-outline-*, bg-dots)
  types.ts               Player, Question, TurnStep, TimerValue, StageMode, RoundResult…
  lib/game.ts            roundPoints, timerLevel, TIMER_STYLE, STEP_LABEL, splitWords
  components/            Avatar (+ 8 bichinhos em SVG), Button, TimerRing, ScreenFrame, icons, stage.tsx (peças do Palco)
  screens/               LobbyScreen, StageScreen, RoundEndOverlay, PodiumScreen, HostPanelScreen
  data/mock.ts           jogadores e perguntas de exemplo (10, 15 e 20 palavras)
  preview/Preview.tsx    demonstração de todas as telas (aceita #lobby, #stage, #stage-tv, #round-end, #round-none, #podium, #host)
  index.ts               exports públicos
reference/               imagens de referência de cada tela/estado
```

## Observações para quem for implementar

- As imagens em `reference/` foram geradas sem acesso ao Google Fonts, por isso usam uma fonte genérica no lugar de Lilita One. O layout, as cores e os tamanhos estão corretos. A fonte final é a Lilita One.
- A IA da próxima pergunta é simulada no preview. Ligue `onGenerateDraft(theme)` e `onRegenerateNext()` ao seu backend. A pergunta gerada deve vir com `question` e `answer`. As palavras saem de `splitWords(question)`.
- Os componentes não foram checados com `tsc` contra `@types/react`, porque o ambiente onde foram gerados não tinha os tipos. Eles compilam com esbuild e renderizam sem erros. Rode o type-check do seu projeto ao integrar.
- Os tamanhos estão em px de propósito: as telas são fixas e escaladas pelo `ScreenFrame`, então funcionam igual em qualquer TV.
