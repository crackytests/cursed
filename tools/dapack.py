"""DEAD AIR sprites: deadair/src/<name>.png (Codex art on a flat key colour) -> deadair/spr/<name>.png + deadair/spr/sprites.js
  w_*  first-person hand + weapon: cropped, anchored bottom-right in a 512x512 square
  m_* c_* n_*  4-frame front-view strips: split, one scale per strip, feet on one line, packed side by side
  d_* f_* c_engine  single objects: one frame repeated 4 times
Sheets are full colour at HI x the old floppy sizes, alpha hard-edged. The crunch is the game's Retro option now, not baked in.
usage: python -I tools/dapack.py [name ...]
"""
import os, sys, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from foconv import key, shrink
from ffspr import split, despeck

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC, OUT = os.path.join(ROOT, 'deadair', 'src'), os.path.join(ROOT, 'deadair', 'spr')
os.makedirs(OUT, exist_ok=True)
KC = {'green': (0, 255, 0), 'magenta': (255, 0, 255), 'blue': (0, 0, 255)}
keys = json.load(open(os.path.join(SRC, 'keys.json')))
HI = 4                                      # clean art: 4x the 1996 sizes (world size comes from aspect, not pixels)
FIG_H = 96 * HI                                 # pixels for a standing person; monsters/trees scale with it
SINGLE_H = {'f_pine': 160, 'f_cottonwood': 150, 'f_juniper': 110, 'f_pinyon': 110, 'f_cactus': 120, 'd_banner': 128, 'd_tank': 112, 'c_engine': 200,
            'd_light': 112, 'd_camera': 96, 'd_coffin': 104, 'd_console': 80, 'd_remains': 40, 'd_loot': 48, 'd_quest': 48,
            'p_pole': 160, 'p_joshua': 128, 'p_tufa': 128, 'p_moon': 128, 'p_motelsign': 128, 'p_stairs': 112, 'p_chess': 112, 'n_caterpillar': 140, 'p_neoncactus': 112}

def to_img(f):
    a = np.clip(f, 0, 255).astype(np.uint8); a[..., 3] = np.where(a[..., 3] > 128, 255, 0); return a
def crop(f):
    ys, xs = np.where(f[..., 3] > 128); return f[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

meta = {}
only = set(sys.argv[1:])
prev = {}
mf = os.path.join(OUT, 'sprites.js')
if os.path.exists(mf):
    t = open(mf).read(); prev = json.loads(t[t.index('{'):t.rindex('}') + 1])
for fn in sorted(os.listdir(SRC)):
    if not fn.endswith('.png'): continue
    n = fn[:-4]
    if only and n not in only:
        if n in prev: meta[n] = prev[n]
        if n + '_neon' in prev: meta[n + '_neon'] = prev[n + '_neon']
        continue
    if n.startswith(('fa_', 't_', 'g_', 'il_', 'ep_')):  # full-bleed art: no key colour
        im = Image.open(os.path.join(SRC, fn)).convert('RGB')
        if n.startswith('fa_'):  # facade 768 wide + a neon mask (bright saturated pixels glow at night)
            im = im.resize((768, round(768 * im.height / im.width)), Image.LANCZOS)
            hsv = np.asarray(im.convert('HSV')).astype(int); mask = ((hsv[..., 1] > 140) & (hsv[..., 2] > 200)) | (hsv[..., 2] > 245)
            qi = im.quantize(256, dither=Image.Dither.NONE); q = np.asarray(qi.convert('RGB'))  # 256-colour palette PNG: looks like the source at a fraction of the size
            qi.save(os.path.join(OUT, n + '.png'), optimize=True)
            Image.fromarray(np.where(mask[..., None], q, 0).astype(np.uint8)).quantize(256, dither=Image.Dither.NONE).save(os.path.join(OUT, n + '_neon.png'), optimize=True)
            meta[n] = {'w': im.width, 'h': im.height, 'n': 1}; meta[n + '_neon'] = {'w': im.width, 'h': im.height, 'n': 1}
        elif n.startswith('ep_'):  # ending slides: loaded only when shown (ui.js cards), so not listed in sprites.js
            im = im.resize((960, 600), Image.LANCZOS); im.quantize(256, dither=Image.Dither.NONE).save(os.path.join(OUT, n + '.png'), optimize=True); print('%-24s slide' % n); continue
        elif n.startswith('il_'):
            im = im.resize((1280, 800), Image.LANCZOS); im.quantize(256, dither=Image.Dither.NONE).save(os.path.join(OUT, n + '.png'), optimize=True); meta[n] = {'w': 1280, 'h': 800, 'n': 1}
        else:
            im = im.resize((512, 512), Image.LANCZOS); im.quantize(256, dither=Image.Dither.NONE).save(os.path.join(OUT, n + '.png'), optimize=True); meta[n] = {'w': 512, 'h': 512, 'n': 1}
        print('%-24s %s' % (n, meta[n])); continue
    a = key(os.path.join(SRC, fn), KC[keys.get(n, 'green')])
    if n.startswith('w_'):
        f = despeck(crop(a)); h, w = f.shape[:2]; s = 512 / max(h, w)
        g = shrink(f, s); h, w = g.shape[:2]
        sheet = np.zeros((512, 512, 4)); sheet[512 - h:, 512 - w:] = g
        meta[n] = {'w': 512, 'h': 512, 'n': 1}
    elif n.startswith(('d_', 'f_', 'p_')) or n in ('c_engine', 'n_caterpillar'):
        f = despeck(crop(a)); H = SINGLE_H.get(n, 72) * HI; g = shrink(f, H / f.shape[0]); h, w = g.shape[:2]
        sheet = np.zeros((h, w * 4, 4))
        for i in range(4): sheet[:, i * w:(i + 1) * w] = g
        meta[n] = {'w': w, 'h': h, 'n': 4}
    else:
        fr, bots = split(a, 4)
        if len(fr) != 4: print('WARN', n, 'found', len(fr), 'frames'); fr = (fr * 4)[:4]; bots = (bots * 4)[:4]
        fr = [despeck(f) for f in fr]

        base = np.median([f.shape[0] for f in fr[:3]]); s = FIG_H / base
        g = [shrink(f, s) for f in fr]
        H = max(x.shape[0] for x in g); Wd = max(x.shape[1] for x in g)
        sheet = np.zeros((H, Wd * 4, 4))
        for i, x in enumerate(g):
            h, w = x.shape[:2]; ox = i * Wd + (Wd - w) // 2; sheet[H - h:, ox:ox + w] = x
        meta[n] = {'w': Wd, 'h': H, 'n': 4, 'fig': FIG_H}
    out = to_img(sheet)
    Image.fromarray(out.astype(np.uint8), 'RGBA').quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(OUT, n + '.png'), optimize=True)
    print('%-14s %3dx%-3d' % (n, meta[n]['w'], meta[n]['h']))
open(mf, 'w').write("'use strict';\n// generated by tools/dapack.py: frame size of each sprite sheet in spr/ (4 frames side by side)\nconst SPRITES = " + json.dumps(meta, separators=(',', ':')) + ';\n')
print(len(meta), 'sheets ->', mf)
