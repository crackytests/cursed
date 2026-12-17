export function openWeaponWorkbench({ game, weapons, sprites, handless = {} }) {
  const panel = document.createElement('aside');
  panel.className = 'weapon-workbench';
  panel.setAttribute('aria-label', 'Weapon workbench');
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('./weapon-workbench.css', import.meta.url);
  document.head.append(css);
  panel.innerHTML = `
    <header><h1>Weapon workbench</h1><a href="?">Exit</a></header>
    <label>Weapon <select data-ui="weapon"></select></label>
    <label>Sprite <select data-ui="variant"><option value="original">Original</option><option value="handless">Handless</option><option value="candidate">Candidate</option></select></label>
    <label>Motion <select data-ui="motion"></select></label>
    <div class="wb-row"><button data-ui="play">Play motion</button><button data-ui="holster">Holster</button></div>
    <fieldset><legend>Try a replacement</legend>
      <label>Load PNG <input data-ui="file" type="file" accept="image/png,.png"></label>
      <label>Scale <input data-ui="scale" type="range" min="40" max="125" value="100" aria-label="Candidate scale"></label>
      <label>Horizontal <input data-ui="x" type="range" min="-100" max="100" value="0"></label>
      <label>Vertical <input data-ui="y" type="range" min="-100" max="100" value="0"></label>
      <button data-ui="export">Download fitted PNG</button>
    </fieldset>
    <label>What should change? <textarea data-ui="notes" rows="2" placeholder="Describe the silhouette, grip, or angle"></textarea></label>
    <div class="wb-row"><button data-ui="prompt">Copy regen prompt</button><button data-ui="reference">Download current PNG</button></div>
    <p data-ui="status" role="status">Use the prompt and current PNG in ImageGen, then load the result here.</p>`;
  document.body.append(panel);

  const ui = name => panel.querySelector(`[data-ui="${name}"]`);
  const entries = [...Object.entries(weapons), ['fist', { n: 'Unarmed', sp: 1.5 }]];
  const items = new Map(entries.map(([id]) => [id, id === 'fist' ? undefined : { id }]));
  const candidates = new Map();
  let player = { sheathed: false };
  const selected = ui('weapon');
  const variant = ui('variant');
  const motion = ui('motion');
  const status = ui('status');
  let swing = null;
  let request = 0;

  const setOptions = (el, values) => el.replaceChildren(...values.map(([id, name]) => new Option(name, id)));
  setOptions(selected, entries.map(([id, stats]) => [id, stats.n]));
  const initial = new URLSearchParams(location.search).get('weapon');
  if (items.has(initial)) selected.value = initial;
  function refresh() {
    const id = selected.value;
    const candidate = candidates.get(id);
    for (const option of variant.options) {
      if (option.value === 'candidate') option.disabled = !candidate;
      if (option.value === 'handless') option.hidden = option.disabled = !handless[id];
    }
    variant.value = candidate ? 'candidate' : handless[id] ? 'handless' : 'original';
    ui('export').disabled = !candidate;
    ui('reference').disabled = !sprites[id];
    for (const key of ['scale', 'x', 'y']) {
      ui(key).disabled = !candidate;
      ui(key).value = candidate?.[key] ?? (key === 'scale' ? 100 : 0);
    }
    const attacks = id === 'fist' ? [['thrust', 'Punch']] : weapons[id].bow
      ? [['thrust', game === 'deadair' ? 'Draw and release' : 'Fire']]
      : [['slash', 'Slash'], ['chop', 'Chop'], ['thrust', 'Thrust']];
    setOptions(motion, attacks);
    player = { sheathed: player.sheathed };
    swing = null;
  }

  function fit(candidate) {
    const { image, bounds, canvas, scale, x, y, reference } = candidate;
    const ctx = canvas.getContext('2d');
    const w = bounds.right - bounds.left, h = bounds.bottom - bounds.top;
    const native = image.width === 320 && image.height === 320;
    const base = native ? 1 : Math.min(reference.width / w, reference.height / h);
    const factor = base * scale / 100;
    const right = native ? bounds.right : reference.right;
    const bottom = native ? bounds.bottom : reference.bottom;
    ctx.clearRect(0, 0, 320, 320);
    ctx.drawImage(image, bounds.left, bounds.top, w, h,
      right - w * factor + x, bottom - h * factor + y, w * factor, h * factor);
  }

  function download(canvas, filename) {
    canvas.toBlob(blob => {
      if (!blob) return;
      const location = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = location;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(location), 1000);
    }, 'image/png');
  }

  selected.addEventListener('change', refresh);
  variant.addEventListener('change', () => { player = { sheathed: player.sheathed }; });
  ui('play').addEventListener('click', () => {
    const id = selected.value, stats = weapons[id];
    if (player.sheathed) player = { sheathed: false };
    ui('holster').textContent = 'Holster';
    const bow = !!stats?.bow;
    swing = { weapon: items.get(id), kind: motion.value, t: 0, dur: (bow ? .7 : .55) / (stats?.sp ?? 1.5), bow };
  });
  ui('holster').addEventListener('click', e => {
    player.sheathed = !player.sheathed;
    swing = null;
    e.currentTarget.textContent = player.sheathed ? 'Draw' : 'Holster';
  });

  ui('file').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    const id = selected.value, token = ++request;
    e.target.value = '';
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (token !== request) return;
      const bounds = visibleBounds(image);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 320;
      const original = sprites[id] && visibleBounds(sprites[id]);
      const reference = original
        ? { ...original, width: original.right - original.left, height: original.bottom - original.top }
        : { right: 308, bottom: 320, width: 294, height: 308 };
      const candidate = { image, bounds, canvas, reference, scale: 100, x: 0, y: 0 };
      fit(candidate);
      candidates.set(id, candidate);
      if (selected.value === id) refresh();
      status.textContent = `Loaded a candidate for ${weapons[id]?.n ?? 'Unarmed'}. Switch Sprite to compare.`;
    } catch (error) {
      status.textContent = token === request ? error.message : status.textContent;
    } finally {
      URL.revokeObjectURL(url);
    }
  });
  for (const key of ['scale', 'x', 'y']) {
    ui(key).addEventListener('input', () => {
      const candidate = candidates.get(selected.value);
      if (!candidate) return;
      candidate[key] = Number(ui(key).value);
      variant.value = 'candidate';
      fit(candidate);
    });
  }
  ui('reference').onclick = () => download(sprites[selected.value], `${game}-${selected.value}-current.png`);
  ui('export').onclick = () => download(candidates.get(selected.value).canvas, `${game}-${selected.value}-replacement.png`);
  ui('prompt').onclick = async () => {
    const id = selected.value;
    const name = weapons[id]?.n ?? 'unarmed gloved fist';
    const style = game === 'deadair'
      ? 'Dead Air. Weathered desert fantasy, dark leather gloves and dusty brown cuffs.'
      : 'SR Tokyo. Retro Tokyo cyberpunk, black armored gloves and dark teal cuffs.';
    const notes = ui('notes').value.trim();
    const prompt = `Regenerate the attached game sprite as a single static first-person ${name} HUD viewmodel for ${style} Match the cuff, hand scale, and hand-painted late-90s 3D game texture. View from slightly above and behind the player's right hand. Show top and side planes with the weapon receding toward the upper left. The glove wraps naturally around the grip and the forearm exits at the bottom right. Return one square PNG with a genuinely transparent background and no text, scenery, extra objects, or effects.${notes ? '\nRequested changes: ' + notes : ''}`;
    try {
      await navigator.clipboard.writeText(prompt);
      status.textContent = 'Prompt copied. Attach the current PNG when you generate the replacement.';
    } catch {
      const copy = document.createElement('textarea');
      copy.readOnly = true;
      copy.value = prompt;
      status.replaceChildren(copy);
      copy.select();
      copy.focus();
    }
  };

  refresh();
  return dt => {
    if (swing) {
      swing.t += dt;
      if (swing.t >= swing.dur) swing = null;
    }
    const id = selected.value;
    const art = variant.value === 'candidate' ? candidates.get(id)?.canvas
      : variant.value === 'handless' ? handless[id] : sprites[id];
    return { player, item: items.get(id), swing, art };
  };
}

function visibleBounds(image) {
  if (image.width * image.height > 16_000_000) throw Error('Use a PNG smaller than 16 megapixels.');
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let left = canvas.width, right = 0, top = canvas.height, bottom = 0, transparent = false;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const alpha = data[(y * canvas.width + x) * 4 + 3];
      if (alpha === 0) transparent = true;
      if (alpha < 16) continue;
      left = Math.min(left, x); right = Math.max(right, x + 1);
      top = Math.min(top, y); bottom = Math.max(bottom, y + 1);
    }
  }
  if (!transparent || !right) throw Error('Load a PNG with visible artwork and a transparent background.');
  return { left, right, top, bottom };
}
