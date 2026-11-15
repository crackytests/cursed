"""CHROME FORCE EXTENDED battle art: cfe/src/bs/*.png (3-frame sheets on magenta) and cfe/src/bg/*.png (battle floors)
-> cfe/cfebspr.js (SUPER-16 data).

Sheets: keyed off magenta, cut into three frames that share one crop box (so the pose changes and nothing else moves),
scaled to the sprite height for their side, then cut to ONE 15-colour 9-bit palette for all three frames (index 0 = clear).
Every palette entry is tagged so the game can recolour a shared sheet per character, the way the old carts swapped palettes:
  c = chrome (greys: takes the member's chrome ramp)   a = accent (the green cloth: takes the accent ramp)
  g = glow (the cyan energy: takes the glow colour)    k = keep (skin, outline, everything else)
Bosses (b_*) are never recoloured: all their entries are 'k'.
Backdrops: covered to 320x224 and cut to 30 colours.
Pixels are packed two to a byte (sheets) or one a byte (backdrops) and base64'd.
usage: python -I tools/cfeconv.py [preview.png]
"""
import os, sys, glob, json, base64, colorsys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC, OUT = os.path.join(ROOT, 'cfe', 'src'), os.path.join(ROOT, 'cfe', 'cfebspr.js')
HEIGHT = {'a': 108, 'e': 92, 'b': 136}
TALL = {'b_wardragon': 176, 'b_curator': 160, 'e_tank': 74, 'e_drone': 70, 'e_hound': 70, 'a_hound': 84, 'a_drone': 80, 'a_tiny': 84, 'e_crawler': 72, 'e_mass': 104}

def q9(a):
    return np.clip(np.round(a / 255 * 7), 0, 7) * 255 / 7

def palette(px, n, iters=16):
    """k-means over the 9-bit colours present (counts flattened by sqrt so small bright details keep a slot)"""
    px = q9(px)
    u, cnt = np.unique(px, axis=0, return_counts=True)
    w = np.sqrt(cnt)
    c = [u[cnt.argmax()]]
    for _ in range(min(n, len(u)) - 1):
        d = np.min([((u - x) ** 2).sum(1) for x in c], axis=0) * w
        c.append(u[d.argmax()])
    c = np.array(c, float)
    for _ in range(iters):
        d = ((u[:, None, :] - c[None, :, :]) ** 2).sum(2); lab = d.argmin(1)
        for k in range(len(c)):
            m = lab == k
            if m.any(): c[k] = (u[m] * w[m, None]).sum(0) / w[m].sum()
    return np.unique(q9(c), axis=0)

def nearest(px, pal):
    return ((px[:, None, :] - pal[None, :, :]) ** 2).sum(2).argmin(1)

def key_mask(a):
    """True where the pixel is character, False where it is the magenta backdrop (or its fringe)"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = (r > 150) & (b > 150) & (g < 110) & (np.abs(r - b) < 90)
    return ~mag

def tag(c):
    r, g, b = [v / 255 for v in c]
    h, s, v = colorsys.rgb_to_hsv(r, g, b); h *= 360
    if v < .16: return 'k'                                  # outline
    if s < .2: return 'c'                                    # chrome and metal
    if 75 <= h < 165 and s > .3: return 'a'                  # the green cloth
    if 165 <= h < 215 and s > .3: return 'g'                 # the cyan energy
    return 'k'

def frame_masks(m, W0, s=4):
    """split the character pixels into three poses by connected pieces (at 1/4 scale, grown by a cell so sparks stay with
    their weapon); each piece belongs to the third its centre of mass falls in. Specks are dropped."""
    H0 = m.shape[0]; h, w = H0 // s, W0 // s
    small = m[:h * s, :w * s].reshape(h, s, w, s).any(axis=(1, 3))
    grow = small.copy(); grow[1:] |= small[:-1]; grow[:-1] |= small[1:]; grow[:, 1:] |= small[:, :-1]; grow[:, :-1] |= small[:, 1:]
    lab = np.zeros((h, w), int); n = 0; info = {}
    for y0 in range(h):
        for x0 in range(w):
            if not grow[y0, x0] or lab[y0, x0]: continue
            n += 1; st = [(y0, x0)]; lab[y0, x0] = n; cells = []
            while st:
                y, x = st.pop(); cells.append((y, x))
                for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= yy < h and 0 <= xx < w and grow[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; st.append((yy, xx))
            info[n] = (len(cells), sum(c[1] for c in cells) / len(cells))
    big = max(c for c, _ in info.values())
    owner = np.full(n + 1, -1)
    for k, (cnt, cx) in info.items():
        if cnt >= max(6, big * .004): owner[k] = min(2, int(cx * s * 3 / W0))
    full = np.zeros(m.shape, int); full[:h * s, :w * s] = np.repeat(np.repeat(lab, s, 0), s, 1)
    return [m & (owner[full] == k) & (full > 0) for k in range(3)]

def pack4(idx):
    flat = idx.flatten().astype(np.uint8)
    if len(flat) % 2: flat = np.append(flat, 0)
    return base64.b64encode(bytes((flat[0::2] << 4) | flat[1::2])).decode()

def sheet(path, key):
    im = np.asarray(Image.open(path).convert('RGB'), float)
    H0, W0 = im.shape[:2]
    m = key_mask(im)
    cols = [(int(W0 * k / 3), int(W0 * (k + 1) / 3)) for k in range(3)]
    own = frame_masks(m, W0)  # each pose's own pixels, even where a lance reaches across into the next third
    boxes = []
    for k, (x0, x1) in enumerate(cols):
        ys, xs = np.where(own[k])
        boxes.append((xs.min() - x0, ys.min(), xs.max() + 1 - x0, ys.max() + 1) if len(xs) else (0, 0, x1 - x0, H0))
    bx0 = min(b[0] for b in boxes); by0 = min(b[1] for b in boxes); bx1 = max(b[2] for b in boxes); by1 = max(b[3] for b in boxes)
    side = key[0]
    th = TALL.get(key, HEIGHT[side]); sc = th / (by1 - by0)
    tw = max(1, round((bx1 - bx0) * sc))
    frames, alphas = [], []
    for k, (x0, x1) in enumerate(cols):
        a0, a1 = x0 + bx0, x0 + bx1
        pad = np.zeros((H0, W0 + 2 * (bx1 - bx0)), bool); pad[:, (bx1 - bx0):(bx1 - bx0) + W0] = own[k]
        cm = pad[by0:by1, a0 + (bx1 - bx0):a1 + (bx1 - bx0)]
        imp = np.zeros((H0, W0 + 2 * (bx1 - bx0), 3)); imp[:, (bx1 - bx0):(bx1 - bx0) + W0] = im
        crop = imp[by0:by1, a0 + (bx1 - bx0):a1 + (bx1 - bx0)].copy()
        crop[~cm] = (16, 16, 32)  # the backdrop bleeds into a dark edge, never into magenta
        rgb = Image.fromarray(crop.astype(np.uint8)).resize((tw, th), Image.LANCZOS)
        al = Image.fromarray((cm * 255).astype(np.uint8)).resize((tw, th), Image.LANCZOS)
        frames.append(np.asarray(rgb, float)); alphas.append(np.asarray(al) > 110)
    allpx = np.concatenate([f[a] for f, a in zip(frames, alphas)])
    pal = palette(allpx, 15)
    tags = ''.join('k' if side == 'b' else tag(c) for c in pal)
    out = []
    for f, a in zip(frames, alphas):
        idx = np.zeros(a.shape, int)
        idx[a] = nearest(f[a], pal) + 1
        out.append(pack4(idx))
    lum = [round(float(0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255, 3) for c in pal]
    return {'w': tw, 'h': th, 'p': ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in pal], 't': tags, 'l': lum, 'f': out}

def backdrop(path):
    im = Image.open(path).convert('RGB'); w, h = im.size
    sc = max(320 / w, 224 / h); im = im.resize((round(w * sc), round(h * sc)), Image.LANCZOS)
    w, h = im.size; x0 = (w - 320) // 2; y0 = (h - 224) // 2
    im = im.crop((x0, y0, x0 + 320, y0 + 224))
    px = np.asarray(im, float).reshape(-1, 3)
    pal = palette(px, 30)
    idx = nearest(q9(px), pal)
    return {'p': ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in pal], 'd': base64.b64encode(bytes(idx.astype(np.uint8))).decode()}

ICON_NAMES = ['attack', 'magic', 'item', 'stay', 'search', 'cursor', 'saber', 'lance', 'rail', 'staff', 'claw', 'axe', 'gun', 'ring', 'medkit', 'chip', 'wing', 'ether', 'vial', 'rain', 'coin', 'scroll', 'star', 'skull']

def icons(path):
    """a 6x4 sheet on magenta -> every icon fitted into 24x24 (menus) and 12x12 (lists), 15 colours each, nibbles in base64"""
    im = np.asarray(Image.open(path).convert('RGB'), float); H0, W0 = im.shape[:2]; m = key_mask(im); out = {}
    for k, name in enumerate(ICON_NAMES):
        cx0, cy0 = int(W0 * (k % 6) / 6), int(H0 * (k // 6) / 4); cx1, cy1 = int(W0 * (k % 6 + 1) / 6), int(H0 * (k // 6 + 1) / 4)
        cm = m[cy0:cy1, cx0:cx1]; ys, xs = np.where(cm)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; side = max(x1 - x0, y1 - y0)
        crop = im[cy0:cy1, cx0:cx1].copy(); crop[~cm] = (16, 16, 32)
        sq = np.full((side, side, 3), 16.0); sa = np.zeros((side, side), bool); ox, oy = (side - (x1 - x0)) // 2, (side - (y1 - y0)) // 2
        sq[oy:oy + y1 - y0, ox:ox + x1 - x0] = crop[y0:y1, x0:x1]; sa[oy:oy + y1 - y0, ox:ox + x1 - x0] = cm[y0:y1, x0:x1]
        for key, n in (('b', 24), ('s', 12)):
            inner = n - 2
            rgb = np.asarray(Image.fromarray(sq.astype(np.uint8)).resize((inner, inner), Image.LANCZOS), float)
            al = np.asarray(Image.fromarray((sa * 255).astype(np.uint8)).resize((inner, inner), Image.LANCZOS)) > 100
            pal = palette(rgb[al], 15); idx = np.zeros((n, n), int); sub = np.zeros((inner, inner), int); sub[al] = nearest(q9(rgb[al]), pal) + 1; idx[1:-1, 1:-1] = sub
            out.setdefault(name, {})[key] = {'n': n, 'p': ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in pal], 'd': pack4(idx)}
    return out

PT_NAMES = {'wingnut': ['WINGNUT', 'OLD WINGNUT'], 'wingnut_p': ['WINGNUT+'], 'kipper': ['KIPPER']}

def portrait(path):
    """as tools/cfconv.py: a square bust cut to 15 colours, 64x64 for talk and 48x48 for status"""
    im = Image.open(path).convert('RGB'); w, h = im.size; m = int(min(w, h) * .04)
    im = im.crop((m, 0, w - m, h - 2 * m)); out = {}
    for size, key in ((64, 'b'), (48, 's')):
        sm = im.resize((size, size), Image.LANCZOS); px = np.asarray(sm, float).reshape(-1, 3)
        pal = palette(px, 15); idx = nearest(q9(px), pal) + 1
        out[key] = {'p': ['#%02x%02x%02x' % tuple(int(v) for v in c) for c in pal], 'd': ''.join('%x' % v for v in idx)}
    return out

if __name__ == '__main__':
    S, B, PT = {}, {}, {}
    for f in sorted(glob.glob(os.path.join(SRC, 'pt', '*.png'))):
        k = os.path.basename(f)[:-4]; p = portrait(f)
        for n in PT_NAMES.get(k, [k.upper()]): PT[n] = p
        print('portrait', k)
    for f in sorted(glob.glob(os.path.join(SRC, 'bs', '*.png'))):
        k = os.path.basename(f)[:-4]; S[k] = sheet(f, k); print('sheet', k, S[k]['w'], 'x', S[k]['h'], S[k]['t'])
    for f in sorted(glob.glob(os.path.join(SRC, 'bg', '*.png'))):
        k = os.path.basename(f)[:-4]; B[k] = backdrop(f); print('floor', k)
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write("'use strict';\n// CHROME FORCE EXTENDED battle art, generated by tools/cfeconv.py from cfe/src/bs and cfe/src/bg -- do not edit by hand.\n")
        fh.write('// BSHEET[key] = { w, h, p: 15 colours, t: tag per colour (c chrome / a accent / g glow / k keep), l: luminance, f: [idle, wind-up, strike] base64 nibbles }\n')
        fh.write('// BFLOOR[key] = { p: 30 colours, d: base64 bytes, 320x224 }\n')
        fh.write('const BSHEET = {\n')
        for k, v in S.items(): fh.write('  %s: %s,\n' % (k, json.dumps(v, separators=(',', ':'))))
        fh.write('};\nconst BFLOOR = {\n')
        for k, v in B.items(): fh.write('  %s: %s,\n' % (k, json.dumps(v, separators=(',', ':'))))
        UI = icons(os.path.join(SRC, 'ui', 'icons.png')) if os.path.exists(os.path.join(SRC, 'ui', 'icons.png')) else {}
        fh.write('};\n// UICON[name] = { b: 24x24 for menus, s: 12x12 for lists }, each { n, p: 15 colours, d: base64 nibbles }\nconst UICON = {\n')
        for k, v in UI.items(): fh.write('  %s: %s,\n' % (k, json.dumps(v, separators=(',', ':'))))
        fh.write('};\n// the new faces join the first cart\'s portraits (cfeports.js loads first)\nObject.assign(CF_PORTS, {\n')
        for k, v in PT.items(): fh.write('  %s: %s,\n' % (json.dumps(k), json.dumps(v, separators=(',', ':'))))
        fh.write('});\n')
    print(len(S), 'sheets,', len(B), 'floors ->', OUT, os.path.getsize(OUT) // 1024, 'KB')
    if len(sys.argv) > 1:  # preview: every sheet's three frames on a grey card, 2x
        rows = []
        for k, v in S.items():
            pal = [(80, 80, 96)] + [tuple(int(h[j:j + 2], 16) for j in (1, 3, 5)) for h in v['p']]
            fr = []
            for b in v['f']:
                by = np.frombuffer(base64.b64decode(b), np.uint8); idx = np.stack([by >> 4, by & 15], 1).flatten()[:v['w'] * v['h']]
                fr.append(np.array([pal[i] for i in idx], np.uint8).reshape(v['h'], v['w'], 3))
            rows.append(np.concatenate(fr, 1))
        W = max(r.shape[1] for r in rows); Ht = sum(r.shape[0] + 4 for r in rows)
        card = np.full((Ht, W, 3), 40, np.uint8); y = 0
        for r in rows: card[y:y + r.shape[0], :r.shape[1]] = r; y += r.shape[0] + 4
        Image.fromarray(card).resize((W * 2, Ht * 2), Image.NEAREST).save(sys.argv[1]); print('preview', sys.argv[1])
