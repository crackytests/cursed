"""DEAD AIR music: render the tracks in music_assets/dead-air/music_assets.md through a running ComfyUI (ACE-Step 1.5 turbo).
The .md is the source of truth: each '### da_x' section (or table row) gives caption, lyrics, duration, BPM, key, metre.
Workflow = ComfyUI's audio_ace_step_1_5_checkpoint template (turbo AIO, shift 3, 8 steps, cfg 1, euler/simple).
usage: python -I tools/damusic.py [only=da_title,da_day] [seeds=3] [list=1] [port=8001] [redo=1]
Masters stay in ComfyUI's output folder (<ComfyUI>/output/deadair/<name>_s<seed>_00001_.flac; J: is short on space).
ship=1 converts one take per track (pick=da_title:2101,... to choose a seed, default 101) to deadair/music/<name>.ogg for the game.
"""
import glob, json, os, re, subprocess, sys, time, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
args = dict(a.split('=', 1) for a in sys.argv[1:])
# game=<id>: (prompt sheet folder, game folder, track prefix, ComfyUI output subfolder)
GAMES = {'deadair': ('dead-air', 'deadair', 'da_', 'deadair'), 'arcanum': ('arcanum', 'arcanum', 'ao_', 'arcanum'), 'gothic': ('gothic', 'gothic', 'gb_', 'gothic'), 'stream': ('iw3d-stream', 'iw3dstream', 'st_', 'iw3dstream'), 'ledger': ('black-ledger', 'mutant', 'bk_', 'blackledger')}
SHEET, GDIR, PRE, SUB = GAMES[args.get('game', 'deadair')]
MD = os.path.join(ROOT, 'music_assets', SHEET, 'music_assets.md')
GAME = os.path.join(ROOT, GDIR, 'music')
COMFY_OUT = os.path.join(os.path.expanduser('~'), 'Documents', 'ComfyUI', 'output')
BASE = 'http://127.0.0.1:' + args.get('port', '8001')
CKPT = 'ace_step_1.5_turbo_aio.safetensors'

KEYFIX = {'-flat': 'b', '-sharp': '#'}
MODE = {'phrygian': 'minor', 'dorian': 'minor', 'aeolian': 'minor', 'lydian': 'major', 'mixolydian': 'major', 'ionian': 'major'}
def keyscale(k):
    k = k.strip()
    for a, b in KEYFIX.items(): k = k.replace(a, b)
    root, mode = k.split(' ', 1)
    return root + ' ' + MODE.get(mode.lower(), mode.lower())

def parse():
    text = open(MD, encoding='utf8').read(); tracks = []
    meta_re = re.compile(r'(\d+) s(?: each)? · (\d+) BPM · ([A-G][^·]*?) · (\d)/(\d)')
    for sec in re.split(r'\n### ', text)[1:]:
        name = sec.split()[0]; m = meta_re.search(sec)
        if not name.startswith(PRE) or not m: continue
        dur, bpm, key, ts = float(m[1]), int(m[2]), keyscale(m[3]), m[4]
        block = re.search(r'```\n(.*?)```', sec, re.S)[1]
        # one block may hold several tracks (a bare 'da_x' line starts each)
        parts = re.split(r'\n(?=' + PRE + r'\w+\n)', '\n' + block) if re.search(r'^' + PRE + r'\w+$', block, re.M) else [name + '\n' + block]
        for p in parts:
            p = p.strip()
            if not p: continue
            n, body = p.split('\n', 1)
            cap = re.search(r'Caption: (.*)', body)[1].strip(); lyr = body.split('Lyrics:', 1)[1].strip()
            tracks.append(dict(name=n, tags=cap, lyrics=lyr, dur=dur, bpm=bpm, key=key, ts=ts))
    for row in re.findall(r'^\| `(da_end_\w+)` \| [^|]+\| (\d+) · ([^|]+?) \| `([^`]+)` \|', text, re.M):
        tracks.append(dict(name=row[0], tags=row[3], lyrics='[Instrumental]', dur=75.0, bpm=int(row[1]), key=keyscale(row[2]), ts='4'))
    for row in re.findall(r'^\| `(da_st_\w+)` \| [^|]+\| `([^`]+)` \|', text, re.M):
        tracks.append(dict(name=row[0], tags=row[1], lyrics='[Instrumental]', dur=15.0, bpm=100, key='C major', ts='4'))
    return tracks

def workflow(t, seed):
    return {
        '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': CKPT}},
        '2': {'class_type': 'ModelSamplingAuraFlow', 'inputs': {'model': ['1', 0], 'shift': 3}},
        '3': {'class_type': 'TextEncodeAceStepAudio1.5', 'inputs': {'clip': ['1', 1], 'tags': t['tags'], 'lyrics': t['lyrics'], 'seed': seed, 'bpm': t['bpm'],
              'duration': t['dur'], 'timesignature': t['ts'], 'language': 'en', 'keyscale': t['key'], 'generate_audio_codes': False,  # flaky: sometimes renders droning mush
              'cfg_scale': 2.0, 'temperature': 0.85, 'top_p': 0.9, 'top_k': 0, 'min_p': 0.0}},
        '4': {'class_type': 'ConditioningZeroOut', 'inputs': {'conditioning': ['3', 0]}},
        '5': {'class_type': 'EmptyAceStep1.5LatentAudio', 'inputs': {'seconds': t['dur'], 'batch_size': 1}},
        '6': {'class_type': 'KSampler', 'inputs': {'model': ['2', 0], 'positive': ['3', 0], 'negative': ['4', 0], 'latent_image': ['5', 0],
              'seed': seed, 'steps': 8, 'cfg': 1.0, 'sampler_name': 'euler', 'scheduler': 'simple', 'denoise': 1.0}},
        '7': {'class_type': 'VAEDecodeAudio', 'inputs': {'samples': ['6', 0], 'vae': ['1', 2]}},
        '8': {'class_type': 'SaveAudio', 'inputs': {'audio': ['7', 0], 'filename_prefix': SUB + '/%s_s%d' % (t['name'], seed)}},
    }

def call(path, data=None):
    req = urllib.request.Request(BASE + path, data=json.dumps(data).encode() if data else None, headers={'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=60))

def master(name, seed):
    f = sorted(glob.glob(os.path.join(COMFY_OUT, SUB, '%s_s%d_*.flac' % (name, seed))), key=os.path.getmtime)
    return f[-1] if f else None

def render(t, seed):
    if master(t['name'], seed) and not args.get('redo'): return 'skip'
    pid = call('/prompt', {'prompt': workflow(t, seed), 'client_id': 'damusic'})['prompt_id']; t0 = time.time()
    while True:
        time.sleep(2); h = call('/history/' + pid)
        if pid in h:
            st = h[pid].get('status', {})
            if st.get('status_str') == 'error': raise RuntimeError(json.dumps(st.get('messages', []))[-600:])
            for o in h[pid]['outputs'].values():
                if o.get('audio'): return '%ds' % (time.time() - t0)
            raise RuntimeError('no audio in outputs')
        if time.time() - t0 > 1800: raise RuntimeError('timeout')

if __name__ == '__main__':
    tracks = parse()
    if args.get('list'):
        for t in tracks: print('%-26s %5.0fs %3d BPM %-9s %s/4  %s' % (t['name'], t['dur'], t['bpm'], t['key'], t['ts'], 'vocal' if t['lyrics'] != '[Instrumental]' else ''))
        print(len(tracks), 'tracks'); sys.exit()
    only = args['only'].split(',') if 'only' in args else None
    if args.get('ship'):
        pick = dict((k, int(v)) for k, v in (x.split(':') for x in args['pick'].split(','))) if 'pick' in args else {}
        os.makedirs(GAME, exist_ok=True)
        for t in tracks:
            if only and t['name'] not in only: continue
            src = master(t['name'], pick.get(t['name'], 101))
            if not src: print('MISSING', t['name']); continue
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:a', 'libvorbis', '-q:a', '4', os.path.join(GAME, t['name'] + '.ogg')], check=True)
            print('ship', t['name'], os.path.basename(src))
        if GDIR == 'mutant':
            files = sorted(f for f in os.listdir(GAME) if f.endswith('.ogg'))
            manifest = os.path.join(ROOT, 'mutant', 'bkmusic_files.js')
            open(manifest, 'w', encoding='utf8').write("'use strict';\n// generated by tools/damusic.py game=ledger ship=1: every recorded .ogg shipped in mutant/music/\nconst BK_MUSIC_FILES = " + json.dumps(files) + ";\n")
            print('wrote', os.path.relpath(manifest, ROOT), len(files), 'tracks')
        sys.exit()
    seeds = [101 + i * 1000 for i in range(int(args.get('seeds', 1)))]
    for t in tracks:
        if only and t['name'] not in only: continue
        for s in seeds:
            try: print(t['name'], s, render(t, s), flush=True)
            except Exception as e: print('FAIL', t['name'], s, e, flush=True)
