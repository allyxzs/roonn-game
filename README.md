# ⭐ Roonn: Caça às Estrelas

**O jogo pixel art do Roonn** — mova a estrelinha azul, colete estrelas douradas, gemas e corações, desvie das nuvens escuras e bata seu recorde.

Criado por **roonn** e **Allyson** — feito com 💙.

![Roonn em pixel art](assets/roonn-pixel.svg)

## 🎮 Print do jogo

![Print do jogo Caça às Estrelas em pixel art](assets/game-screenshot.svg)

> O print acima é a versão em SVG, que fica dentro do repositório. A versão em PNG (`assets/screenshot.png`, 720×960) é gerada localmente com `python3 tools/generate_media.py` — veja [Gerar prints e GIF](#-gerar-prints-e-gif).

## ✨ Animação

![Animação do jogo: o Roonn andando e as estrelas caindo](assets/game-animated.svg)

> A animação acima é a versão em SVG animado, que fica dentro do repositório. A versão em GIF (`assets/animation.gif`, 720×960, 6 quadros) também é gerada localmente com `python3 tools/generate_media.py`.

## 🕹️ Como jogar

Abra o `index.html` no navegador — não precisa instalar nada, nem criar conta.

Ou ative o GitHub Pages e jogue pelo link do site:

1. No repositório, vá em **Settings → Pages**
2. Em **Branch**, escolha `main` e a pasta `/ (root)`
3. Salve e abra o link que o GitHub mostrar

### Controles

| Tecla / gesto | O que faz |
|---|---|
| ← → ou A / D | Move o Roonn para os lados |
| Mouse | Clique e arraste: o Roonn segue o cursor |
| Dedo (celular) | Arraste na tela do jogo |
| Botões ◀ ▶ na tela | Movem o Roonn no celular |
| Espaço / Enter | Começa o jogo, pausa e continua |
| P | Pausa / continua |

### Regras e pontuação

| Item | Pontos | Efeito |
|---|---|---|
| ⭐ Estrela dourada | +10 | O item mais comum — colete sempre |
| ◆ Gema azul | +15 | Vale mais e cai um pouco mais rápido |
| ❄ Floco de neve | +5 | Vale pouco, mas ajuda no combo |
| ♥ Coração rosa | +25 | Vale muito **e devolve 1 vida** (até 3) |
| ☁ Nuvem escura | −1 vida | **Desvie!** Se as 3 vidas acabarem, é fim de jogo |

### Modos de jogo

| Modo | Como funciona |
|---|---|
| **60 segundos** (padrão) | Faça o máximo de pontos em 1 minuto. Quando o tempo acaba, o jogo termina — mesmo com vidas sobrando |
| **Infinito** | Sem tempo limite. O jogo só termina quando as 3 vidas acabam |

Escolha o modo na caixinha abaixo do jogo, antes de clicar em **COMEÇAR**.

### Níveis e combo

- **Nível:** a cada **100 pontos** você sobe de nível. O jogo fica mais rápido e os itens caem com mais frequência. O nível atual aparece no topo da página.
- **Combo:** colete vários itens seguidos sem deixar nenhum item bom cair no chão e sem bater numa nuvem para manter o combo aceso. O combo aparece no canto superior direito do jogo (`COMBO x4`, por exemplo). Se um item bom cair no chão ou você bater numa nuvem, o combo zera.
- **Recorde:** seu melhor placar fica salvo no navegador (`localStorage`), mesmo se fechar a página. O botão **Zerar recorde** apaga esse recorde.

## 🧩 Pixel art: como o jogo é desenhado

Nada aqui é imagem pronta. O jogo roda num canvas interno de **240×320 pixels** e é ampliado na tela com `image-rendering: pixelated` — sem suavizar nada. Cada pixel fica quadradinho, como nos jogos antigos.

Todos os personagens e itens são **sprites desenhados pixel a pixel** a partir de grades de texto em `game.js`. Por exemplo, o Roonn é uma grade 16×16 onde cada letra é uma cor:

```
.......BB.......
.......BB.......
......BBBB......
...BBBBBBBBBB...
..BBBBBBBBBBBB..
.BBBBBBBBBBBBBB.
BBBBBBBBBBBBBBBB
.BBBBBBBBBBBBBB.
..BBBBBBBBBBBB..
...BBBBBBBBBB...
..BBBB....BBBB..
.BBBB......BBBB.
.BBB........BBB.
```

- `B` = azul do Roonn (`#2563eb`)
- `.` = transparente
- Os olhinhos e a boquinha são desenhados por cima, também em pixels (quadrados de 2×2 e 4×1)

Os outros sprites seguem a mesma ideia:

| Sprite | Tamanho | Cores |
|---|---|---|
| Roonn, a estrela azul | 16×16 (ampliado ×2 no jogo) | azul `#2563eb`, branco, preto |
| Estrela dourada | 12×12 | dourado `#ffd700` |
| Gema azul | 12×12 | azul claro `#4da6ff` |
| Coração rosa | 12×12 | rosa `#ff6bdf` |
| Nuvem escura | 16×8 | cinza `#94a3b8` / `#64748b` |
| Floco de neve | 11×11 | branco `#ffffff` |

O cenário também é pixel art: céu em faixas de azul, lua quadrada com crateras, estrelas do fundo piscando em pixels de 2×2 e chão de neve com relevo.

A página inteira acompanha o estilo: fonte monoespaçada, bordas quadradas, sombras duras (sem blur) e botões com cara de botão de fliperama.

## 🔊 Som

Os sons são gerados na hora com **WebAudio** — não há nenhum arquivo de áudio no projeto. Cada ação tem um som diferente:

- Coletar estrela: bip agudo
- Gema: dois bips
- Coração: dois bips mais suaves
- Bater na nuvem: som grave
- Subir de nível / fim de jogo: sequência de notas

Use o botão **SOM: ON / OFF** no topo para ligar ou desligar.

## 🛠️ Tecnologias

- **HTML** — estrutura da página e do HUD (placar, vidas, nível)
- **CSS** — visual pixel art, layout responsivo e `image-rendering: pixelated`
- **JavaScript puro** — lógica do jogo, canvas 2D, sprites, colisão, sons e recorde
- **SVG** — `assets/roonn-pixel.svg`, `assets/game-screenshot.svg` e `assets/game-animated.svg` (prints que entram no repositório)
- **Python + Pillow** — `tools/generate_media.py` gera o PNG e o GIF localmente
- Sem frameworks, sem build, sem backend e sem login

## 📁 Estrutura

```
roonn-game/
├── index.html                  # página do jogo
├── style.css                   # visual pixel art
├── game.js                     # lógica, sprites e sons do jogo
├── assets/
│   ├── roonn.svg               # estrela do Roonn (versão vetorial)
│   ├── roonn-pixel.svg         # Roonn em pixel art
│   ├── game-screenshot.svg     # print do jogo (SVG, entra no repo)
│   ├── game-animated.svg       # animação do jogo (SVG, entra no repo)
│   ├── screenshot.png          # print em PNG, gerado localmente *
│   └── animation.gif           # animação em GIF, gerada localmente *
├── tools/
│   └── generate_media.py       # gera o PNG e o GIF a partir dos sprites
├── LICENSE                     # MIT
└── README.md
```

\* `screenshot.png` e `animation.gif` são arquivos binários gerados na sua máquina. Eles **não são enviados** no push automático (que só aceita arquivos de texto), mas você pode subi-los manualmente pela interface web do GitHub se quiser que o README mostre o PNG/GIF de verdade.

## 🖼️ Gerar prints e GIF

Para recriar o PNG e o GIF do jogo na sua máquina:

```bash
# na pasta do projeto
pip install Pillow
python3 tools/generate_media.py
# cria assets/screenshot.png (720x960)
# cria assets/animation.gif (720x960, 6 quadros)
```

O script desenha a mesma cena do jogo — céu em faixas, lua, Roonn andando, estrela, gema, coração e nuvem caindo — num canvas de 240×320 e amplia com `NEAREST`, para os pixels ficarem quadradinhos. Cada quadro do GIF move o Roonn e os itens um pouco, como no jogo de verdade.

## ▶️ Rodar localmente

```bash
# opção 1: só abrir o arquivo
# dê dois cliques em index.html

# opção 2: servidor local (recomendado)
python3 -m http.server
# abra http://localhost:8000
```

## 💙 Criado por

**roonn e Allyson** — boa sorte, e que as estrelas estejam com você! ⭐

## 📄 Licença

MIT — veja o arquivo [LICENSE](LICENSE).
