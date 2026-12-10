#!/usr/bin/env python3
"""
Gera os prints do jogo Roonn: Caça às Estrelas em pixel art:
um PNG e um GIF animado, desenhando os mesmos sprites do game.js.

    python3 tools/generate_media.py
    # cria assets/screenshot.png e assets/animation.gif

Precisa do Pillow:
    pip install Pillow

Os arquivos PNG/GIF são binários e NÃO entram no push automático
do repositório (o push por snapshot só aceita arquivos UTF-8).
Eles são gerados localmente para você ver / subir manualmente
pela interface web do GitHub, se quiser. O README usa as versões
em SVG (assets/game-screenshot.svg e assets/game-animated.svg),
que são texto, entram no repositório e o GitHub exibe como imagem.

O desenho é feito num canvas pequeno (240x320) e ampliado com
NEAREST, para os pixels ficarem quadradinhos, como no jogo.

Criado por roonn e Allyson.
"""

from __future__ import annotations

from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError as exc:  # pragma: no cover
    raise SystemExit("Pillow não encontrado. Rode: pip install Pillow") from exc

ROOT = Path(__file__).resolve().parent.parent
W, H = 240, 320
SCALE = 3  # 240x320 -> 720x960

PALETTE = {
    "B": (37, 99, 235), "L": (96, 165, 250), "D": (30, 64, 175),
    "Y": (255, 215, 0), "O": (245, 158, 11), "W": (255, 255, 255),
    "K": (15, 23, 42), "C": (77, 166, 255), "P": (255, 107, 223),
    "M": (192, 38, 211), "G": (148, 163, 184), "S": (100, 116, 139),
}

ROONN = [
    ".......BB.......",
    ".......BB.......",
    "......BBBB......",
    "......BBBB......",
    "...BBBBBBBBBB...",
    "..BBBBBBBBBBBB..",
    ".BBBBBBBBBBBBBB.",
    "BBBBBBBBBBBBBBBB",
    ".BBBBBBBBBBBBBB.",
    "..BBBBBBBBBBBB..",
    "...BBBBBBBBBB...",
    "..BBBB....BBBB..",
    ".BBBB......BBBB.",
    ".BBB........BBB.",
]
STAR = [
    ".....YY.....",
    ".....YY.....",
    "....YYYY....",
    "....YYYY....",
    ".YYYYYYYYYY.",
    "YYYYYYYYYYYY",
    ".YYYYYYYYYY.",
    "..YYYYYYYY..",
    ".YYYY..YYYY.",
    "YYYY....YYYY",
    "YYY......YYY",
    "YY........YY",
]
GEM = [
    "....CCCC....",
    "...CCCCCC...",
    "..CCCCCCCC..",
    ".CCCCCCCCCC.",
    "CCCCCCCCCCCC",
    ".CCCCCCCCCC.",
    "..CCCCCCCC..",
    "...CCCCCC...",
    "....CCCC....",
    ".....CC.....",
]
HEART = [
    "..PP..PP....",
    ".PPPPPPPP...",
    "PPPPPPPPPP..",
    "PPPPPPPPPP..",
    "PPPPPPPPPP..",
    ".PPPPPPPP...",
    "..PPPPPP....",
    "...PPPP.....",
    "....PP......",
]
CLOUD = [
    ".....GGGG.......",
    "...GGGGGGGG.....",
    "..GGGGGGGGGG....",
    ".GGGGGGGGGGGG...",
    "GGGGGGGGGGGGGG..",
    "GGGGGGGGGGGGGG..",
    ".SSSSSSSSSSSS...",
]


def draw_sprite(draw: ImageDraw.ImageDraw, grid, cx: int, cy: int, scale: int = 1):
    rows = len(grid)
    cols = max(len(r) for r in grid)
    x0 = cx - cols * scale // 2
    y0 = cy - rows * scale // 2
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            if ch == "." or ch not in PALETTE:
                continue
            draw.rectangle(
                [x0 + x * scale, y0 + y * scale,
                 x0 + (x + 1) * scale - 1, y0 + (y + 1) * scale - 1],
                fill=PALETTE[ch],
            )


def render_frame(frame: int) -> Image.Image:
    """frame 0..5: Roonn anda, os itens caem, as estrelas piscam."""
    img = Image.new("RGB", (W, H), (8, 16, 34))
    d = ImageDraw.Draw(img)
    bands = [(8, 16, 34), (10, 23, 48), (13, 30, 66),
             (16, 38, 80), (18, 46, 94), (30, 58, 138)]
    for i, color in enumerate(bands):
        d.rectangle([0, H * i // 6, W, H * (i + 1) // 6], fill=color)
    # lua pixelada (no centro, para não cobrir o HUD dos cantos)
    d.rectangle([111, 14, 128, 31], fill=(255, 215, 0))
    d.rectangle([115, 18, 118, 21], fill=(234, 179, 8))
    d.rectangle([123, 24, 126, 27], fill=(234, 179, 8))
    # estrelas do fundo
    for i, (x, y) in enumerate([(20, 30), (70, 60), (120, 25), (170, 70),
                                (40, 110), (200, 120), (90, 150), (30, 190)]):
        if (i + frame) % 2 == 0:
            d.rectangle([x, y, x + 1, y + 1], fill=(255, 255, 255))
    # HUD
    d.text((6, 4), "52s", fill=(255, 255, 255))
    d.text((190, 4), "COMBO x4", fill=(255, 215, 0))
    # itens caindo (deslocam com o quadro)
    draw_sprite(d, STAR, 64, 90 + frame * 14)
    draw_sprite(d, GEM, 158, 110 + frame * 12)
    draw_sprite(d, HEART, 110, 150 + frame * 10)
    draw_sprite(d, CLOUD, 200, 190 + frame * 6)
    # Roonn andando de um lado para o outro
    roonn_x = 120 + [-30, -15, 0, 15, 30, 15][frame]
    draw_sprite(d, ROONN, roonn_x, 272, scale=2)
    # olhinhos em pixels
    d.rectangle([roonn_x - 6, 269, roonn_x - 3, 272], fill=(255, 255, 255))
    d.rectangle([roonn_x + 2, 269, roonn_x + 5, 272], fill=(255, 255, 255))
    d.rectangle([roonn_x - 5, 270, roonn_x - 4, 271], fill=(15, 23, 42))
    d.rectangle([roonn_x + 3, 270, roonn_x + 4, 271], fill=(15, 23, 42))
    # chão de neve
    d.rectangle([0, H - 10, W, H], fill=(234, 246, 255))
    d.text((70, 296), "PONTOS 120 - NIVEL 2", fill=(255, 255, 255))
    return img.resize((W * SCALE, H * SCALE), Image.NEAREST)


def main() -> int:
    assets = ROOT / "assets"
    assets.mkdir(exist_ok=True)

    png = render_frame(2)
    png_path = assets / "screenshot.png"
    png.save(png_path)
    print(f"salvo: {png_path} ({png.size[0]}x{png.size[1]})")

    frames = [render_frame(f) for f in range(6)]
    gif_path = assets / "animation.gif"
    frames[0].save(gif_path, save_all=True, append_images=frames[1:],
                   duration=400, loop=0, optimize=True)
    print(f"salvo: {gif_path} ({len(frames)} quadros)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
