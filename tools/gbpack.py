"""GATEBOX: LIFE IN THE UNDERCITY (gatebox/) 68k-X 16-color ordered-dither art packer.
Converts gatebox/src/*.png -> gatebox/img/*.png using CIE-Lab 16-color 4x4 Bayer ordered dithering
(authentic 12-bit 4096-color 68k-X / PC-98 / X68000 look), with full-resolution precision portrait
keying so dark coats/suits/armor are never eaten, then embeds all assets into gatebox/gbimg.js.
Usage: python -I tools/gbpack.py [name ...]
"""
import os, sys, glob, base64
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hkconv import convert, B4, snap, to_lab, kmeans, lab_to_rgb_guess

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'gatebox', 'src')
OUT = os.path.join(ROOT, 'gatebox', 'img')
os.makedirs(OUT, exist_ok=True)

SPECIAL = {
    'bg_title':    dict(sat=1.18, contrast=1.08, levels=4, flat=0.95, keep=['#f09020', '#203040']),
    'bg_tenement': dict(sat=1.14, contrast=1.08, levels=4, flat=0.95, keep=['#e09030', '#40c060']),
    'bg_mall':     dict(sat=1.16, contrast=1.07, levels=4, flat=0.95, keep=['#e07020', '#40a090']),
    'bg_foundry':  dict(sat=1.18, contrast=1.09, levels=4, flat=0.95, keep=['#f07010', '#f0c040']),
    'bg_baja':     dict(sat=1.18, contrast=1.07, levels=4, flat=0.95, keep=['#30d0c0', '#f09020']),
    'bg_clinic':   dict(sat=1.12, contrast=1.08, levels=4, flat=0.95, keep=['#40e070', '#e0d0b0']),
    'bg_vault':    dict(sat=1.18, contrast=1.10, levels=4, flat=0.95, keep=['#40f080', '#d02030']),
    'bg_pods':     dict(sat=1.16, contrast=1.08, levels=4, flat=0.95, keep=['#50d0e0', '#8050a0']),
    'bg_spire':    dict(sat=1.12, contrast=1.10, levels=4, flat=0.95, keep=['#d0a040', '#d03030']),
    'cg_riot':     dict(sat=1.20, contrast=1.10, levels=4, flat=0.95, keep=['#f06010', '#f0c040']),
    'cg_heist':    dict(sat=1.18, contrast=1.10, levels=4, flat=0.95, keep=['#f0b020', '#40c0c0']),
    'cg_boardroom':dict(sat=1.14, contrast=1.08, levels=4, flat=0.95, keep=['#d0a040', '#f09030']),
    'cg_awakening':dict(sat=1.16, contrast=1.06, levels=4, flat=0.95, keep=['#f0c050', '#50d0e0']),
    'cg_alley':    dict(sat=1.18, contrast=1.10, levels=4, flat=0.95, keep=['#f08020', '#c03030']),
    'p_kiki':      dict(keep=['#30c0b0', '#f09030']),
    'p_ghost':     dict(keep=['#50e0f0', '#d0a040']),
    'p_face':      dict(keep=['#40f080', '#30c0a0']),
    'p_yoko':      dict(keep=['#4080d0', '#e0d0b0']),
    'p_carl':      dict(keep=['#50b040', '#b03030']),
    'p_linda':     dict(keep=['#e050a0', '#d02040']),
    'p_vex':       dict(keep=['#d0c0a0', '#c03020']),
    'p_sera':      dict(keep=['#c05030']),
    'p_hector':    dict(keep=['#d0a040', '#a02030']),
    'p_niko':      dict(keep=['#f08020', '#40c0d0']),
    'p_null':      dict(keep=['#e02030', '#d0c0a0']),
}


def extract_portrait_bg_hires(im_cropped, tol=11.0):
    """Precision hi-res studio-backdrop extraction:
    - Computes exact background RGB from top-left and top-right corners (std ~0.7 on our 1254x1254 renders).
    - Runs 4-neighbor BFS ONLY from top border and left/right borders (NEVER bottom waist border!),
      using a tight RGB distance threshold (tol=11) + local smoothness barrier so it stops dead
      at black G-pen ink outlines and NEVER leaks into dark charcoal suits, indigo coats, or riot armor.
    - Trims 1px anti-aliased edge transition directly touching background so there is zero halo.
    """
    arr = np.asarray(im_cropped.convert('RGB'), dtype=np.float32)
    h, w = arr.shape[:2]
    tl = arr[:24, :24].reshape(-1, 3)
    tr = arr[:24, -24:].reshape(-1, 3)
    bgc = np.median(np.vstack([tl, tr]), axis=0)

    dist = np.sqrt(((arr - bgc) ** 2).sum(axis=2))
    # Local smoothness check: true studio backdrop has tiny neighbor gradient; inked art has texture/hatching
    gx = np.abs(arr[:, 1:, :] - arr[:, :-1, :]).max(axis=2)
    gy = np.abs(arr[1:, :, :] - arr[:-1, :, :]).max(axis=2)
    grad = np.zeros((h, w), dtype=np.float32)
    grad[:, :-1] = np.maximum(grad[:, :-1], gx)
    grad[:, 1:] = np.maximum(grad[:, 1:], gx)
    grad[:-1, :] = np.maximum(grad[:-1, :], gy)
    grad[1:, :] = np.maximum(grad[1:, :], gy)

    # Candidate backdrop: very close to exact studio slate RGB and smooth (not a textured garment)
    cand = (dist <= tol) & (grad <= 16.0)

    bg = np.zeros((h, w), dtype=bool)
    q = deque()
    # Seed TOP border completely, plus LEFT/RIGHT borders where clearly studio backdrop
    # NEVER seed bottom border (y = h - 1) so dark coats/suits at the torso base stay 100% solid!
    for x in range(w):
        if cand[0, x] and not bg[0, x]:
            bg[0, x] = True
            q.append((0, x))
    for y in range(h - 1):
        if cand[y, 0] and not bg[y, 0]:
            bg[y, 0] = True
            q.append((y, 0))
        if cand[y, w - 1] and not bg[y, w - 1]:
            bg[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        if cy > 0 and not bg[cy - 1, cx] and cand[cy - 1, cx]:
            bg[cy - 1, cx] = True; q.append((cy - 1, cx))
        if cy + 1 < h and not bg[cy + 1, cx] and cand[cy + 1, cx]:
            bg[cy + 1, cx] = True; q.append((cy + 1, cx))
        if cx > 0 and not bg[cy, cx - 1] and cand[cy, cx - 1]:
            bg[cy, cx - 1] = True; q.append((cy, cx - 1))
        if cx + 1 < w and not bg[cy, cx + 1] and cand[cy, cx + 1]:
            bg[cy, cx + 1] = True; q.append((cy, cx + 1))

    # Gentle 2px high-res anti-alias peel ONLY on pixels very close to studio slate directly adjacent to bg
    for _ in range(2):
        adj = np.zeros_like(bg)
        adj[1:] |= bg[:-1]; adj[:-1] |= bg[1:]; adj[:, 1:] |= bg[:, :-1]; adj[:, :-1] |= bg[:, 1:]
        peel = adj & (~bg) & (dist <= 22.0)
        if not peel.any():
            break
        bg |= peel

    return bg


def convert_portrait(src, out, W=168, H=212, colors=16, levels=4, sat=1.14, contrast=1.07, flat=0.95, keep=None, pa=1.125, seed=1):
    """Crop hi-res source, extract precision alpha mask at hi-res, then run CIE-Lab 16-color ordered Bayer dither."""
    im = Image.open(src).convert('RGB')
    sw, sh = im.size
    want = W / (H * pa)
    if sw / sh > want:
        nw = int(sh * want); x0 = (sw - nw) // 2; box = (x0, 0, x0 + nw, sh)
    else:
        nh = int(sw / want); box = (0, 0, sw, nh)  # top-cropped for busts
    im_crop = im.crop(box)

    # 1. Precision hi-res backdrop keying BEFORE any downscale or contrast shift
    bg_hi = extract_portrait_bg_hires(im_crop, tol=11.0)
    # Downsample mask conservatively (>110/255 = foreground) so thin hair tips stay sharp and torso stays 100% solid
    fg_img = Image.fromarray(((~bg_hi) * 255).astype(np.uint8)).resize((W, H), Image.BOX)
    fgmask = np.asarray(fg_img) >= 110
    bgmask = ~fgmask

    # 2. Downscale color image cleanly (replace background pixels with nearest/dark ink before LANCZOS to prevent gray halo bleed!)
    arr_hi = np.asarray(im_crop).copy()
    arr_hi[bg_hi] = (18, 20, 26)
    im_sm = Image.fromarray(arr_hi).resize((W, H), Image.LANCZOS)
    a = np.asarray(im_sm).astype(float)
    if contrast != 1.0:
        a = (a - 128) * contrast + 128
    if sat != 1.0:
        g = a.mean(2, keepdims=True)
        a = g + (a - g) * sat
    a = np.clip(a, 0, 255)

    # 3. CIE-Lab perceptual 16-color palette (same as hkconv.py, computed strictly over foreground!)
    px = a.reshape(-1, 3)
    lab = to_lab(px)
    live = fgmask.reshape(-1)
    rng = np.random.default_rng(0)
    idx = np.flatnonzero(live)
    idx = idx[rng.choice(len(idx), min(len(idx), 16000), replace=False)]
    sl, sr = lab[idx], px[idx]
    chroma = np.sqrt(sl[:, 1] ** 2 + sl[:, 2] ** 2)
    w = 1 + (chroma / 22) ** 1.45 + (sl[:, 0] > 88) * 1.5
    fixed = [np.array([0., 0., 0.])] + [np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) for h in (keep or [])]
    cen = kmeans(sl, colors - len(fixed), w, seed=seed)
    pal = np.vstack(fixed + [lab_to_rgb_guess(cen, sl, sr)])
    pal = np.unique(snap(pal), axis=0)
    plab = to_lab(pal)

    # 4. Pairwise ordered Bayer 4x4 dithering (flat beats dithered, median-smoothed)
    N = len(px); K = min(4, len(pal))
    d = ((lab[:, None, :] - plab[None]) ** 2).sum(2)
    near = d.argsort(1)[:, :K]
    ts = np.linspace(0, 1, levels + 1)
    best_err = d[np.arange(N), near[:, 0]] * 1.0
    bi0 = near[:, 0].copy(); bi1 = near[:, 0].copy(); bt = np.zeros(N)
    pen = 6.0 * flat
    for p in range(K):
        for q in range(p + 1, K):
            c0 = plab[near[:, p]]; c1 = plab[near[:, q]]
            for t in ts[1:-1]:
                m = c0 * (1 - t) + c1 * t
                e = ((lab - m) ** 2).sum(1) + pen + 2.0 * ((c0 - c1) ** 2).sum(1) ** .5 * .62
                better = e < best_err
                best_err = np.where(better, e, best_err)
                bi0 = np.where(better, near[:, p], bi0)
                bi1 = np.where(better, near[:, q], bi1)
                bt = np.where(better, t, bt)

    tq = np.round(bt.reshape(H, W) * levels).astype(np.uint8)
    tq_s = np.asarray(Image.fromarray(tq * (255 // levels)).filter(ImageFilter.MedianFilter(3))) // (255 // levels)
    pair_id = (bi0 * 64 + bi1).reshape(H, W)
    pid_s = np.asarray(Image.fromarray((pair_id % 256).astype(np.uint8)).filter(ImageFilter.ModeFilter(3)))
    same = (pair_id % 256) == pid_s
    tq = np.where(same, tq_s, tq).reshape(-1) / levels
    yy, xx = np.mgrid[0:H, 0:W]
    thr = B4[yy & 3, xx & 3].reshape(-1)
    pick = np.where(tq > thr, bi1, bi0)
    res = pal[pick].reshape(H, W, 3).astype(np.uint8)

    rgba = np.dstack([res, np.where(bgmask, 0, 255).astype(np.uint8)])
    Image.fromarray(rgba).save(out)
    anchor_bottom(out)
    return len(pal)


def anchor_bottom(path_rgba):
    im = Image.open(path_rgba).convert('RGBA')
    arr = np.asarray(im)
    ys = np.where(arr[:, :, 3] > 0)[0]
    if len(ys) and ys.max() < arr.shape[0] - 1:
        shift = arr.shape[0] - 1 - ys.max()
        out = np.zeros_like(arr)
        out[shift:] = arr[:arr.shape[0] - shift]
        Image.fromarray(out).save(path_rgba)


def make_thumb(src_rgba, out_thumb, W=52, H=64):
    im = Image.open(src_rgba).convert('RGBA')
    w, h = im.size
    crop_h = int(h * 0.82)
    im = im.crop((0, 0, w, crop_h)).resize((W, H), Image.LANCZOS)
    arr = np.asarray(im).copy()
    arr[:, :, 3] = np.where(arr[:, :, 3] >= 120, 255, 0)
    Image.fromarray(arr).save(out_thumb)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    force_portraits = '--portraits' in sys.argv[1:]
    force_all = '--force' in sys.argv[1:]
    only = set(args)

    files = sorted(glob.glob(os.path.join(SRC, '*.png')))
    for f in files:
        n = os.path.basename(f)[:-4]
        if only and n not in only:
            continue
        o = os.path.join(OUT, n + '.png')
        s = dict(SPECIAL.get(n, {}))
        if n.startswith(('bg_', 'cg_')):
            fresh = (not only) and (not force_all) and os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f)
            if not fresh:
                c = convert(f, o, 768, 512, colors=16, crop='center', **s)
                print(f'ok {n:18s} 768x512 ({c} colors)')
        elif n.startswith('p_'):
            fresh = (not only) and (not force_all) and (not force_portraits) and os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f)
            if not fresh:
                c = convert_portrait(f, o, 168, 212, colors=16, **s)
                print(f'ok {n:18s} 168x212 precision-keyed ({c} colors)')
            to = os.path.join(OUT, 'pt_' + n[2:] + '.png')
            if only or force_all or force_portraits or not (os.path.exists(to) and os.path.getmtime(to) > os.path.getmtime(o)):
                make_thumb(o, to)
                print(f'ok pt_{n[2:]:15s} 52x64 thumb')

    lines = [
        "'use strict';",
        '// Generated by tools/gbpack.py — 68k-X 16-color ordered-Bayer dithered CGs & precision-keyed portraits',
        'const IMGDATA = {',
    ]
    count = 0
    for f in sorted(glob.glob(os.path.join(OUT, '*.png'))):
        n = os.path.basename(f)[:-4]
        b64 = base64.b64encode(open(f, 'rb').read()).decode()
        lines.append(f"  {n}: 'data:image/png;base64,{b64}',")
        count += 1
    lines.append('};')
    out_js = os.path.join(ROOT, 'gatebox', 'gbimg.js')
    open(out_js, 'w').write('\n'.join(lines) + '\n')
    print(f'Wrote {out_js} ({count} images, {os.path.getsize(out_js) // 1024} KB)')
