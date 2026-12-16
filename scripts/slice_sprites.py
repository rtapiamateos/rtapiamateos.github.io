"""
Recorta automáticamente cada sprite de una hoja (fondo oscuro + rejilla) en PNGs
individuales con transparencia.

Uso:
    python scripts/slice_sprites.py [hoja.jpg] [carpeta_salida] [prefijo]

Por defecto procesa design/source/sprites-duo-90s.jpg -> public/assets/sprites/
Detección: un píxel es "fondo" si está cerca del color dominante del fondo; la
rejilla (líneas apenas más claras) también se considera fondo. Los objetos se
agrupan por componentes conexas sobre una máscara reducida y dilatada.
"""
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "design/source/sprites-duo-90s.jpg"
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "public/assets/sprites"
PREFIX = sys.argv[3] if len(sys.argv) > 3 else "sprite"

FG_THRESHOLD = 34      # distancia al fondo para considerar "objeto"
CELL = 8               # tamaño de celda para la máscara reducida
MIN_CELLS = 6          # descarta ruido
PAD = 6                # margen alrededor de cada recorte (px)
MAX_SIZE = 256         # lado máximo del PNG final

# Regiones de la hoja por defecto, en coordenadas de una vista 1200x1200: nombre -> (x0, y0, x1, y1)
KNOWN_REGIONS = [
    ("silver-dj", (170, 40, 520, 300)), ("gold-dj", (690, 40, 1040, 300)),
    ("silver-coding", (225, 305, 500, 475)), ("gold-coding", (730, 305, 1010, 475)),
    ("silver-wave", (235, 485, 470, 640)), ("gold-wave", (755, 485, 960, 640)),
    ("silver-thumbs", (235, 650, 440, 815)), ("gold-thumbs", (755, 650, 960, 815)),
    ("silver-chip", (235, 825, 480, 995)), ("gold-chip", (720, 825, 960, 995)),
    ("icon-floppy", (105, 1030, 230, 1155)), ("icon-cassette", (245, 1040, 395, 1150)),
    ("icon-crt", (410, 1010, 595, 1155)), ("icon-eq", (615, 1020, 765, 1155)),
    ("icon-cd", (775, 1030, 905, 1150)), ("icon-chip", (915, 1080, 990, 1150)),
    ("icon-jack", (990, 1075, 1050, 1150)), ("icon-headphones", (1050, 1075, 1120, 1150)),
]


def component_boxes(dil, gh, gw):
    seen = np.zeros_like(dil)
    boxes = []
    for y in range(gh):
        for x in range(gw):
            if dil[y, x] and not seen[y, x]:
                q = deque([(y, x)])
                seen[y, x] = True
                ys, xs, n = [y, y], [x, x], 0
                while q:
                    cy, cx = q.popleft()
                    n += 1
                    ys[0], ys[1] = min(ys[0], cy), max(ys[1], cy)
                    xs[0], xs[1] = min(xs[0], cx), max(xs[1], cx)
                    for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                        if 0 <= ny < gh and 0 <= nx < gw and dil[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            q.append((ny, nx))
                if n >= MIN_CELLS:
                    boxes.append((ys[0] * CELL, xs[0] * CELL, (ys[1] + 1) * CELL, (xs[1] + 1) * CELL))
    boxes.sort(key=lambda b: (b[0] // 200, b[1]))
    return boxes


BG_TOLERANCE = 13  # tolerancia del relleno de fondo (cubre la rejilla y el ruido JPEG)


def edge_flood_alpha(d: np.ndarray, oy: int = 0, ox: int = 0, grid: int = 0, phase: int = -3) -> np.ndarray:
    """Rellena desde los bordes todo lo que parece fondo; lo encerrado (visores, chaquetas) queda opaco."""
    hh, ww = d.shape
    bgish = d <= BG_TOLERANCE
    if grid:
        # líneas de la rejilla (cada `grid` px, ~5 px de grosor) cuentan como fondo si son oscuras
        gy = ((np.arange(hh) + oy - phase) % grid) < 7
        gx = ((np.arange(ww) + ox - phase) % grid) < 7
        on_grid = gy[:, None] | gx[None, :]
        bgish |= on_grid & (d <= 45)
    outside = np.zeros_like(bgish)
    q = deque()
    for y in range(hh):
        for x in (0, ww - 1):
            if bgish[y, x] and not outside[y, x]:
                outside[y, x] = True
                q.append((y, x))
    for x in range(ww):
        for y in (0, hh - 1):
            if bgish[y, x] and not outside[y, x]:
                outside[y, x] = True
                q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
            if 0 <= ny < hh and 0 <= nx < ww and bgish[ny, nx] and not outside[ny, nx]:
                outside[ny, nx] = True
                q.append((ny, nx))
    alpha = np.where(outside, 0, 255).astype(np.float32)
    # suaviza 1px el borde para evitar dientes de sierra al escalar
    soft = alpha.copy()
    soft[1:-1, 1:-1] = (alpha[1:-1, 1:-1] * 4 + alpha[:-2, 1:-1] + alpha[2:, 1:-1] + alpha[1:-1, :-2] + alpha[1:-1, 2:]) / 8
    return soft.astype(np.uint8)


def main() -> None:
    img = Image.open(SRC).convert("RGB")
    a = np.asarray(img).astype(np.int16)
    h, w, _ = a.shape

    # color de fondo = mediana del borde
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.abs(a - bg).max(axis=2)
    fg = dist > FG_THRESHOLD

    # máscara reducida
    gh, gw = h // CELL, w // CELL
    small = fg[: gh * CELL, : gw * CELL].reshape(gh, CELL, gw, CELL).mean(axis=(1, 3)) > 0.08
    # dilatación 2 celdas para unir partes de un mismo sprite
    dil = small.copy()
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            dil |= np.roll(np.roll(small, dy, 0), dx, 1)

    if PREFIX == "sprite" and SRC.name.startswith("sprites-duo"):
        # Hoja conocida: regiones aproximadas (fracciones 0..1) y recorte ajustado dentro de cada una
        regions = [(name, (x0 / 1200, y0 / 1200, x1 / 1200, y1 / 1200)) for name, (x0, y0, x1, y1) in KNOWN_REGIONS]
        ordered = []
        for name, (fx0, fy0, fx1, fy1) in regions:
            X0, Y0, X1, Y1 = int(fx0 * w), int(fy0 * h), int(fx1 * w), int(fy1 * h)
            sub = fg[Y0:Y1, X0:X1]
            # ignora la rejilla: filas/columnas casi enteras encendidas no cuentan
            ys = np.where(sub.sum(axis=1) > 2)[0]
            xs = np.where(sub.sum(axis=0) > 2)[0]
            if len(ys) == 0 or len(xs) == 0:
                continue
            ordered.append((Y0 + ys[0], X0 + xs[0], Y0 + ys[-1] + 1, X0 + xs[-1] + 1))
        names = [n for n, _ in KNOWN_REGIONS]
    else:
        ordered = component_boxes(dil, gh, gw)
        names = None

    OUT.mkdir(parents=True, exist_ok=True)
    for i, (y0, x0, y1, x1) in enumerate(ordered):
        y0, x0 = max(0, y0 - PAD), max(0, x0 - PAD)
        y1, x1 = min(h, y1 + PAD), min(w, x1 + PAD)
        alpha = edge_flood_alpha(dist[y0:y1, x0:x1], y0, x0, w // 8 if names else 0)
        rgba = np.dstack([a[y0:y1, x0:x1].astype(np.uint8), alpha])
        tile = Image.fromarray(rgba, "RGBA")
        tile.thumbnail((MAX_SIZE, MAX_SIZE), Image.LANCZOS)
        name = names[i] if names else f"{PREFIX}-{i:02d}"
        tile.save(OUT / f"{name}.png", optimize=True)
        print(f"{name:18s} box=({x0},{y0})-({x1},{y1}) -> {tile.size}")
    print(f"{len(ordered)} sprites -> {OUT}")


if __name__ == "__main__":
    main()
