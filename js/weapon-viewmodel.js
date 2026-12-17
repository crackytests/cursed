// First-person poses use offsets in sprite widths, roll in radians, and scale
// about the cuff. Strike and shot timing matches the simulation's .45 hit point.
const REST = [0, 0, 0, 1];
const POSES = {
  bladeSlash: [[.24, .33, .10, .89, .99], [.36, .23, 0, .67, 1.08], [.45, -.26, 0, -.37, 1.24], [.57, -.69, .03, -.83, 1.21], [.72, -.59, .27, -.88, 1.04]],
  bladeChop: [[.29, .26, .02, .59, 1.40], [.45, -.19, 0, .17, 1.25], [.57, -.24, .43, -.06, 1.03], [.73, -.17, .49, -.08, .94]],
  bladeThrust: [[.24, .10, .20, .11, .82], [.45, -.28, 0, .05, 1.47], [.55, -.27, 0, .04, 1.39], [.72, -.08, .09, .03, 1.06]],
  slash: [[.28, .22, .10, .58, .94], [.45, -.43, .02, -.60, 1.13], [.64, -.33, .19, -.75, 1.05]],
  chop: [[.28, .10, .07, .43, 1.16], [.45, -.15, .13, -.22, 1.27], [.64, -.07, .31, -.12, 1.02]],
  thrust: [[.24, .09, .12, .16, .89], [.45, -.31, .01, -.19, 1.29], [.60, -.23, .04, -.15, 1.17]],
  punch: [[.24, .16, .14, .32, .87], [.45, -.37, .03, -.27, 1.40], [.59, -.19, .12, -.12, 1.12]],
  bow: [[.36, -.11, .03, -.14, 1.10], [.45, -.14, .02, -.17, 1.13], [.55, -.08, .09, -.02, 1.02], [.73, .03, .13, .08, .96]],
  pistol: [[.40, -.08, .01, -.09, 1.08], [.51, .07, .08, .25, 1.13], [.68, -.01, .11, -.04, 1]],
  rifle: [[.40, -.10, 0, -.06, 1.06], [.51, .03, .07, .14, 1.10], [.66, -.03, .08, -.04, 1.01]],
  smg: [[.39, -.05, .01, -.05, 1.03], [.52, .06, .08, .18, 1.09], [.72, -.02, .03, -.10, 1.01]],
  shotgun: [[.42, -.08, 0, -.11, 1.09], [.52, .10, .13, .32, 1.17], [.69, .18, .22, .19, 1], [.83, .07, .09, -.06, .98]],
};

const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

export function attackPose(style, progress) {
  if (!POSES[style] || progress <= 0 || progress >= 1) return REST;
  let from = [0, ...REST];
  for (const to of POSES[style]) {
    if (progress <= to[0]) return between(from, to, progress);
    from = to;
  }
  return between(from, [1, ...REST], progress);
}

// Cell rectangles and grip pivots are in atlas pixels. The canvas remains local
// to the weapon, so the renderer can rotate it independently of its neighbors.
export async function loadHandlessAtlas(url, entries, target) {
  const atlas = new Image();
  atlas.src = url;
  try {
    await atlas.decode();
  } catch {
    return;
  }
  for (const [id, [left, top, width, height, gripX, gripY, span = .58]] of Object.entries(entries)) {
    const art = document.createElement('canvas');
    const size = Math.max(width, height);
    art.width = art.height = size;
    art.getContext('2d').drawImage(atlas, left, top, width, height, 0, 0, width, height);
    art.gripPivot = [(gripX - left) / size, (gripY - top) / size];
    art.viewmodelSpan = span;
    target[id] = art;
  }
}

function between(from, to, progress) {
  const t = ease((progress - from[0]) / (to[0] - from[0]));
  return REST.map((_, i) => mix(from[i + 1], to[i + 1], t));
}

export function drawWeapon(ctx, state, { player, item, art, swing, style, weight, bob, dt, width, height }) {
  const next = player.sheathed ? null : art;
  if (state.player !== player) {
    Object.assign(state, { player, art: next, item, visible: next ? 1 : 0 });
  }
  const selected = state.art === next && state.item === item;
  if ((selected && next) || !state.art) {
    state.art = next;
    state.item = item;
    state.visible = next ? Math.min(1, state.visible + dt / .20) : 0;
  } else {
    state.visible = Math.max(0, state.visible - dt / .14);
    if (state.visible === 0) {
      state.art = next;
      state.item = item;
    }
  }
  if (!state.art || state.visible === 0) return;

  const size = Math.min(height * .55, width * .60);
  const active = swing && selected && swing.weapon === item;
  if (state.art.gripPivot) {
    drawHandlessWeapon(ctx, state.art, width, height, style, active ? swing.t / swing.dur : 0, 1 - ease(state.visible), bob);
    return;
  }
  const [x, y, roll, scale] = active ? attackPose(style, swing.t / swing.dur) : REST;
  const motion = active && !swing.bow && item ? Math.max(.72, 1 - weight * .027) : 1;
  const lowered = 1 - ease(state.visible);
  const tilt = roll * motion + lowered * .30;
  const cuff = size * .8;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(width / 2 - size * .17 + cuff + size * (x * motion + lowered * .16 + bob * .021),
    height + size * (y * motion + lowered * .80 + Math.abs(bob) * .013 + Math.abs(tilt) * .17));
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.drawImage(state.art, -cuff, -size, size, size);
  ctx.restore();
}

const BLADE_ATTACK = { slash: 'bladeSlash', chop: 'bladeChop', thrust: 'bladeThrust' };

function drawHandlessWeapon(ctx, art, width, height, style, progress, lowered, bob) {
  const size = Math.min(height * (art.viewmodelSpan ?? .58), width * .77);
  const [px, py] = art.gripPivot;
  const attack = BLADE_ATTACK[style] ?? style;
  const draw = (at, opacity) => {
    const [x, y, roll, scale] = attackPose(attack, at);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha *= opacity;
    ctx.translate(width * .5 + size * (.62 + x + lowered * .16 + bob * .021),
      height + size * (.035 + y + lowered * .77 + Math.abs(bob) * .013));
    ctx.rotate(roll + lowered * .3);
    ctx.scale(scale, scale);
    ctx.drawImage(art, -px * size, -py * size, size, size);
    ctx.restore();
  };
  // Brief afterimages track the fast part of the blade's arc.
  if (style === 'slash' && progress > .36 && progress < .61) {
    const strength = Math.sin(Math.PI * (progress - .36) / .25);
    draw(progress - .065, strength * .12);
    draw(progress - .032, strength * .23);
  }
  draw(progress, 1);
}
