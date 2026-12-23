"""KING OF WARDRAGON PASS (kdp/) art pipeline:
kdp/src/*.{png,jpg,webp} -> kdp/img/*.png (Moebius x Enki Bilal fine print finish).
- Auto-trims accidental bright paper margins on full-bleed frames
- p_* portraits: 256x256 square cover crop
- ev_* / hq_* narrative & myth plates: 640x480 4:3 cover crop
- title_keyart / tula_panorama / pass_map / end_* stills: 960x540 widescreen 16:9 cover crop
Usage: python -I tools/kdpconv.py [name ...]
"""
import os, sys, glob
import numpy as np
from PIL import Image, ImageEnhance

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'kdp', 'src')
OUT = os.path.join(ROOT, 'kdp', 'img')

def trim_paper_border(im):
    a = np.array(im.convert('RGB'))
    h, w = a.shape[:2]
    top_bright = (a[0, :, :].mean(axis=1) > 238).mean()
    bot_bright = (a[-1, :, :].mean(axis=1) > 238).mean()
    lft_bright = (a[:, 0, :].mean(axis=1) > 238).mean()
    rgt_bright = (a[:, -1, :].mean(axis=1) > 238).mean()
    if (top_bright + bot_bright + lft_bright + rgt_bright) >= 2.6:
        mx, my = int(w * 0.03), int(h * 0.03)
        return im.crop((mx, my, w - mx, h - my))
    return im

def cover_crop(im, w, h):
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - w) // 2
    y = (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))

def subtle_bd_print(im):
    # Subtle Franco-Belgian fine-ink crispness & warm matte pastel cohesion
    im = ImageEnhance.Contrast(im).enhance(1.05)
    im = ImageEnhance.Sharpness(im).enhance(1.10)
    return im

def convert_file(src_path):
    name = os.path.splitext(os.path.basename(src_path))[0]
    im = Image.open(src_path).convert('RGB')
    im = trim_paper_border(im)
    if name.startswith('p_'):
        im = cover_crop(im, 256, 256)
    elif name.startswith('ev_') or name.startswith('hq_'):
        im = cover_crop(im, 640, 480)
    else:
        im = cover_crop(im, 960, 540)
    im = subtle_bd_print(im)
    out_path = os.path.join(OUT, name + '.png')
    im.save(out_path, optimize=True)
    print(f'ok {name} -> {im.size[0]}x{im.size[1]}')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    files = sorted(
        glob.glob(os.path.join(SRC, '*.png')) +
        glob.glob(os.path.join(SRC, '*.jpg')) +
        glob.glob(os.path.join(SRC, '*.webp'))
    )
    if len(sys.argv) > 1:
        want = set(sys.argv[1:])
        files = [f for f in files if os.path.splitext(os.path.basename(f))[0] in want]
    for f in files:
        convert_file(f)
