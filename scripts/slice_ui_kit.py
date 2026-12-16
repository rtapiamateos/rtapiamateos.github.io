"""Recorta insignias, cabezas del asistente e iconos del UI kit -> public/assets/ui/*.png"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import slice_sprites as ss  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "design/source/ui-asset-kit.jpg"
OUT = ROOT / "public/assets/ui"
GRID, PHASE = 73, 69  # rejilla de la hoja (px) y desfase de la primera línea
BASE_W = 1400         # coordenadas de abajo medidas sobre una vista de 1400 px de ancho

REGIONS = {
    "badge-dotnet": (84, 200, 262, 414), "badge-react": (290, 200, 476, 414), "badge-ai": (504, 200, 686, 414),
    "badge-certified": (912, 220, 1122, 395), "badge-60fps": (1130, 205, 1326, 405),
    "assistant-hello": (86, 826, 218, 984), "assistant-ok": (240, 826, 378, 984),
    "assistant-ai": (396, 826, 534, 984), "assistant-talk": (538, 826, 702, 984),
    "icon-folder": (876, 466, 978, 562), "icon-bat": (1006, 466, 1102, 558), "icon-floppy-kit": (744, 462, 852, 562),
}

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.int16)
h, w, _ = a.shape
bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
dist = np.abs(a - bg).max(axis=2)
k = w / BASE_W
OUT.mkdir(parents=True, exist_ok=True)
for name, box in REGIONS.items():
    x0, y0, x1, y1 = (int(v * k) for v in box)
    alpha = ss.edge_flood_alpha(dist[y0:y1, x0:x1], y0, x0, GRID, PHASE)
    tile = Image.fromarray(np.dstack([a[y0:y1, x0:x1].astype(np.uint8), alpha]), "RGBA")
    tile.thumbnail((256, 256), Image.LANCZOS)
    tile.save(OUT / f"{name}.png", optimize=True)
    print(name, tile.size)
