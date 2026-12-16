"""
Recorta las hojas de giro del casco (Gemini) en PNGs transparentes + máscara de visera:

  design/source/helmet-yaw.jpg   -> 2 filas x 9: perfil izq. -> frente | frente -> perfil der.
                                    => public/assets/helmet/y-8.png ... y8.png  (~11° por paso)
  design/source/helmet-pitch.jpg -> 2 filas x 5: desde abajo -> frente | frente -> desde arriba
                                    => public/assets/helmet/p5.png ... p1.png, p-1.png ... p-4.png

La visera la pinta la web encima (texto LED o ecualizador en vivo), así que basta con la
geometría de las hojas "sin música"; las hojas con ecualizador quedan solo como referencia.
Genera también src/data/helmetFrames.ts con tamaños, anclas y caja de visera.
"""
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SHEETS = ROOT / "design/source"
OUT = ROOT / "public/assets/helmet"

TOLERANCE = 30      # distancia máx. al color de fondo para considerarlo fondo
PAD = 8
MAX_W = 640


def flood_background(rgb: np.ndarray) -> np.ndarray:
    """Máscara de fondo: relleno desde los bordes de todo lo oscuro/azulado parecido al fondo."""
    h, w, _ = rgb.shape
    lum = rgb.max(axis=2)
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.abs(rgb - bg).max(axis=2)
    # fondo = cerca del color base, o muy oscuro (viñeta/sombra), o líneas de rejilla grisáceas tenues
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    bgish = (dist <= TOLERANCE) | (lum < 26)
    seen = np.zeros((h, w), bool)
    q = deque()
    for y in range(h):
        for x in (0, w - 1):
            if bgish[y, x]:
                seen[y, x] = True
                q.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if bgish[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
            if 0 <= ny < h and 0 <= nx < w and bgish[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                q.append((ny, nx))
    return seen


def _shift_all(m: np.ndarray, r: int, op) -> np.ndarray:
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            out = op(out, np.roll(np.roll(m, dy, 0), dx, 1))
    return out


def keep_main_blob(fg: np.ndarray, r: int = 3) -> np.ndarray:
    """Apertura morfológica: borra líneas finas (rejilla) y conserva solo las piezas grandes."""
    eroded = _shift_all(fg, r, np.logical_and)
    h, w = fg.shape
    labels = np.zeros((h, w), np.int32)
    sizes: dict[int, int] = {}
    lab = 0
    for y, x in zip(*np.where(eroded)):
        if labels[y, x]:
            continue
        lab += 1
        n = 0
        q = deque([(y, x)])
        labels[y, x] = lab
        while q:
            cy, cx = q.popleft()
            n += 1
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < h and 0 <= nx < w and eroded[ny, nx] and not labels[ny, nx]:
                    labels[ny, nx] = lab
                    q.append((ny, nx))
        sizes[lab] = n
    biggest = max(sizes.values())
    # conserva piezas grandes (casco, auricular separado por sombra), descarta restos de rejilla
    keep = [k for k, n in sizes.items() if n >= biggest * 0.08]
    main_blob = np.isin(labels, keep)
    return _shift_all(main_blob, r + 1, np.logical_or) & fg


def visor_mask(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """Máscara de la visera partiendo del texto verde: por columnas crece solo por cristal oscuro."""
    h, w, _ = rgb.shape
    inside = alpha > 200
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = rgb.max(axis=2)
    green = (g > 105) & (g - r > 38) & (g - b > 10) & inside
    chroma = lum - rgb.min(axis=2)
    glass = ((lum < 92) & ~((r > g + 12) & (chroma > 40)) | ((g - r) > 14)) & inside
    gy, gx = np.where(green)
    tx0, tx1 = np.percentile(gx, 1), np.percentile(gx, 99)
    ty0, ty1 = np.percentile(gy, 2), np.percentile(gy, 98)
    th = max(4.0, ty1 - ty0)
    tw = tx1 - tx0
    ymid = int((ty0 + ty1) / 2)
    up_lim = int(max(0, ty0 - 1.2 * th))
    dn_lim = int(min(h - 1, ty1 + 3.0 * th))
    xa = int(max(0, tx0 - 0.24 * tw))
    xb = int(min(w - 1, tx1 + 0.24 * tw))
    top = np.full(w, np.nan)
    bot = np.full(w, np.nan)
    for x in range(xa, xb + 1):
        col = glass[:, x]
        # semilla: el píxel de cristal más cercano a la línea del texto
        seeds = [y for y in range(int(ty0), int(ty1) + 1) if col[y]]
        if not seeds:
            continue
        y = min(seeds, key=lambda v: abs(v - ymid))
        t, gap = y, 0
        while t - 1 >= up_lim and gap <= 2:
            t -= 1
            gap = 0 if col[t] else gap + 1
        t += gap
        bt, gap = y, 0
        while bt + 1 <= dn_lim and gap <= 2:
            bt += 1
            gap = 0 if col[bt] else gap + 1
        bt -= gap
        top[x], bot[x] = t, bt
    valid = ~np.isnan(top)
    span = np.where(valid, bot - top, 0)
    med = np.median(span[valid])
    good = valid & (span >= med * 0.4)
    # tramo contiguo de columnas buenas que contiene el centro del texto
    cxm = int((tx0 + tx1) / 2)
    if not good[cxm]:
        cxm = int(np.argmin(np.where(good, np.abs(np.arange(w) - cxm), 10**9)))
    L = R = cxm
    def near_good(x: int, d: int) -> bool:
        return any(0 <= x + d * j < w and good[x + d * j] for j in range(0, 7))

    while L - 1 >= 0 and near_good(L - 1, -1):
        L -= 1
    while R + 1 < w and near_good(R + 1, 1):
        R += 1
    while not good[L]:
        L += 1
    while not good[R]:
        R -= 1
    def robust_fit(xs: np.ndarray, ys: np.ndarray) -> np.ndarray:
        keep = np.ones(len(xs), bool)
        coef = np.polyfit(xs, ys, 2)
        for _ in range(4):
            res = ys - np.polyval(coef, xs)
            mad = np.median(np.abs(res[keep] - np.median(res[keep]))) + 0.5
            keep = np.abs(res) <= 2.5 * mad
            coef = np.polyfit(xs[keep], ys[keep], 2)
        return coef

    known = np.arange(L, R + 1)
    known = known[good[known]]
    ct = robust_fit(known.astype(float), top[known])
    cb = robust_fit(known.astype(float), bot[known])

    def fill_ratio(x: int) -> float:
        t0, b0 = int(round(np.polyval(ct, x))), int(round(np.polyval(cb, x)))
        if b0 - t0 < 3 or t0 < 0 or b0 >= h:
            return 0.0
        return float(ext_glass[t0 : b0 + 1, x].mean())

    # para los extremos vale cristal con reflejos grises (no dorado, no cromo brillante)
    ext_glass = inside & ~((r > g + 12) & (chroma > 40)) & (lum < 135)
    # extiende los laterales mientras siga habiendo cristal dentro de la banda ajustada
    while L - 1 >= xa and fill_ratio(L - 1) >= 0.7:
        L -= 1
    while R + 1 <= xb and fill_ratio(R + 1) >= 0.7:
        R += 1
    mask = np.zeros((h, w), bool)
    for x in range(L, R + 1):
        mask[int(round(np.polyval(ct, x))) : int(round(np.polyval(cb, x))) + 1, x] = True
    return mask & inside


def runs(mask: np.ndarray, mingap: int, minlen: int) -> list[tuple[int, int]]:
    """Tramos consecutivos True de un perfil 1D (para separar filas/columnas de cascos)."""
    out, start, gap, end = [], None, 0, 0
    for i, v in enumerate(mask):
        if v:
            if start is None:
                start = i
            gap, end = 0, i
        elif start is not None:
            gap += 1
            if gap > mingap:
                if end - start >= minlen:
                    out.append((start, end + 1))
                start = None
    if start is not None and end - start >= minlen:
        out.append((start, end + 1))
    return out


def detect_grid(img: np.ndarray) -> list[list[tuple[int, int, int, int]]]:
    fg = img.max(axis=2) > 30
    grid = []
    for y0, y1 in runs(fg.sum(axis=1) > 3, 10, 60):
        cols = runs(fg[y0:y1].sum(axis=0) > 2, 3, 40)
        grid.append([(x0, y0, x1, y1) for x0, x1 in cols])
    return grid


def cut(img: np.ndarray, box: tuple[int, int, int, int]):
    """Recorta un casco: alfa, máscara de visera, ancla de cúpula. Devuelve (tile, mask_img, meta)."""
    H0, W0, _ = img.shape
    x0, y0, x1, y1 = box
    x0, y0, x1, y1 = max(0, x0 - PAD), max(0, y0 - PAD), min(W0, x1 + PAD), min(H0, y1 + PAD)
    crop = img[y0:y1, x0:x1]
    fg = keep_main_blob(~flood_background(crop))
    alpha = np.where(fg, 255, 0).astype(np.float32)
    a2 = alpha.copy()
    a2[1:-1, 1:-1] = (alpha[1:-1, 1:-1] * 4 + alpha[:-2, 1:-1] + alpha[2:, 1:-1] + alpha[1:-1, :-2] + alpha[1:-1, 2:]) / 8
    ys, xs = np.where(a2 > 0)
    by0, by1, bx0, bx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([crop.astype(np.uint8), a2.astype(np.uint8)])[by0:by1, bx0:bx1]
    tile = Image.fromarray(rgba, "RGBA")
    vm = visor_mask(rgba[..., :3].astype(np.int16), rgba[..., 3])
    vm_in = _shift_all(vm, 1, np.logical_and)
    mimg = Image.fromarray(np.where(vm_in, 255, 0).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.8))
    vy, vx = np.where(vm)
    h, w = vm.shape
    al = rgba[..., 3].astype(np.float64)
    top = al[: int(h * 0.35)]
    colw = top.sum(axis=0)
    cx = float((colw * np.arange(w)).sum() / colw.sum()) / w
    meta = dict(
        w=w, h=h, cx=cx,
        # centro del recorte en coordenadas de la hoja (para conservar la posición relativa en la fila)
        sx=x0 + bx0 + w / 2, sy=y0 + by0 + h / 2,
        visor=dict(x0=vx.min() / w, y0=vy.min() / h, x1=(vx.max() + 1) / w, y1=(vy.max() + 1) / h),
    )
    return tile, mimg, meta


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.png"):
        old.unlink()
    frames: dict[str, dict] = {}

    def save(name: str, tile: Image.Image, mimg: Image.Image, meta: dict, scale: float, row_cy: float):
        tile.save(OUT / f"{name}.png", optimize=True)
        white = Image.new("RGBA", mimg.size, (255, 255, 255, 0))
        white.putalpha(mimg)
        white.save(OUT / f"{name}-visor.png", optimize=True)
        meta = dict(meta)
        meta["s"] = scale  # px de hoja -> unidades comunes (las de la hoja de giro horizontal)
        meta["dy"] = (meta["sy"] - row_cy) * scale  # desplazamiento vertical natural dentro de la fila
        frames[name] = meta
        v = meta["visor"]
        print(f"{name:6s} {tile.size} visor=({v['x0']:.2f},{v['y0']:.2f})-({v['x1']:.2f},{v['y1']:.2f}) dy={meta['dy']:.1f}")

    # --- giro horizontal -------------------------------------------------------------------
    yaw = np.asarray(Image.open(SHEETS / "helmet-yaw.jpg").convert("RGB")).astype(np.int16)
    g = detect_grid(yaw)
    assert len(g) == 2 and len(g[0]) == 9 and len(g[1]) == 9, [len(r) for r in g]
    yaw_cut = [[cut(yaw, b) for b in row] for row in g]
    front_w = yaw_cut[0][8][2]["w"]
    for r, row in enumerate(yaw_cut):
        row_cy = float(np.median([m["sy"] for _, _, m in row]))
        for i, (tile, mimg, meta) in enumerate(row):
            step = i - 8 if r == 0 else i
            if r == 1 and i == 0:
                continue  # frente repetido
            save(f"y{step}", tile, mimg, meta, 1.0, row_cy)

    # --- giro vertical (desde abajo = p>0, desde arriba = p<0) ------------------------------
    pit = np.asarray(Image.open(SHEETS / "helmet-pitch.jpg").convert("RGB")).astype(np.int16)
    g = detect_grid(pit)
    assert len(g) == 2 and len(g[0]) == 5 and len(g[1]) == 5, [len(r) for r in g]
    pit_cut = [[cut(pit, b) for b in row] for row in g]
    scale = front_w / pit_cut[1][0][2]["w"]  # iguala el ancho del frente de ambas hojas
    for r, row in enumerate(pit_cut):
        row_cy = float(np.median([m["sy"] for _, _, m in row]))
        for i, (tile, mimg, meta) in enumerate(row):
            step = 5 - i if r == 0 else -i
            if step == 0:
                continue  # el frente lo da la hoja horizontal
            save(f"p{step}", tile, mimg, meta, scale, row_cy)

    ts = [
        "// Generado por scripts/slice_helmet.py — no editar a mano",
        "// w/h: px del PNG · s: escala a unidades comunes · cx: ancla (centro de cúpula, 0..1)",
        "// dy: desplazamiento vertical natural (unidades comunes) · visor: caja de la visera (0..1)",
        "export const HELMET_FRAMES = {",
    ]
    for k, m in frames.items():
        v = m["visor"]
        ts.append(
            f"  '{k}': {{ w: {m['w']}, h: {m['h']}, s: {m['s']:.4f}, cx: {m['cx']:.4f}, dy: {m['dy']:.2f}, "
            f"visor: {{ x0: {v['x0']:.4f}, y0: {v['y0']:.4f}, x1: {v['x1']:.4f}, y1: {v['y1']:.4f} }} }},"
        )
    ts += ["} as const", "export type HelmetFrameKey = keyof typeof HELMET_FRAMES", ""]
    (ROOT / "src/data/helmetFrames.ts").write_text("\n".join(ts), encoding="utf-8")


if __name__ == "__main__":
    main()
