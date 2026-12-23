"""KING OF WARDRAGON PASS (68k-X port) art: paintings -> 768x512 limited-palette pictures, cut-outs and sprite strips -> kdpx/kximg.js.
Sources: kdpx/src/*.png (tools/kdpxgen.js) and the desktop game's kdp/src/*.png plates, re-cut full screen.
usage: python tools/kdpxpack.py [only=a,b] [force=1] [n=96]      (only re-converts what is newer; writes kdpx/kximg.js at the end)
"""
import os, sys, glob, base64, json
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pbconv import kmeans, snap, B4, PA
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
KDP, SRC, OUT = (os.path.join(ROOT, *p) for p in (('kdp', 'src'), ('kdpx', 'src'), ('kdpx', 'img')))
NCOL = 96
MAGENTA = {'b_vesper', 'b_pip', 'b_sable', 's_lancer', 's_foot', 's_glassreach', 's_roost'}
BUST = (300, 338)        # box a cut-in is fitted to
STRIP_H = {'s_lancer': 108, 's_ironmane': 108, 's_roost': 66}   # sprite height of the tallest standing pose, screen dots
FLIP = set()             # strips Codex drew facing the wrong way

def cover(im, W, H, pa=PA, fy=.5):
    sw, sh = im.size; want = W / (H * pa)
    if sw / sh > want: nw = int(sh * want); x = (sw - nw) // 2; box = (x, 0, x + nw, sh)
    else: nh = int(sw / want); y = int((sh - nh) * fy); box = (0, y, sw, y + nh)
    return im.crop(box).resize((W, H), Image.LANCZOS)

def quant(a, n, mask=None):
    """n-colour palette out of 4096, ordered dither between the two nearest colours"""
    h, w = a.shape[:2]; px = a.reshape(-1, 3).astype(np.float32); live = px if mask is None else px[mask.reshape(-1)]
    s = live[np.random.default_rng(0).choice(len(live), min(len(live), 12000), replace=False)]
    pal = np.unique(snap(np.vstack([[[0, 0, 0]], kmeans(s, n - 1)])), axis=0).astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w]; thr = B4[yy & 3, xx & 3].reshape(-1); res = np.empty_like(px)
    for i in range(0, len(px), 32768):
        p = px[i:i + 32768]; d = ((p[:, None] - pal[None]) ** 2).sum(2); o = np.argpartition(d, 1, 1)[:, :2]; r = np.arange(len(p))
        sw = d[r, o[:, 0]] > d[r, o[:, 1]]; i0 = np.where(sw, o[:, 1], o[:, 0]); i1 = np.where(sw, o[:, 0], o[:, 1])
        seg = pal[i1] - pal[i0]; t = ((p - pal[i0]) * seg).sum(1) / np.maximum(1, (seg * seg).sum(1))
        res[i:i + 32768] = pal[np.where(np.clip(t, 0, 1) * .8 > thr[i:i + 32768], i1, i0)]
    return res.reshape(h, w, 3).astype(np.uint8)

def keyed(path, name):
    """RGBA floats with the flat key colour removed, and its spill taken out of the edge pixels"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if name in MAGENTA: ex = np.minimum(r, b) - g
    else: ex = g - np.maximum(r, b)
    al = np.clip(1 - (ex - 40) / 110, 0, 1)
    if name in MAGENTA: cap = g + 24; a[..., 0] = np.where(ex > 24, np.minimum(r, np.maximum(cap, r - ex)), r); a[..., 2] = np.where(ex > 24, np.minimum(b, np.maximum(cap, b - ex)), b)
    else: a[..., 1] = np.where(ex > 12, np.maximum(r, b) + 12, g)
    return np.dstack([a, al * 255])

def shrink(a, w, h):
    """premultiplied resize, so the removed backdrop never bleeds into the edge"""
    al = a[..., 3:] / 255; pm = np.dstack([a[..., :3] * al, a[..., 3]])
    ch = [np.asarray(Image.fromarray(pm[..., i].astype(np.float32), 'F').resize((w, h), Image.LANCZOS)) for i in range(4)]
    o = np.dstack(ch); k = np.maximum(o[..., 3:] / 255, .02)
    return np.dstack([np.clip(o[..., :3] / k, 0, 255), o[..., 3]])

def bake(rgba, n, out):
    m = rgba[..., 3] > 118; Image.fromarray(np.dstack([quant(rgba[..., :3], n, m), np.where(m, 255, 0).astype(np.uint8)])).save(out, optimize=True)

def bbox(m, least=3):
    ys = np.where(m.sum(1) > least)[0]; xs = np.where(m.sum(0) > least)[0]; return xs[0], ys[0], xs[-1] + 1, ys[-1] + 1

def strip(a):
    """cut a strip into its 4 poses: the 4 biggest connected shapes, loose bits going to the nearest one; at the emptiest columns if poses touch"""
    h, w = a.shape[0] // 4, a.shape[1] // 4; m = (a[:h * 4, :w * 4, 3] > 128).reshape(h, 4, w, 4).any((1, 3)); lab = np.zeros((h, w), int); parts = []
    for y, x in np.argwhere(m):
        if lab[y, x]: continue
        lab[y, x] = len(parts) + 1; q = [(y, x)]
        for cy, cx in q:
            for v in range(max(0, cy - 1), min(h, cy + 2)):
                for u in range(max(0, cx - 1), min(w, cx + 2)):
                    if m[v, u] and not lab[v, u]: lab[v, u] = len(parts) + 1; q.append((v, u))
        q = np.array(q); parts.append((len(q), *q.min(0), *q.max(0)))
    big = sorted(range(len(parts)), key=lambda i: -parts[i][0])[:4]
    if len(big) == 4 and parts[big[3]][0] > parts[big[0]][0] * .3:
        gap = lambda p, q: max(0, p[1] - q[3], q[1] - p[3]) + max(0, p[2] - q[4], q[2] - p[4]); big.sort(key=lambda i: parts[i][2] + parts[i][4]); out = []
        own = np.array([-1] + [i if i in big else min(big, key=lambda b: gap(parts[i], parts[b])) if parts[i][0] > 2 else -1 for i in range(len(parts))])[lab]
        for b in big: f = a[:h * 4, :w * 4].copy(); f[..., 3] *= (own == b).repeat(4, 0).repeat(4, 1); x0, y0, x1, y1 = bbox(f[..., 3] > 128); out.append(f[y0:y1, x0:x1])
        return out
    occ = (a[..., 3] > 128).sum(0); on = occ > 3; segs, x = [], 0
    while x < len(on):
        if on[x]:
            s = x
            while x < len(on) and on[x]: x += 1
            segs.append([s, x])
        x += 1
    mass = lambda g: occ[g[0]:g[1]].sum()
    top = max(map(mass, segs)); segs = [g for g in segs if mass(g) > top * .02]
    while len(segs) > 4: i = min(range(len(segs) - 1), key=lambda i: segs[i + 1][0] - segs[i][1]); segs[i:i + 2] = [[segs[i][0], segs[i + 1][1]]]
    while len(segs) < 4:
        i = max(range(len(segs)), key=lambda i: segs[i][1] - segs[i][0]); s, e = segs[i]; m = (e - s) // 4; c = s + m + int(np.argmin(occ[s + m:e - m])); segs[i:i + 1] = [[s, c], [c, e]]
    out = []
    for s, e in segs: f = a[:, s:e]; x0, y0, x1, y1 = bbox(f[..., 3] > 128); out.append(f[y0:y1, x0:x1])
    return out

def grade(a, how):
    """stand-in seasons: the spring painting under another palette, until its own repaint exists in kdpx/src"""
    a = a.astype(np.float32) / 255; lum = (a * [.3, .59, .11]).sum(2, keepdims=True); green = np.clip((a[..., 1:2] - np.maximum(a[..., :1], a[..., 2:])) * 5, 0, 1); h = np.linspace(0, 1, a.shape[0])[:, None, None]
    if how == 'signal': a = np.clip(lum + (a - lum) * 1.25, 0, 1) ** .95
    elif how == 'harvest': a = a * (1 - green) + green * (lum * [1.45, .98, .3]); a = np.clip(a * [1.1, .93, .72] + [.05, .02, 0], 0, 1)
    elif how == 'frost': a = lum + (a - lum) * .38; a = np.clip(a * [.86, .96, 1.1] + .07, 0, 1); top = np.clip((lum - .62) * 3.2, 0, 1); a = a * (1 - top * .7) + top * .7 * np.array([.93, .97, 1])
    elif how == 'deadair': warm = np.clip((a[..., :1] - a[..., 2:] - .55) * 4, 0, 1) * np.clip((lum - .5) * 4, 0, 1); a = np.clip(lum * .5 + (a - lum) * .22, 0, 1) * [.55, .6, 1.15]; a = a * (.75 + .35 * h) * (1 - warm * .8) + warm * .8 * np.array([1, .78, .35])
    return (np.clip(a, 0, 1) * 255).astype(np.uint8)

def job(t):
    name, path, kind, n = t; out = os.path.join(OUT, name + '.png')
    if kind == 'full': im = cover(Image.open(path).convert('RGB'), 768, 512); Image.fromarray(quant(np.asarray(im), n)).save(out, optimize=True)
    elif kind == 'map': im = Image.open(path).convert('RGB').resize((768, 384), Image.LANCZOS); Image.fromarray(quant(np.asarray(im), n)).save(out, optimize=True)
    elif kind.startswith('hold_'): Image.fromarray(quant(grade(np.asarray(cover(Image.open(path).convert('RGB'), 768, 512)), kind[5:]), n)).save(out, optimize=True)
    elif kind == 'plate': # a framed portrait, until the notable has a cut-out
        im = np.asarray(cover(Image.open(path).convert('RGB'), 252, 224)); fr = np.zeros((236, 264, 3), np.uint8); fr[:] = (17, 17, 34); fr[2:-2, 2:-2] = (221, 170, 85); fr[4:-4, 4:-4] = (68, 34, 34); fr[6:-6, 6:-6] = quant(im, 64); Image.fromarray(fr).save(out, optimize=True)
    elif kind == 'face': # the small ring faces, from the desktop portraits
        im = cover(Image.open(path).convert('RGB'), 64, 56); Image.fromarray(quant(np.asarray(im), 24)).save(out, optimize=True)
    elif kind == 'head': # ... or from the cut-in's own head, once it has one
        a = keyed(path, 'b_' + name[2:]); x0, y0, x1, y1 = bbox(a[..., 3] > 128, 6); a = a[y0:y1, x0:x1]; m = a[..., 3] > 128; h, w = m.shape; ph = int(h * .4); pw = int(ph * 64 / 56 * PA)
        cx = int(np.median(np.where(m[:int(h * .22)])[1])); o = np.zeros((ph, pw, 4), np.float32); s = cx - pw // 2; l, rr = max(0, s), min(w, s + pw); o[int(ph * .04):, l - s:rr - s] = a[:ph - int(ph * .04), l:rr]
        q = shrink(o, 64, 56); k = q[..., 3:] / 255; Image.fromarray(quant(np.clip(q[..., :3] * k + np.array([34, 68, 85]) * (1 - k), 0, 255), 24)).save(out, optimize=True)
    elif kind == 'bust':
        a = keyed(path, name); x0, y0, x1, y1 = bbox(a[..., 3] > 128, 6); a = a[y0:y1, x0:x1]
        h, w = a.shape[:2]; k = min(BUST[0] / w, BUST[1] / (h / PA)); bake(shrink(a, round(w * k), round(h / PA * k)), 32, out)
    elif kind == 'strip':
        fr = strip(keyed(path, name)); H = STRIP_H.get(name, 84); k = H / (max(f.shape[0] for f in fr[:2]) / PA)
        if name in FLIP: fr = [f[:, ::-1] for f in fr]
        fr = [shrink(f, max(1, round(f.shape[1] * k)), max(1, round(f.shape[0] / PA * k))) for f in fr]
        cw, ch = max(f.shape[1] for f in fr), max(f.shape[0] for f in fr); sheet = np.zeros((ch, cw * 4, 4), np.float32)
        for i, f in enumerate(fr): x = i * cw + (cw - f.shape[1]) // 2; sheet[ch - f.shape[0]:, x:x + f.shape[1]] = f
        bake(sheet, 32, out)
    return name

def main():
    args = dict(s.split('=') for s in sys.argv[1:]); only = args.get('only', '').split(',') if args.get('only') else None; n = int(args.get('n', NCOL))
    jobs = []; os.makedirs(OUT, exist_ok=True)
    def add(name, path, kind):
        o = os.path.join(OUT, name + '.png')
        if only and name not in only: return
        if not args.get('force') and os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(path): return
        jobs.append((name, path, kind, n))
    have = lambda k: os.path.exists(os.path.join(SRC, k + '.png'))
    for f in sorted(glob.glob(os.path.join(KDP, '*.png'))):
        k = os.path.basename(f)[:-4]
        if k.startswith(('ev_', 'hq_', 'end_')): add(k, f, 'full')
        elif k.startswith('p_') and not have('b_' + k[2:]): add('f_' + k[2:], f, 'face')
        elif k == 'pass_map': add(k, f, 'map')
    for f in sorted(glob.glob(os.path.join(KDP, 'p_*.png'))):
        k = 'b_' + os.path.basename(f)[2:-4]
        if not have(k): add(k, f, 'plate')
    for k in ('signal', 'harvest', 'frost', 'deadair'):
        if not have('hold_' + k): add('hold_' + k, os.path.join(SRC, 'hold_static.png'), 'hold_' + k)
    for f in sorted(glob.glob(os.path.join(SRC, '*.png'))):
        k = os.path.basename(f)[:-4]; add(k, f, 'bust' if k.startswith('b_') else 'strip' if k.startswith('s_') else 'full')
        if k.startswith('b_'): add('f_' + k[2:], f, 'head')
    with ProcessPoolExecutor(6) as ex:
        for r in ex.map(job, jobs): print('ok', r, flush=True)
    lines = ["'use strict';", '// generated by tools/kdpxpack.py: limited-palette pictures as PNG data URLs, so the game runs from file://', 'const IMGDATA = {']
    for f in sorted(glob.glob(os.path.join(OUT, '*.png'))): lines.append("  %s: 'data:image/png;base64,%s'," % (os.path.basename(f)[:-4], base64.b64encode(open(f, 'rb').read()).decode()))
    lines.append('};'); p = os.path.join(ROOT, 'kdpx', 'kximg.js'); open(p, 'w', newline='\n').write('\n'.join(lines) + '\n'); print('kximg.js', os.path.getsize(p) // 1024, 'KB')

if __name__ == '__main__': main()
