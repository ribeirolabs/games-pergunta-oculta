# 🕵️‍♂️ Pergunta Oculta (Couch Party Edition)

Um *party game* local de trivia e dedução projetado para ser jogado em grupo com tela compartilhada na TV. Uma pergunta secreta começa totalmente oculta e é revelada palavra por palavra enquanto os jogadores competem para adivinhar a resposta antes que o tempo acabe.

---

## 🎮 Como Funciona (Regras & Fluxo)

### 1. Configuração da Partida (Lobby)
* **Jogadores:** Cadastro de 2 a 8 jogadores com nome e cor/avatar distintivo.
* **Meta de Vitória:** Definição do número de rodadas (ex: 5, 10, 15) ou pontuação alvo.
* **Categorias:** Seleção opcional de temas (Geral, Cinema, História, Ciência, etc.).
* **Tempo por Turno:** Configurável por partida (`30s`, `45s`, **`60s` [Padrão]**, `90s` ou `Sem limite`).

### 2. Início da Rodada
* Uma pergunta secreta é sorteada e exibida com todas as palavras ocultas por blocos numerados (ex: ` ?`).
* A **categoria** da pergunta e a **pontuação final** (`?`) ficam visíveis desde o início.

### 3. Loop de Turno
Assim que o turno de um jogador começa, o cronômetro inicia a contagem regressiva:
1. **Escolha:** O jogador da vez escolhe o número de uma palavra ainda oculta.
2. **Revelação:** A palavra escolhida é revelada na tela.
3. **Palpite:** O jogador dá um palpite verbal para a resposta da pergunta antes do cronômetro zerar.
4. **Validação (Host/Grupo) ou Timeout:**
   * **Acertou:** O timer para, o jogador marca pontos, e a pergunta inteira + resposta oficial são reveladas. Avança para a próxima rodada.
   * **Errou ou Tempo Esgotado:** O turno encerra e a vez passa para o próximo jogador, mantendo todas as palavras já reveladas visíveis no tabuleiro.

### 4. Fim das Palavras & Pontuação
* **Tabuleiro Completo:** Se todas as palavras forem reveladas sem acerto, inicia-se uma rodada de *Palpite Livre* (quem responder primeiro leva) ou a rodada encerra sem pontuadores.
* **Cálculo de Pontos:** Quanto menos palavras reveladas, maior a pontuação:
  $$\text{Pontos} = (\text{Total de Palavras} - \text{Palavras Reveladas}) + 1$$

---

## 🖥️ Especificação de UI / UX (TV First)

A interface deve priorizar **alta legibilidade à distância** (tipografia grande, alto contraste) e navegação simples via mouse sem fio, teclado ou controle único.

### Telas e Estados

#### 1. Lobby / Setup
* Lista dinâmica para adicionar/remover jogadores e escolher cores.
* Controles segmentados ou *steppers* para:
  * Número de rodadas.
  * Seleção de categorias.
  * **Tempo por turno** (`30s`, `60s` [default], `90s`, `Infinito`).
* Botão principal de destaque: **Iniciar Jogo**.

#### 2. Palco Principal (Gameplay)
* **Header:** Indicador da rodada (`Rodada 2/10`), badge da categoria e placar compacto dos jogadores.
* **Indicador de Turno + Temporizador:**
  * Destaque visual claro (banner/card ativo) indicando o jogador da vez.
  * **Timer Visual:** Barra de progresso regressiva ou relógio circular acoplado ao jogador ativo com mudança de estado por cor:
    * *Normal:* Azul / Neutro.
    * *Atenção ($\le 15\text{s}$):* Amarelo / Laranja.
    * *Crítico ($\le 5\text{s}$):* Vermelho pulsante.
    * *Esgotado ($0\text{s}$):* Alerta visual de **"Tempo Esgotado!"**.
  * Botão discreto de **Pausar/Retomar Timer** (para discussões de validação de resposta).
* **Tabuleiro Central (A Pergunta):**
  * Grid flexível de *cards* representando cada palavra da frase.
  * *Estado Oculto:* Exibe o número da posição (`1`, `2`, `3`...) com visual interativo.
  * *Estado Revelado:* Animação de *flip* exibindo a palavra em fonte grande e nítida.
* **Painel de Controle do Turno:**
  * Botões grandes após revelação da palavra: **`Acertou!`** (verde) e **`Errou / Passar Vez`** (vermelho/neutro).
  * Botão auxiliar: **`Revelar Tudo`**.

#### 3. Fim de Rodada (Overlay / Modal)
* Exibe a pergunta completa, a **resposta oficial** em destaque, o vencedor da rodada e os pontos ganhos.
* Botão de ação: **Próxima Rodada**.

#### 4. Pódio / Fim de Jogo
* Ranking final destacando o campeão.
* Botões: **Jogar Novamente** (mantendo jogadores/configurações) e **Voltar ao Lobby**.

---

## 🎨 Diretrizes Visuais & Acessibilidade
* **Tema:** *Dark Mode* ou estética vibrante estilo *game show* para conforto visual em salas escuras.
* **Tipografia:** Fontes sem serifa e pesadas (`Bold`/`ExtraBold`). Tamanho mínimo equivalente a `24px–32px` para textos auxiliares e `48px+` para as palavras do tabuleiro e cronômetro.
* **Atalhos Sugeridos (Opcional):** Teclas numéricas (`1–9`) para revelar palavras rapidamente e `Barra de Espaço` para pausar/retomar o timer.

---

## 📦 Exemplo de Estrutura de Dados (JSON)

```json
{
  "id": "q-001",
  "category": "Cultura Pop",
  "question": "Qual o nome do martelo mágico usado pelo herói Thor?",
  "words": ["Qual", "o", "nome", "do", "martelo", "mágico", "usado", "pelo", "herói", "Thor?"],
  "answer": "Mjölnir"
}
```

## Ícones do Pergunta Oculta

| Arquivo | Uso |
|---|---|
| `favicon.svg` | Favicon moderno (versão simplificada, legível em 16px). |
| `favicon.ico` | Fallback com 16, 32 e 48 px. |
| `apple-touch-icon.png` | 180×180, sem cantos arredondados (o iOS arredonda sozinho). |
| `icon-192.png`, `icon-512.png` | Ícones do app (PWA), com cantos arredondados. |
| `icon-maskable-512.png` | Versão maskable para Android: fundo até a borda, desenho dentro da área segura de 80%. |
| `icon.svg` | Arte-fonte em vetor, 512×512. |

### `<head>`

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#24105A">
```

### `manifest.webmanifest`

```json
{
  "name": "Pergunta Oculta",
  "short_name": "Pergunta Oculta",
  "display": "fullscreen",
  "background_color": "#24105A",
  "theme_color": "#24105A",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```
