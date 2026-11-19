'use strict';
// ================= WAVE 3: the rest of the speed family =================
// Loaded after xhedge2.js. CARL THE HEDGECARL grows to its full 19 acts (six zones x three, plus the Final
// Zone; no spin dash in this campaign - it is the pre-spin-dash source). HEDGECARL 2 grows to 20 acts /
// set pieces with seven half-pipe trials and Super Carl. And HEDGECARL CD: OUT OF OFFICE brings time travel:
// sustain speed past a time sign, travel into the past, break the generators, and the future changes.

// ---------------- the ROTATOR (son1): a maze that rotates around you, top-down ----------------
// The walls drift one step each cycle (that is the rotation). Collect the bux, then leave through the door.
// No timer; the drifting spikes are the failure. Six mazes, harder each time.
function rotorSpecial(n) {
  return new Promise(done => {
    const GW = 19, GH = 10;
    const S = { n, got: 0, t: 0, over: 0, won: 0, gx: 9, gy: 8, dx: 0, dy: 0, mv: 0, maze: [], buxs: [], drift: 0, spikes: [] };
    let prev = {};
    const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'c'];
    const seed = (n * 97 + 3) % 1000;
    const rnd = i => { let v = (seed % 997) * 1103515245 + i * 12345; v = (v ^ (v >>> 13)) >>> 0; return (v % 1000) / 1000; };
    const build = () => { // an authored maze: corridors, never a solid slab
      S.maze = Array.from({ length: GH }, () => Array(GW).fill(0));
      for (let y = 0; y < GH; y++) { S.maze[y][0] = 1; S.maze[y][GW - 1] = 1; }
      for (let x = 0; x < GW; x++) S.maze[0][x] = 1;
      // corridor walls: horizontal slabs with gaps, denser as n climbs
      for (let y = 2; y < GH; y += 2) for (let x = 2; x < GW - 2; x++) if (rnd(x * 31 + y * 7) < .3 + n * .06) S.maze[y][x] = 1;
      S.maze[GH - 1][9] = 0; S.maze[GH - 1][10] = 0; // the door at the bottom
      S.gx = 9 + (n % 3); S.gy = 1;
      S.buxs = []; let tries = 0;
      while (S.buxs.length < 16 + n * 2 && tries++ < 300) {
        const x = 1 + Math.floor(rnd(tries * 11 + 1) * (GW - 2)), y = 1 + Math.floor(rnd(tries * 7 + 3) * (GH - 2));
        if (!S.maze[y][x] && !S.buxs.some(b => b[0] === x && b[1] === y)) S.buxs.push([x, y]);
      }
      S.spikes = []; tries = 0;
      while (S.spikes.length < 2 + n && tries++ < 200) {
        const x = 1 + Math.floor(rnd(tries * 13 + 9) * (GW - 2)), y = 1 + Math.floor(rnd(tries * 5 + 5) * (GH - 2));
        if (!S.maze[y][x] && !S.buxs.some(b => b[1] === y && Math.abs(b[0] - x) < 2) && !S.spikes.some(sp => sp[0] === x && sp[1] === y)) S.spikes.push([x, y, Math.floor(rnd(x + y) * 4) - 2]);
      }
    };
    const cell = (x, y) => x < 0 || x >= GW || y < 0 || y >= GH || S.maze[y][x];
    build();
    const step = keys => {
      for (const k of KEYS) { const h = !!keys[k]; pressed[k] = h && !prev[k]; held[k] = h; prev[k] = h; }
      S.t++;
      if (S.over) { S.over++; return true; }
      if (held.left) S.dx = -1; else if (held.right) S.dx = 1; else S.dx = 0;
      if (held.up) S.dy = -1; else if (held.down) S.dy = 1; else S.dy = 0;
      const stepAmt = .07;
      for (let g = 0; g < 2; g++) {
        const nx = S.gx + S.dx * stepAmt, ny = S.gy + S.dy * stepAmt;
        if (!cell(Math.floor(nx + .35), Math.floor(ny + .35)) && !cell(Math.floor(nx + .65), Math.floor(ny + .65)) &&
            !cell(Math.floor(nx + .35), Math.floor(ny + .65)) && !cell(Math.floor(nx + .65), Math.floor(ny + .35))) { S.gx = nx; S.gy = ny; }
      }
      // the rotation: every 240 frames the corridors drift one step, and so do the spikes
      if (S.t % 240 === 0) {
        S.drift = (S.drift + 1) % 2;
        for (let y = 1; y < GH - 1; y++) { const row = S.maze[y]; const last = row[GW - 2]; for (let x = GW - 2; x > 1; x--) row[x] = row[x - 1]; row[1] = last; } // drift right
        for (const b of S.buxs) b[0] = b[0] >= GW - 2 ? 1 : b[0] + 1;
        for (const sp of S.spikes) sp[0] = sp[0] >= GW - 2 ? 1 : sp[0] + 1;
      }
      for (const sp of S.spikes) {
        sp[0] += (S.t % 120 < 60 ? 1 : -1) * .01; // they patrol slowly, always in the open
        if (sp[0] < 1 || sp[0] > GW - 2 || cell(Math.round(sp[0]), sp[1])) sp[0] = clamp(sp[0], 1, GW - 2);
        if (Math.abs(S.gx - sp[0]) < .55 && Math.abs(S.gy - sp[1]) < .55) { S.over = 1; S.won = 0; sfx('hurt'); }
      }
      for (let i = S.buxs.length - 1; i >= 0; i--) { const b = S.buxs[i]; if (Math.abs(S.gx - b[0]) < .5 && Math.abs(S.gy - b[1]) < .5) { S.buxs.splice(i, 1); S.got++; sfx('chat'); } }
      if (S.gy >= GH - 1 && S.buxs.length === 0) { S.over = 1; S.won = 1; sfx('get'); }
      if (S.t > 60 * 90) { S.over = 1; S.won = 0; }
      return true;
    };
    DBG.mode = 'rotor'; DBG.special = S;
    scene = { update() {}, draw() {
      cls(hex('#000024'));
      const cw = Math.floor(300 / GW), ch = Math.floor(170 / GH), x0 = (W - GW * cw) / 2;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        if (cell(x, y)) rectF(x0 + x * cw, 24 + y * ch, cw - 1, ch - 1, hex((x + y) & 1 ? '#24496d' : '#123649'));
      }
      for (const b of S.buxs) circF(x0 + (b[0] + .5) * cw, 24 + (b[1] + .5) * ch, 3.5, hex('#6dffff'));
      for (const sp of S.spikes) circF(x0 + (sp[0] + .5) * cw, 24 + (sp[1] + .5) * ch, 3.5, hex('#ff2449'));
      for (let x = 0; x < 2; x++) rectF(x0 + (9 + x) * cw, 24 + 8.6 * ch, cw - 1, 3, S.buxs.length ? hex('#49496d') : hex('#92ff49')); // the door
      const S2 = carlSet(OUTFITS.find(o => o.id === RUN.outfit) || OUTFITS[0]);
      drawScaled(S2.ball[(S.t >> 2) & 3], x0 + S.gx * cw - 4, 24 + S.gy * ch - 4, S2.P, 1.2);
      ctext('THE ROTATOR ' + (n + 1), 8, hex('#6dffff'), BLACK, 1);
      text('BLUE ' + S.got + ' LEFT ' + S.buxs.length, 8, 216, hex('#6dffff'));
      if (frame % 120 < 60) ctext('THE MAZE TURNS. DO NOT STAND WHERE IT TURNS INTO.', 108, UI.dim);
    } };
    run(async () => {
      music('chsrot'); await fadeIn(.06);
      while (!(S.over && S.over > 50)) { step(held); await nextFrame(); }
      await fadeOut(.08); music(null);
      scene = worldScene; DBG.mode = null; DBG.special = null; await fadeIn(.08); CUT = 0;
      done(!!S.won);
    });
  });
}

// ---------------- the UFO CATCH (soncd): the machine tries to grab your stone ----------------
// A crane-style stage: bux sweep across the field, the claw sweeps too; grab the bux it aims at, dodge the claw.
function ufoSpecial(n) {
  return new Promise(done => {
    const S = { t: 0, over: 0, won: 0, got: 0, need: 8 + n, x: 160, y: 190, vy: 0, on: 1, buxs: [], claw: { x: 160, dir: 1, drop: 0, hop: 0 }, misses: 3 };
    let prev = {};
    const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'c'];
    const step = keys => {
      for (const k of KEYS) { const h = !!keys[k]; pressed[k] = h && !prev[k]; held[k] = h; prev[k] = h; }
      S.t++;
      if (S.over) { S.over++; return true; }
      // the claw sweeps; when it stops overhead, it drops and grabs what is under it
      if (S.claw.drop > 0) {
        S.claw.drop--;
        if (S.claw.drop === 0) {
          S.buxs = S.buxs.filter(b => { if (Math.abs(b.x - S.claw.x) < 14) { if (Math.abs(b.x - S.x) < 14 && b.y > 150) { S.misses = Math.max(0, S.misses - 1); sfx('hurt'); } else sfx('chat'); return false; } return true; }); // the claw can take YOUR bux
        }
      } else {
        S.claw.x += S.claw.dir * 2.2; if (S.claw.x < 30 || S.claw.x > W - 30) { S.claw.dir = -S.claw.dir; if (++S.claw.hop % 3 === 0) S.claw.drop = 40; }
      }
      if (S.t % 26 === 0) S.buxs.push({ x: 20 + rnd(280), y: -10, vy: .8 + Math.random() * .8 });
      for (const b of S.buxs) b.y += b.vy;
      S.buxs = S.buxs.filter(b => b.y < 230);
      // Carl runs the floor of the machine; B jumps
      if (pressed.b && S.on) { S.vy = -5; S.on = 0; sfx('jump'); }
      if (!S.on) { S.vy += .3; S.y += S.vy; if (S.y >= 190) { S.y = 190; S.vy = 0; S.on = 1; } }
      for (const b of S.buxs) if (!b.take && Math.abs(b.x - S.x) < 12 && Math.abs(b.y - (S.y - 10)) < 14) { b.take = 1; S.got++; sfx('chat'); }
      S.buxs = S.buxs.filter(b => !b.take);
      if (held.left) S.x -= 2.6; if (held.right) S.x += 2.6; S.x = clamp(S.x, 16, W - 16);
      if (S.got >= S.need) { S.over = 1; S.won = 1; sfx('get'); }
      else if (S.misses <= 0 || S.t > 60 * 90 || pressed.c) { S.over = 1; S.won = 0; }
      return true;
    };
    DBG.mode = 'ufo'; DBG.special = S;
    scene = { update() {}, draw() {
      cls(hex('#160a28'));
      rectF(0, 18, W, 4, hex('#49246d'));
      for (const b of S.buxs) circF(b.x, b.y, 4, hex('#ffdb24'));
      const cxy = S.claw.drop > 0 ? 18 + (S.claw.drop / 40) * 160 : 18; // the drop telegraphs
      circF(S.claw.x, S.claw.drop > 0 ? 18 + (40 - S.claw.drop) * 4 : cxy, 7, hex(S.claw.drop > 0 ? '#ff2449' : '#49496d'));
      if (S.claw.drop > 0) rectF(S.claw.x - 1, 18, 2, (40 - S.claw.drop) * 4, hex('#6d6d6d'));
      const S2 = carlSet(OUTFITS.find(o => o.id === RUN.outfit) || OUTFITS[0]);
      if (!(S.misses < 3 && (frame & 2))) drawScaled(S2.run[1], S.x - 10, S.y - 26, S2.P, 1.5);
      ctext('UFO CATCH ' + (n + 1), 8, hex('#b6b6ff'), BLACK, 1);
      text('CAUGHT ' + S.got + '/' + S.need, 8, 216, hex('#ffdb24'));
      text('CHANCES ' + S.misses, 248, 216, S.misses > 1 ? UI.dim : hex('#ff2449'));
    } };
    run(async () => {
      music('hcufo'); await fadeIn(.06);
      while (!(S.over && S.over > 50)) { step(held); await nextFrame(); }
      await fadeOut(.08); music(null);
      scene = worldScene; DBG.mode = null; DBG.special = null; await fadeIn(.08); CUT = 0;
      done(!!S.won);
    });
  });
}

// ================================================================
// ================= CARL THE HEDGECARL: the full campaign =================
// Six zones x three acts, then the Final Zone: 19 total. Act 3 of each zone is a zone-specific Robuxnik
// machine. Labyrinth act 3 and Scrap Brain act 3 finish as pursuits instead of another wrecking ball.
// NO spin dash here: this campaign predates it. Rings, springs, seesaws, spike logs, lava, conveyors,
// vents, currents, monitors, freed robot animals. Six ROTATOR trials, six emeralds, all cosmetic.

// ---------------- son1 machines ----------------
Object.assign(BOSSES, {
  // GREEN HELL 3: THE WRECKER. Jump into the low pod; the swinging ball is a separate hazard.
  wrecker() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE WRECKER', hp: 6, max: 6, x: x0 + 10 * TS, y: floor - 74, w: 30, h: 26, dir: -1, t: 0, flash: 0, ba: 0,
      intro: async () => { banner('JUMP INTO THE POD. DODGE THE BALL.', 210); await wait(30); },
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 2, w: 26, h: 24 }; },
      ball() { const a = Math.sin(this.ba) * 1.1, cx = this.x + 15 + Math.sin(a) * 44, cy = this.y + 20 + Math.cos(a) * 44; return { x: cx - 9, y: cy - 9, w: 18, h: 18, cx, cy }; },
      hit(b) { if (this.dying || this.flash > 0) return clink(b); this.hp--; bossHitFlash(this); this.flash = 30; if (b && b.bump) PL.hurt = Math.max(PL.hurt, 30); if (this.hp === 3) quip('THE BALL IS BILLABLE.', this); if (this.hp <= 0) bossDown(this, async () => { quip('SCRAPPED. KIND OF.'); openArena(); }); },
      fire(z) { if (!this.dying && !this.flash && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        this.ba += .022; this.x = x0 + 10 * TS + Math.sin(this.t * .009) * 24;
        const b = this.ball(); if (!PL.dead && overlap(PL, b)) ouch(1, 'ball', b.cx);
        bossTouch(this, this.hitbox(), true);
      },
      draw() {
        const b = this.ball(), ax = this.x + 15, ay = this.y + 20;
        for (let i = 1; i < 8; i++) rectF(ax + (b.cx - ax) * i / 8 - 1 - camX, ay + (b.cy - ay) * i / 8 - 1 - camY, 2, 2, hex('#6d6d6d'));
        circF(b.cx - camX, b.cy - camY, 10, hex('#242424'));
        draw(XS.wrecker[(this.t >> 4) & 1], this.x - 3 - camX, this.y - camY, XP.bn, false, this.flash & 2 ? WHITE : 0);
      },
    };
    return B;
  },
  // MARBLE HELL 3: COLUMNIT. A lava pillar that surges up from the floor vents. Hittable while above ground
  columnit() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'COLUMNIT', hp: 8, max: 8, x: x0 + 14 * TS, y: floor, w: 28, h: 40, dir: 1, st: 'under', t: 0, flash: 0,
      hitbox() { return this.dying || this.st === 'under' ? none : { x: this.x + 4, y: this.y + 6, w: 20, h: 30 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('THE FOUNDATION IS FINE.', this); if (this.hp <= 0) bossDown(this, async () => { quip('SANK.'); openArena(); }); },
      fire(z) { if (!this.dying && this.st !== 'under' && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        if (this.st === 'under') { if (this.t > 60) { this.st = 'rise'; this.t = 0; this.x = clamp(PL.x - 14, x0 + 24, x0 + 16 * TS - this.w); sfx('alert'); } return; }
        this.y += this.st === 'rise' ? -4 : 4;
        if (this.st === 'rise' && this.y <= floor - this.h) { this.y = floor - this.h; this.st = 'spit'; this.t = 0; post.shake = 2; SHAKE = 6; }
        if (this.st === 'spit') { if (this.t === 26) { for (const d of [-2, 2]) SHOTS.push({ x: this.x + 14, y: this.y + 8, w: 10, h: 8, vx: d, vy: -4.4, ay: .2, t: 160, bongable: 1, fire: 1, solid: 0, spr: XS.fireball, P: XP.bong }); sfx('crash'); }
          if (this.t > 70) { this.st = 'sink'; this.t = 0; } }
        if (this.st === 'sink' && this.y >= floor) { this.y = floor; this.st = 'under'; this.t = 0; }
        if (this.st !== 'under' && !PL.dead) {
          const hb = this.hitbox(); if (overlap(PL, hb)) ouch(1, 'boss', hb.x + 10);
        }
      },
      draw() { if (this.st === 'under') return;
        draw(XS.columnit[this.st === 'rise' ? 1 : 0], this.x - 1 - camX, this.y - 8 - camY, XP.bn, false, this.flash & 2 ? WHITE : 0);
        for (let i = 0; i < 12; i++) { const fx = this.x + 4 + Math.sin(i * 2.1 + frame * .1) * 9; rectF(fx, this.y + Math.cos(i) * 8, 3, 20 + Math.sin(frame * .2 + i) * 6, hex('#ff9224')); } },
    };
    return B;
  },
  // SPRING YARD SALE 3: TRAPBALL. A spiked ball orbits on a chain; the socket opens once a cycle
  trapball() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'TRAPBALL', hp: 8, max: 8, x: x0 + 15 * TS, y: 3 * 16, w: 26, h: 26, t: 0, flash: 0, a: 0,
      hitbox() { const k = this.a % 6.283; const open = k > 3.5 || k < .5; return this.dying ? none : open ? { x: this.x + 13, y: this.y + 14, w: 18, h: 18 } : none; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('EVERYTHING IS HALF PRICE.', this); if (this.hp <= 0) bossDown(this, async () => { quip('SOLD OUT.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox() || { x: -999 })) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        this.a += this.hp > 4 ? .05 : .075;
        const bx = this.x + 13 + Math.cos(this.a) * 80, by = this.y + 20 + Math.sin(this.a) * 80;
        if (!PL.dead && overlap(PL, { x: bx - 12, y: by - 12, w: 24, h: 24 })) ouch(1, 'boss', bx);
        bossTouch(this, this.hitbox() === none ? { x: -999 } : this.hitbox(), false);
      },
      draw() {
        const cx = this.x + 22 - camX, cy = this.y + 23 - camY;
        rectF(cx - 12, cy - 16, 24, 20, hex('#49496d')); // the socket machine
        const k = this.a % 6.283, open = k > 3.5 || k < .5;
        rectF(cx - 6, cy - 12, 12, 10, open ? hex('#242436') : hex('#24496d'));
        circF(this.x + 13 + Math.cos(this.a) * 80 - camX, this.y + 20 + Math.sin(this.a) * 80 - camY, 11, hex(this.flash & 2 ? '#ffffff' : '#db9224'));
        for (let j = -8; j <= 8; j += 4) for (let i = -8; i <= 8; i += 4) if (i * i + j * j < 100 && ((i + j) >> 3 & 1)) rectF(this.x + 13 + Math.cos(this.a) * 80 + i - camX, this.y + 20 + Math.sin(this.a) * 80 + j - camY, 3, 3, hex('#6d3600'));
      },
    };
    return B;
  },
  // STARLIGHT PARKING 3: GATE BAR. Two half-gates close on you like a garage door. Duck the low one, run the high one
  gatebar() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'GATE BAR', hp: 9, max: 9, x: x0 + 15 * TS, y: floor - 30, w: 34, h: 30, dir: -1, st: 'idle', t: 0, flash: 0, vy: 0,
      hitbox() { return this.dying ? none : { x: this.x + 3, y: this.y + 8, w: 28, h: 20 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 5) quip('PARKING IS ENFORCED.', this); if (this.hp <= 0) bossDown(this, async () => { quip('TOWED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'idle') { this.dir = PL.x < this.x + 17 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.5, L, R);
          if (this.t > 70) { this.t = 0; this.st = ['slam', 'slam2'][(Math.random() * 2) | 0]; } }
        else if (this.st === 'slam') { // drops the low bar: JUMP it
          if (this.t === 20) { SHOTS.push({ x: this.x + (this.dir > 0 ? this.w : -70), y: floor - 14, w: 70, h: 8, vx: 0, vy: 0, t: 40, solid: 0, bar: 1 }); sfx('crash'); }
          if (this.t > 80) { this.st = 'idle'; this.t = 0; } }
        else if (this.st === 'slam2') { // drops the HIGH bar: stay low. Roll if you have to
          if (this.t === 20) { SHOTS.push({ x: this.x + (this.dir > 0 ? this.w : -70), y: floor - 34, w: 70, h: 8, vx: 0, vy: 0, t: 40, solid: 0, bar: 1 }); sfx('crash'); }
          if (this.t > 80) { this.st = 'idle'; this.t = 0; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { const f = this.st === 'slam' ? 1 : this.st === 'slam2' ? 2 : 0;
        draw(XS.gatebar[f], this.x - 2 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // SCRAP BRAIN 3: THE SCRAPPER. It drops from the ceiling on your spot, then ratchets sideways. Hit it while descending
  scrapper() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE SCRAPPER', hp: 9, max: 9, x: x0 + 14 * TS, y: 2 * TS, w: 32, h: 30, dir: 1, st: 'hover', t: 0, flash: 0,
      hitbox() { return this.dying || this.st !== 'drop' ? none : { x: this.x + 4, y: this.y + 10, w: 24, h: 20 }; },
      hit(b) { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('RECYCLING IS MANDATORY.', this); if (this.hp <= 0) bossDown(this, async () => { quip('COMPRESSED.'); openArena(); }); },
      fire(z) { if (!this.dying && this.st === 'drop' && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        if (this.st === 'hover') { this.x = clamp(this.x + Math.sin(this.t * .03) * 1.8, x0 + 24, x0 + 16 * TS - this.w);
          if (this.t > 50) { this.st = 'drop'; this.t = 0; this.tx = clamp(PL.x - 12, x0 + 24, x0 + 16 * TS - this.w); sfx('alert'); } }
        else if (this.st === 'drop') { this.y += 5; if (this.y >= floor - this.h) { this.y = floor - this.h; this.st = 'lift'; this.t = 0; sfx('crash'); post.shake = 3; SHAKE = 8;
            if (!PL.dead && overlap(PL, { x: this.x + 4, y: this.y + 10, w: 24, h: 20 })) ouch(1, 'boss', this.x + 16); } }
        else if (this.st === 'lift') { this.y -= 2.4; if (this.y <= 2 * TS) { this.y = 2 * TS; this.st = 'hover'; this.t = 0; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { if (this.st === 'hover' && (frame & 4)) {}
        draw(XS.scrapper[this.st === 'drop' ? 1 : 0], this.x - 1 - camX, this.y - camY, XP.bn, false, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
});

// ---------------- son1 art: wrecker, columnit, gatebar, scrapper, the seesaw ----------------
XS.wrecker = [0, 1].map(f => outline(spr(36, 26, g => {
  g.r(2, 8, 32, 14, 8); g.r(2, 8, 32, 2, 9); g.e(9, 13, 3, 2, 15); g.p(11, 12, 15);
  g.r(12, 2, 14, 7, 10); g.r(15, 3, 6, 4, 3);
  g.r(4, 20, 6, 4, 11); g.r(24, 20, 6, 4, 11);
  if (f) g.r(20, 16, 8, 2, 13);
}), 15));
XS.columnit = [0, 1].map(f => outline(spr(30, 52, g => {
  g.r(2, 8, 26, 42, 8); g.r(2, 8, 26, 2, 9);
  for (let y = 12; y < 46; y += 6) for (let x = 4; x < 24; x += 8) g.r(x + (y >> 2 & 2), y, 5, 4, 9);
  g.r(9, 0, 12, 9, 10); if (f) g.e(15, 2, 3, 3, 9);
  g.r(12, 4, 6, 3, 15);
}), 15));
XS.gatebar = [0, 1, 2].map(f => outline(spr(38, 30, g => {
  g.r(4, 2, 30, 12, 8); g.r(4, 2, 30, 2, 9); g.e(12, 7, 4, 3, 15); g.p(14, 6, 12); // the sensor head
  if (f === 1) { g.line(0, 22, 38, 26, 13); g.line(0, 23, 38, 27, 11); g.r(0, 24, 38, 2, 15); } // the low bar
  if (f === 2) { g.line(0, 6, 38, 10, 13); g.line(0, 7, 38, 11, 11); } // the high bar
  g.r(6, 14, 4, 16, 10); g.r(28, 14, 4, 16, 10);
}), 15));
XS.scrapper = [0, 1].map(f => outline(spr(34, 30, g => {
  g.r(4, 0, 26, 16, 8); g.r(4, 0, 26, 2, 9);
  g.e(10, 8, 4, 3, 15); g.e(24, 8, 4, 3, 15);
  for (let i = 0; i < 5; i++) g.line(6 + i * 5, 16, 8 + i * 5, f ? 27 : 24, 13); // the crusher teeth
  g.r(0, f ? 26 : 22, 34, 4, 11);
}), 15));
// the seesaw: a plank over a fulcrum
XS.seesaw = outline(spr(34, 10, g => { g.r(0, 2, 34, 4, 13); g.r(0, 2, 34, 1, 12); g.line(17, 6, 17, 9, 11); g.r(14, 9, 7, 1, 11); }), 15);

// ---------------- son1 new-zone themes, backdrops, tracks ----------------
BACKS.sy = T => { // the sale: billboards with giant letters, escalators behind them
  const off = camX * .25; for (let i = Math.floor(off / 110) - 1; i < Math.floor(off / 110) + 5; i++) { const x = i * 110 - off;
    rectF(x + 10, 30, 84, 46, hex('#12103a')); frameRect(x + 10, 30, 84, 46, hex('#ff2449'));
    const word = ['SALE', 'BUYS', 'BIG'][((i % 3) + 3) % 3]; for (let k = 0; k < word.length; k++) text(word[k], x + 20 + k * 16, 44 + ((i * 13) % 14), hex(['#ffdb24', '#6dffff', '#ff49db'][k % 3]), BLACK, 1); }
  const o2 = camX * .45; for (let i = Math.floor(o2 / 64) - 1; i < Math.floor(o2 / 64) + 7; i++) { const x = i * 64 - o2; rectF(x + 24, 96, 12, H, hex('#241a4f')); for (let y = 96; y < H; y += 10) rectF(x + 24, y, 12, 2, hex('#493670')); }
};
BACKS.parking = T => { // starlight parking: the night lot, the painted lines, one streetlight that works
  const sea = H - 40; rectF(0, sea, W, H, hex('#0a0a1c'));
  const off = camX * .3; for (let i = Math.floor(off / 46) - 1; i < Math.floor(off / 46) + 9; i++) { const x = i * 46 - off;
    rectF(x + 20, sea + 6, 26, 2, hex((i & 1) ? '#dbdbb6' : '#49496d')); } // painted stall lines
  for (let i = Math.floor(off / 140) - 1; i < Math.floor(off / 140) + 4; i++) { const x = i * 140 - off;
    rectF(x + 10, 90, 3, sea, hex('#49496d')); circF(x + 11, 86, 4, hex(((frame >> 4) + i) & 1 ? '#ffdb92' : '#92824a'));
    rectF(x + 40, sea - 30, 34, 26, hex('#0a0a1c')); frameRect(x + 40, sea - 30, 34, 26, hex('#36365a')); rectF(x + 49, sea - 22, 16, 10, hex('#12102a')); } // parked cars, unloved
  for (let i = 0; i < 30; i++) pset(((i * 91 - camX * .1) % 320 + 320) % 320, (i * 47) % 90, hex('#b6b6db'));
};
BACKS.scrap = T => { // the factory: pipes, pistons, a conveyor to nowhere
  const off = camX * .25; for (let i = Math.floor(off / 72) - 1; i < Math.floor(off / 72) + 7; i++) { const x = i * 72 - off;
    rectF(x + 8, 20, 10, H, hex('#1c2a1c')); rectF(x + 18, 20 + (i * 29) % 60, 30, 14, hex('#24363a')); rectF(x + 22, 24 + (i * 29) % 60, 22, 3, hex(((frame >> 3) + i) & 1 ? '#6d6d92' : '#49496d')); }
  const o2 = camX * .5; for (let i = Math.floor(o2 / 60) - 1; i < Math.floor(o2 / 60) + 8; i++) { const x = i * 60 - o2;
    rectF(x + 20, 0, 6, 60 + (i * 41) % 50, hex('#494949')); rectF(x + 26, 60 + (i * 41) % 50 - 10, 3, 10, hex('#0a2010')); } // hanging pipes
};
Object.assign(XTHEMES, {
  syd: { P: tpal('#12103a', '#241a4f', '#493670', '#b692db', '#241a4f', '#493670', '#ffdb24'), sky: ['#0a0424', '#241a4f'], kind: 'sy', tile: 'brick', grass: false, far: '#12103a', mid: '#1c1236', music: 'csyd' },
  slp: { P: tpal('#0a0a1c', '#12102a', '#36365a', '#b6b6db', '#242436', '#49496d', '#ffdb92'), sky: ['#000010', '#12102a'], kind: 'parking', tile: 'checker', grass: false, far: '#0a0a1c', mid: '#12102a', music: 'cslp' },
  scc: { P: tpal('#0a2010', '#1c2a1c', '#24363a', '#b6b6b6', '#0a2010', '#123624', '#49ff24'), sky: ['#001008', '#0a2010'], kind: 'scrap', tile: 'stone', grass: false, far: '#001008', mid: '#0a2010', music: 'cscb' },
});
Object.assign(TRACKS, {
  csyd: { bpm: 150, ch: [
    { ins: 'epiano', n: 'E4 . . G4 . . B4 . . G4 . . E4 . D4 . C4 . . E4 . . G4 . . B4 . . C5 . B4 . A4 .' },
    { ins: 'bass', n: 'C2 . . G2 . . C2 . . A1 . . F2 . . G2 . .' },
    { drum: 1, vol: .45, n: 'k . . h s . . h k . . h s . . h' }] },
  cslp: { bpm: 132, ch: [
    { ins: 'sax', n: 'D4 . . . F4 . . . A4 . . . F4 . D4 . C4 . . . D4 . . . F4 . . . D4 - - -' },
    { ins: 'bass', n: 'D2 . . . D2 . . . A#1 . . . A#1 . . . C2 . . . C2 . . . F2 . . . G2 . . .' },
    { ins: 'bell', vol: .3, n: '. . . F5 . . . . F5 . . . . . . .' },
    { drum: 1, vol: .4, n: 'k . . s . . h . k . . s . . h .' }] },
  cscb: { bpm: 158, ch: [
    { ins: 'organ', n: 'C4 . C4 . C4 . D#4 . C4 . C4 . A#3 . . . C4 . C4 . C4 . D#4 . F4 . G4 . F4 . D#4 .' },
    { ins: 'slap', n: 'C2 C2 G2 G2 C2 C2 G2 G2 A#1 A#1 F2 F2 C2 C2 G2 G2' },
    { drum: 1, n: 'k h k h s . k h k h k h s h s h' }] },
});
// ---------------- son1 mechanics: seesaws and rescued robots ----------------
// S: the seesaw. Land on a low or level end and it presses down; at full tilt the plank throws whoever
// stands on that end. Riding an end follows the spring. Carl can bounce across gaps with it.
BONUS_ENTS.S = (wx, wy) => ({ kind: 'seesaw', cx: wx + 16, cy: wy + 14, tilt: 0,
  upd(e) {
    const ly = e.cy - e.tilt * 12, ry = e.cy + e.tilt * 12, lx = e.cx - 15, rx = e.cx + 15;
    if (PL.vy > 1) {
      for (const side of [-1, 1]) {
        const ex = side < 0 ? lx : rx, ey = side < 0 ? ly : ry;
        if (Math.abs(PL.x + 5 - ex) < 11 && PL.y + PL.h >= ey - 5 && PL.y + PL.h <= ey + 9) {
          PL.y = ey - PL.h;
          const pressingDown = e.tilt === 0 || Math.sign(e.tilt) !== side;
          if (pressingDown) { // landing on the low end builds the launch
            e.tilt = clamp(e.tilt + side * .055, -.5, .5);
            if (Math.abs(e.tilt) >= .495) { e.tilt = 0; PL.vy = -8.6; PL.on = false; sfx('jump'); if (!RUN.saidSee) { RUN.saidSee = 1; quip('CATAPULT. FINE.'); } }
            else { PL.vy = 0; PL.on = true; }
          } else { PL.vy = 0; PL.on = true; } // landing on the raised end: nothing to press
        }
      }
    }
    const ridEnd = PL.x + 5 < e.cx ? -1 : 1;
    const riding = PL.on && Math.abs(PL.x + 5 - e.cx) < 17 && Math.abs(PL.y + PL.h - (ridEnd < 0 ? ly : ry)) < 5;
    if (riding) PL.y = (ridEnd < 0 ? ly : ry) - PL.h; // ride the spring
    else e.tilt *= .96; // unattended, the plank settles
    if (Math.abs(e.tilt) < .02) e.tilt = 0;
    return 1;
  },
  draw(e, sx, sy) {
    rectF(e.cx - 1 - camX, e.cy - 1 - camY, 2, 9, hex('#6d4924'));
    const ly = e.cy - e.tilt * 12 - camY, ry = e.cy + e.tilt * 12 - camY;
    for (let i = 0; i <= 8; i++) { const x = e.cx - 15 + i * (30 / 8) - camX, y = ly + (ry - ly) * (i / 8); rectF(x, y - 2, 4, 4, i & 1 ? hex('#b6926d') : hex('#8f6d3a')); }
  } });
// rescued robots: a monitor with item 'animal' pops a caged friend out of it. He hops away happy
giveItem = (function (old) { return function (it) {
  if (it === 'animal') {
    ENTS.push({ kind: 'friend', x: PL.x + 5 + (PL.face > 0 ? 22 : -22), y: PL.y, w: 12, h: 12, vy: -3, hops: 40, dir2: 0,
      upd(e) {
        e.vy = Math.min(e.vy + .22, 4); e.y += e.vy;
        const fy = Math.floor((e.y + e.h + 2) / TS);
        if (e.vy > 0 && (solidAt(Math.floor((e.x + 5) / TS), fy) || tileAt(Math.floor((e.x + 5) / TS), fy) === '=')) {
          e.y = fy * TS - e.h; e.vy = -2.6; e.dir2 = Math.sign(e.x - PL.x) || -1; e.x += e.dir2 * 1.2;
          if (--e.hops <= 0) e.dead = 1;
        }
        return 1;
      },
      draw(e, sx, sy) { circF(sx + 6, sy + 7, 5, hex('#ffdbb6')); circF(sx + 3, sy + 2, 2, hex('#db2424')); circF(sx + 9, sy + 2, 2, hex('#db2424')); pset(sx + 4, sy + 6, BLACK); pset(sx + 8, sy + 6, BLACK); } });
    quip('FREED. GOOD.'); sfx('crowd'); return;
  }
  return old(it);
}; }(giveItem));

// ---------------- son1 levels: Green Hell 3 -> Scrap Brain 3 ----------------
LEVELS.push(
  { id: 'son1g3', camp: 'son1', tag: '3', name: 'GREEN HELL', theme: 'ghz', card: 'zone', rules: SON1, goal: 'sign', boss: { id: 'wrecker', at: 220 }, items: { '214,11': 'bux10' },
    build() {
      const b = LB(280);
      b.ground(0, 60).put(3, 11, '@').row(6, 10, '$$$$$$').put(16, 11, 'M').fill(26, 27, 12, 12, '}').put(34, 11, 's').put(40, 11, 'c').put(48, 11, 'C').row(52, 10, '$$$$');
      b.ground(66, 140).put(72, 9, 'S').put(88, 11, 'z').put(96, 8, 'x').put(104, 11, 's').plat(108, 116, 5).row(108, 4, '$$$$$$$$').put(122, 11, 'C');
      b.ground(146, 219).put(152, 6, 'x').put(158, 11, 'c').put(166, 11, 'M').put(174, 11, 'C').fill(182, 183, 11, 11, '^').put(192, 11, 'z');
      b.put(208, 11, 'C').put(214, 11, 'M').row(216, 10, '$$$$');
      b.ground(220, 279).put(266, 11, 'E');
      return b;
    } },
  { id: 'son1m2', camp: 'son1', tag: '2', name: 'MARBLE HELL', theme: 'marble', card: 'zone', rules: SON1, goal: 'sign', items: {"14,11":"zap"},
    build() {
      const b = LB(260);
      b.ground(0, 60).put(3, 11, '@').row(6, 10, '$$$$$$').put(14, 11, 'M').put(22, 11, 'c').put(30, 11, 'C').fill(40, 41, 11, 11, '^');
      b.plat(48, 52, 9).plat(58, 62, 7).row(58, 6, '$$$$').ground(68, 130).put(74, 11, 'c').put(84, 11, 'M').fill(94, 95, 12, 12, '}').put(104, 11, 'C').put(114, 11, 'z');
      b.ground(136, 199).put(142, 11, 'M').put(152, 11, 'z').put(162, 11, 'C').fill(172, 173, 11, 11, '^').put(184, 11, 's').plat(186, 194, 5).row(186, 4, '$$$$$$$$');
      b.ground(200, 259).put(208, 11, 'c').put(226, 11, 'E');
      return b;
    } },
  { id: 'son1m3', camp: 'son1', tag: '3', name: 'MARBLE HELL', theme: 'marble', card: 'zone', rules: SON1, goal: 'sign', boss: { id: 'columnit', at: 200 }, items: {"72,11":"bux10","144,11":"animal"},
    build() {
      const b = LB(230);
      b.ground(0, 60).put(3, 11, '@').row(8, 10, '$$$$$$$').put(14, 11, 'M').fill(24, 25, 11, 11, '^').put(36, 11, 'C');
      b.ground(66, 130).put(72, 11, 'M').fill(82, 83, 12, 12, '}').put(92, 11, 'J').put(102, 11, 'C').put(112, 11, 'c');
      b.ground(136, 199).put(144, 11, 'M').put(156, 11, 'C').fill(166, 167, 11, 11, '^').put(178, 11, 'z');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'son1sy1', camp: 'son1', tag: '1', name: 'SPRING YARD SALE', theme: 'syd', card: 'zone', rules: SON1, goal: 'sign', items: {"80,11":"+","22,5":"animal"},
    build() {
      const b = LB(250);
      b.ground(0, 60).put(3, 11, '@').row(6, 10, '$$$$$$').fill(14, 15, 9, 11, '#').put(22, 5, 'M').put(30, 11, 'x').put(38, 11, 'C');
      b.plat(46, 50, 9).plat(56, 60, 7).row(56, 6, '$$$$').ground(66, 120).put(72, 11, 'G').put(80, 11, 'M').put(90, 11, 'x').put(100, 11, 'C');
      b.plat(126, 130, 10).plat(136, 140, 8).put(138, 7, 'x').ground(146, 200).put(154, 11, 'G').put(166, 11, 'C').fill(176, 177, 12, 12, '}').put(188, 11, 'x');
      b.ground(204, 249).put(214, 11, 'C').put(236, 11, 'E');
      return b;
    } },
  { id: 'son1sy2', camp: 'son1', tag: '2', name: 'SPRING YARD SALE', theme: 'syd', card: 'zone', rules: SON1, goal: 'sign', items: {"182,11":"+","130,11":"1up"},
    build() {
      const b = LB(250);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'x').put(26, 11, 'J').put(34, 11, 'C');
      b.fill(60, 96, 10, 10, 'b').row(64, 9, '$$$$$$').ground(100, 150).put(106, 11, 'G').put(116, 11, 'x').put(126, 11, 'C').fill(136, 137, 11, 11, '^');
      b.plat(146, 150, 9).plat(156, 160, 7).row(158, 6, '$$$$').ground(166, 214).put(172, 11, 'G').put(182, 11, 'M').put(192, 11, 'C');
      b.ground(220, 249).put(236, 11, 'E');
      b.put(130,11,'M');
      return b;
    } },
  { id: 'son1sy3', camp: 'son1', tag: '3', name: 'SPRING YARD SALE', theme: 'syd', card: 'zone', rules: SON1, goal: 'sign', boss: { id: 'trapball', at: 200 }, items: {"86,11":"zap"},
    build() {
      const b = LB(230);
      b.ground(0, 60).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'x').put(26, 11, 'M').put(36, 11, 'C').fill(46, 47, 11, 11, '^');
      b.ground(60, 128).put(66, 11, 'G').put(76, 11, 'x').put(86, 11, 'M').fill(96, 97, 12, 12, '}').put(106, 11, 'C');
      b.ground(134, 199).put(142, 11, 'G').put(152, 11, 'x').put(164, 11, 'C').fill(174, 175, 11, 11, '^');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'son1l2', camp: 'son1', tag: '2', name: 'LABYRINTH', theme: 'laby', card: 'zone', rules: SON1, goal: 'sign', water: 5, zones: [{ x0: 80, x1: 120, y0: 7, y1: 12, vy: -.05 }], items: {"90,11":"animal","10,4":"+"},
    build() {
      const b = LB(220);
      b.ground(0, 219, 12).fill(0, 16, 5, 5, '#').put(2, 4, '@').put(10, 4, 'M').row(4, 3, '$$$$$');
      b.put(26, 9, 'f').put(34, 11, 'v').fill(40, 44, 9, 11, '#').put(52, 8, 'j').put(60, 11, 'C').put(70, 10, 'f').put(90, 11, 'M')
      b.fill(80, 120, 5, 6, '#').put(96, 11, 'v').put(104, 9, 'j').put(112, 10, 'f').row(100, 10, '$$$$$').put(122, 11, 'C');
      b.put(140, 11, 'J').put(148, 8, 'j').put(160, 11, 'v').put(172, 10, 'f').put(184, 11, 'C').put(196, 11, 'f').put(206, 11, 'E');
      return b;
    } },
  { id: 'son1l3', camp: 'son1', tag: '3', name: 'LABYRINTH', theme: 'laby', card: 'zone', rules: SON1, goal: 'sign', water: 5, zones: [{ x0: 40, x1: 80, y0: 7, y1: 12, vy: -.06 }, { x0: 130, x1: 170, y0: 7, y1: 12, vy: -.06 }], items: {"10,5":"bubble"},
    build() {
      const b = LB(220);
      b.ground(0, 219, 12).fill(0, 12, 6, 6, '#').put(2, 5, '@').put(10, 5, 'M').row(4, 4, '$$$$$');
      b.put(24, 8, 'j').put(32, 11, 'v').put(44, 10, 'f').fill(52, 56, 9, 11, '#').put(64, 9, 'j').put(76, 11, 'C');
      b.fill(88, 118, 5, 6, '#').put(94, 11, 'v').put(104, 10, 'f').row(90, 10, '$$$$$$$$').put(120, 11, 'C');
      b.fill(130, 170, 5, 6, '#').put(140, 9, 'j').put(150, 10, 'f').put(162, 11, 'C').put(176, 9, 'j');
      b.put(200, 11, 'E');
      return b;
    } },
  { id: 'son1p1', camp: 'son1', tag: '1', name: 'STARLIGHT PARKING', theme: 'slp', card: 'zone', rules: SON1, goal: 'sign', items: {"30,11":"animal","74,11":"1up"},
    build() {
      const b = LB(260);
      b.ground(0, 40).put(3, 11, '@').row(6, 10, '$$$$$$$$').put(14, 8, '*').put(20, 6, '*').put(30, 11, 'M').put(38, 11, 'C');
      b.ground(46, 130).put(52, 9, 'S').put(64, 11, 'k').put(74, 11, 'M').fill(84, 85, 12, 12, '}').put(94, 11, 'J').put(104, 11, 'C');
      b.ground(136, 200).put(142, 11, 'k').put(152, 11, 'M').put(162, 11, 'C').row(166, 10, '$$').fill(172, 173, 11, 11, '^').put(184, 11, 'z').put(194, 11, 's').plat(196, 204, 5).row(196, 4, '$$$$$$$$');
      b.ground(210, 259).put(216, 11, 'k').put(236, 11, 'E');
      return b;
    } },
  { id: 'son1p2', camp: 'son1', tag: '2', name: 'STARLIGHT PARKING', theme: 'slp', card: 'zone', rules: SON1, goal: 'sign', items: {"78,11":"+","152,11":"zap"},
    build() {
      const b = LB(260);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 8, '*').put(24, 11, 'k').put(34, 11, 'C');
      b.ground(60, 128).put(66, 9, 'S').put(78, 11, 'M').fill(88, 89, 12, 12, '}').put(96, 11, 'J').put(106, 11, 'C').put(116, 11, 'k');
      b.ground(134, 199).put(140, 11, 'z').put(152, 11, 'M').put(164, 11, 'C').fill(174, 175, 11, 11, '^').put(186, 11, '*').put(192, 8, '*');
      b.ground(204, 259).put(210, 11, 'k').put(236, 11, 'E');
      return b;
    } },
  { id: 'son1p3', camp: 'son1', tag: '3', name: 'STARLIGHT PARKING', theme: 'slp', card: 'zone', rules: SON1, goal: 'sign', boss: { id: 'gatebar', at: 200 }, items: {"78,11":"1up"},
    build() {
      const b = LB(230);
      b.ground(0, 60).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'M').put(28, 11, 'k').put(38, 11, 'C').fill(48, 49, 11, 11, '^');
      b.ground(60, 128).put(68, 11, 'z').put(78, 11, 'M').fill(88, 89, 12, 12, '}').put(98, 11, 'C').put(108, 11, 'k');
      b.ground(134, 199).put(142, 11, 'M').put(154, 11, 'k').put(164, 11, 'C').fill(174, 175, 11, 11, '^');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
  { id: 'son1r1', camp: 'son1', tag: '1', name: 'SCRAP BRAIN', theme: 'scc', card: 'zone', rules: SON1, goal: 'sign', items: {"30,11":"animal","162,11":"+"},
    build() {
      const b = LB(260);
      b.ground(0, 56).put(3, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, 'm').fill(24, 25, 9, 11, '#').put(30, 11, 'M').put(40, 11, 'C');
      b.ground(60, 130).put(66, 12, 'l').put(76, 11, 'm').fill(86, 87, 12, 12, '}').put(96, 11, 'C').put(106, 12, 'l').fill(116, 117, 11, 11, '^');
      b.plat(126, 130, 10).plat(136, 140, 8).row(136, 7, '$$$$').ground(146, 219).put(152, 11, 'm').put(162, 11, 'M').put(172, 11, 'C').put(182, 12, 'l');
      b.ground(224, 259).put(236, 11, 'E');
      return b;
    } },
  { id: 'son1r2', camp: 'son1', tag: '2', name: 'SCRAP BRAIN', theme: 'scc', card: 'zone', rules: SON1, goal: 'sign', items: {"140,11":"animal","212,11":"1up"},
    build() {
      const b = LB(260);
      b.ground(0, 56).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(16, 11, 'm').put(26, 12, 'l').put(36, 11, 'C');
      b.ground(60, 128).fill(66, 67, 12, 12, '}').put(76, 11, 'm').put(86, 11, 'J').put(96, 11, 'C').put(106, 12, 'l').fill(116, 117, 11, 11, '^').put(124, 11, 'm');
      b.ground(134, 219).put(140, 11, 'M').put(152, 11, 'm').put(164, 11, 'C').fill(174, 175, 11, 11, '^').put(186, 12, 'l').put(196, 11, 'm');
      b.ground(224, 259).put(236, 11, 'E');
      b.put(212,11,'M');
      return b;
    } },
  { id: 'son1r3', camp: 'son1', tag: '3', name: 'SCRAP BRAIN', theme: 'scc', card: 'zone', rules: SON1, goal: 'sign', boss: { id: 'scrapper', at: 200 }, items: {"142,11":"bux10"},
    build() {
      const b = LB(230);
      b.ground(0, 60).put(3, 11, '@').row(8, 10, '$$$$$$$$').put(18, 11, 'm').put(28, 12, 'l').put(38, 11, 'C').fill(48, 49, 11, 11, '^');
      b.ground(60, 128).put(68, 11, 'm').put(78, 12, 'l').fill(88, 89, 12, 12, '}').put(98, 11, 'C').put(108, 11, 'm');
      b.ground(134, 199).put(142, 11, 'M').put(154, 12, 'l').put(164, 11, 'C').fill(174, 175, 11, 11, '^');
      b.ground(200, 229).put(214, 11, 'E');
      return b;
    } },
);
// staging: son2 expansion + walker (delete after use)
// ==================================================================
// HEDGECARL 2: the full 20-act campaign. Emerald Hell 1-2, Aquatic Ruin 1-2, Casino Night 1-2, Chemical
// Hell 1-2, Hill Top 1-2, Mystic Cave 1-2, Oil Ocean 1-2, Metropolis 1-3, Sky Chase, Wing Fortress, Death
// Egg. Seven HALF-PIPE trials grant seven emeralds; Super Carl is ring-fueled. The Death Egg runs Mecha
// Hu-Man and THEN the large Robuxnik walker in the same arena.
Object.assign(BOSSES, {
  // AQUATIC RUIN 1: DIVER DRILL. Breaches the flooded floor, then slides across. Soft when surfaced
  diverdrill() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'DIVER DRILL', hp: 8, max: 8, x: x0 + 13 * TS, y: floor, w: 30, h: 34, dir: 1, st: 'under', t: 0, flash: 0,
      hitbox() { return this.dying || this.st === 'under' ? none : { x: this.x + 4, y: this.y + 4, w: 22, h: 26 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('THE INSPECTION PASSED. HONESTLY.', this); if (this.hp <= 0) bossDown(this, async () => { quip('DRY DOCKED.'); openArena(); }); },
      fire(z) { if (!this.dying && this.st !== 'under' && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        if (this.st === 'under') { this.x = clamp(this.x + Math.sin(this.t * .04) * 2.6, x0 + 24, x0 + 16 * TS - this.w);
          if (this.t > 70) { this.st = 'surface'; this.t = 0; this.x = clamp(PL.x - 15, x0 + 24, x0 + 16 * TS - this.w); sfx('alert'); } return; }
        if (this.st === 'surface') { this.y -= 4; if (this.y <= floor - this.h) { this.y = floor - this.h; this.st = 'spread'; this.t = 0; this.dir = PL.x < this.x ? -1 : 1; } }
        else if (this.st === 'spread') { this.x = clamp(this.x + this.dir * 2.2, x0 + 24, x0 + 16 * TS - this.w);
          if (this.t % 44 === 20) SHOTS.push({ x: this.x + 15, y: this.y + 6, w: 8, h: 10, vx: 0, vy: -4, ay: .22, t: 150, bongable: 1, burn: 1, spr: XS.pellet, P: XP.bn }), sfx('tick');
          const tx = Math.floor((PL.x + 5) / TS);
          if (this.t > 90) { this.st = 'dive'; this.t = 0; } }
        else if (this.st === 'dive') { this.y += 5; if (this.y >= floor) { this.y = floor; this.st = 'under'; this.t = 0; post.shake = 2; SHAKE = 6; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { if (this.st === 'under') return;
        draw(XS.diverdrill[this.st === 'surface' ? 1 : 0], this.x - camX, this.y - 4 - camY, XP.bn, false, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // HILL TOP 1: THE DIPPER. Hops between two ridges and dumps magma as it lands
  dipper() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE DIPPER', hp: 9, max: 9, x: x0 + 15 * TS, y: floor - 30, w: 32, h: 30, dir: -1, st: 'walk', t: 0, flash: 0, vy: 0,
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 6, w: 24, h: 22 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('THE MOLTEN BATCH IS FINE.', this); if (this.hp <= 0) bossDown(this, async () => { quip('SCALDED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'walk') { this.dir = PL.x < this.x + 16 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.1, L, R);
          if (this.t > 60) { this.t = 0; this.st = 'hop'; this.vy = -7; this.vx = clamp((PL.x - this.x) / 40, -3, 3); } }
        else if (this.st === 'hop') { this.vy += .3; this.y += this.vy; this.x = clamp(this.x + this.vx, L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.st = 'walk'; this.t = 0; sfx('crash'); post.shake = 3; SHAKE = 8;
            for (const d of [-1, 0, 1]) SHOTS.push({ x: this.x + 16 + d * 12, y: this.y + 10, w: 12, h: 8, vx: d * 1.4, vy: -3 - Math.random() * 1.4, ay: .2, t: 180, fire: 1, solid: 0, spr: XS.fireball, P: XP.bong }); } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { const f = this.st === 'hop' ? 1 : 0; draw(XS.dipper[f], this.x - 1 - camX, this.y - 4 - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0);
        for (let i = 0; i < 3; i++) rectF(this.x + 12 + Math.sin(frame * .3 + i * 2) * 6 - camX, this.y - 2 - camY, 4, 4, hex('#ff9224')); },
    };
    return B;
  },
  // MYSTIC CAVE 1: THE MINE CAR. Crosses on its rails dropping stalactite bombs; the cab roof is soft
  minecar() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE MINE CAR', hp: 8, max: 8, x: x0 + 14 * TS, y: floor - 22, w: 34, h: 22, dir: 1, t: 0, flash: 0, st: 'roll',
      hitbox() { return this.dying ? none : { x: this.x + 3, y: this.y, w: 28, h: 20 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('NOBODY CHECKED THE LIGHTS.', this); if (this.hp <= 0) bossDown(this, async () => { quip('DERAILED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++;
        if (this.st === 'roll') { this.x = clamp(this.x + this.dir * 2.6, x0 + 16, x0 + 18 * TS - this.w);
          if (this.x <= x0 + 16 || this.x >= x0 + 18 * TS - this.w) { this.dir = -this.dir; sfx('land'); }
          if (this.t % 60 === 30) { SHOTS.push({ x: this.x + 17, y: this.y - 14, w: 10, h: 12, vx: 0, vy: 2.2, ay: .1, t: 200, bongable: 1, spr: XS.bark, P: XP.bn }); sfx('crash'); } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.minecar[(this.t >> 3) & 1], this.x - 2 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0);
        rectF(this.x + 8 - camX, this.y - 16 - camY, 18, 3, hex('#6d3600')); },
    };
    return B;
  },
  // OIL OCEAN 1: THE OILER. It skims the burning slick and throws burning barrels wide and wobbly
  oiler() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE OILER', hp: 9, max: 9, x: x0 + 14 * TS, y: floor - 24, w: 28, h: 24, dir: 1, t: 0, flash: 0, st: 'skim',
      hitbox() { return this.dying ? none : { x: this.x + 3, y: this.y + 4, w: 22, h: 18 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('SPILL REPORT FILED.', this); if (this.hp <= 0) bossDown(this, async () => { quip('WELL CAPPED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        this.dir = PL.x < this.x + 14 ? -1 : 1;
        this.x = clamp(this.x + this.dir * (this.hp > 4 ? 1.6 : 2.4), L, R);
        if (this.t % 90 === 30) { for (const a of [-.4, .2]) { const base = Math.atan2(PL.y - this.y, PL.x - this.x); SHOTS.push({ x: this.x + 14, y: this.y, w: 12, h: 12, vx: Math.cos(base + a) * 1.8, vy: Math.sin(base + a) * 1.8 - 2.4, ay: .12, t: 200, fire: 1, solid: 0, bongable: 1, spr: XS.barrel, P: XP.bn }); } sfx('crash'); }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.oiler[(this.t >> 3) & 1], this.x - 1 - camX, this.y - 2 - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  // WING FORTRESS: THE WINGFAN. Circles the deck blowing you off it. Only soft when it dips down to vent
  wingfan() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE WINGFAN', hp: 8, max: 8, x: x0 + 14 * TS, y: 3 * TS, w: 34, h: 26, t: 0, flash: 0, a: 0, blowing: 0,
      hitbox() { return this.dying || this.blowing ? none : { x: this.x + 16 + Math.cos(this.a) * 64 - 15, y: this.y + 30 + Math.sin(this.a) * 44 - 12, w: 30, h: 24 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('DEPARTURES ARE FINAL.', this); if (this.hp <= 0) bossDown(this, async () => { quip('GROUNDED.'); openArena(); }); },
      fire(z) { if (!this.dying && !this.blowing && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        this.a += this.hp > 4 ? .03 : .045;
        const cx = this.x + 16 + Math.cos(this.a) * 64, cy = this.y + 30 + Math.sin(this.a) * 44;
        if (!PL.dead && this.blowing && Math.abs(PL.x - cx) < 90 && PL.on) { PL.vx += Math.sign(PL.x - (this.x + 16)) * .12; }
        if (this.t % 150 === 40) { this.blowing = 90; sfx('alert'); }
        if (this.blowing > 0) this.blowing--;
        if (!PL.dead && overlap(PL, { x: cx - 15, y: cy - 12, w: 30, h: 24 })) ouch(1, 'boss', cx);
      },
      draw() {
        const cx = this.x + 16 + Math.cos(this.a) * 64 - camX, cy = this.y + 30 + Math.sin(this.a) * 44 - camY;
        rectF(this.x + 16 - camX, this.y - camY, 6, 26, hex('#49496d')); // the mast
        const f = this.blowing ? 1 : 0;
        draw(XS.wingfan[f], cx - 17, cy - 12, XP.bn, Math.cos(this.a) < 0, this.flash & 2 ? WHITE : 0);
        if (this.blowing) for (let i = 0; i < 3; i++) rectF(cx + (this.x + 16 - camX - cx) * 0 + 18 + i * 10, cy - 4 + Math.sin(frame * .2 + i) * 4, 8, 2, hex('#b6b6db'));
      },
    };
    return B;
  },
  // DEATH EGG 2 (after Mecha): THE WALKER. A large Robuxnik walker: stomps, fires from the knee joint,
  // kneels to charge. Hitting the knee while it kneels is the honest plan. Stomps shake the whole platform
  walker() {
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE WALKER', hp: 14, max: 14, x: x0 + 13 * TS, y: floor - 56, w: 30, h: 56, dir: -1, st: 'walk', t: 0, flash: 0, vy: 0, knee: 0,
      hitbox() { return this.dying ? none : this.knee ? { x: this.x + 8, y: this.y + 30, w: 14, h: 22 } : { x: this.x + 4, y: this.y + 2, w: 22, h: 50 }; },
      hit(b) { if (!this.knee) return clink(b); this.hp--; bossHitFlash(this); if (this.hp === 7) quip('THE EGG WALKS.', this); if (this.hp <= 0) bossDown(this, async () => { quip('EVERY LEG. AUDITED.'); openArena(); }); },
      fire(z) { if (!this.dying && this.knee && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'walk') { this.dir = PL.x < this.x + 15 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.2, L, R);
          if (this.t > 80) { this.t = 0; this.st = Math.random() < .6 ? 'kneel' : 'stomp'; sfx('switch'); } }
        else if (this.st === 'kneel') { this.knee = 1; if (this.t === 30) { for (const vy2 of [-.8, 0, .8]) SHOTS.push({ x: this.x + 15, y: this.y + 40, w: 10, h: 8, vx: this.dir * 2.2, vy: vy2, t: 180, bongable: 1, solid: 0, spr: XS.pellet, P: XP.bn }); sfx('tick'); }
          if (this.t > 80) { this.knee = 0; this.st = 'walk'; this.t = 0; } }
        else if (this.st === 'stomp') { if (this.t === 1) { this.vy = -7; this.tx = PL.x - 15; } this.vy += .34; this.y += this.vy; this.x = clamp(this.x + clamp(this.tx - this.x, -2.2, 2.2), L, R);
          if (this.y >= floor - this.h) { this.y = floor - this.h; this.vy = 0; this.st = 'walk'; this.t = 0; sfx('crash'); post.shake = 4; SHAKE = 12;
            if (Math.abs(PL.x - this.x) < 60 && PL.on && !PL.dead) ouch(1, 'boss', this.x + 15); } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.walker[(this.t >> 3) & 1], this.x - 5 - camX, this.y - camY, XP.bb, this.dir < 0, this.flash & 2 ? WHITE : 0);
        if (this.knee) text('KNEE', this.x + 8 - camX, this.y + 36 - camY, hex('#ffdb24')); },
    };
    return B;
  },
});

// ---------------- son2 art ----------------
XS.diverdrill = [0, 1].map(f => outline(spr(30, 36, g => {
  g.r(2, 8, 26, 22, 8); g.r(2, 8, 26, 2, 9); g.e(9, 14, 3, 2, 15); g.p(11, 13, 15);
  g.r(8, 4, 12, 6, 10); // the snorkel mast
  for (let i = 0; i < 4; i++) g.r(8 + i * 3, 30 - i * 2 - (f ? 4 : 0), 14 - i * 4, 4, 10); // the drill nose
}), 15));
XS.dipper = [0, 1].map(f => outline(spr(36, 34, g => {
  g.r(4, 8, 28, 20, 8); g.r(4, 8, 28, 2, 9); g.e(12, 14, 4, 3, 15); g.p(14, 13, 12);
  g.r(14, 2, 8, 8, 10); // the ladle arm
  g.r(16, 0, 5, 5, f ? 9 : 11); // the magma bucket
  g.r(6, 28, 8, 4, 11); g.r(22, 28, 8, 4, 11);
}), 15));
XS.minecar = [0, 1].map(f => outline(spr(38, 26, g => {
  g.r(2, 6, 34, 14, 8); g.r(2, 6, 34, 2, 9);
  g.r(8, 0, 22, 8, 10); g.r(12, 2, 4, 3, 3); g.p(14, 3, 12); // the cab
  g.e(9, 22 + f, 4, 4, 11); g.e(28, 22 + f, 4, 4, 11); // wheels
  g.r(16, 20, 6, 3, 9);
}), 15));
XS.oiler = [0, 1].map(f => outline(spr(28, 24, g => {
  g.r(3, 6, 22, 12, 8); g.r(3, 6, 22, 2, 9); g.e(9, 10, 3, 2, 15); g.p(11, 9, 15);
  g.r(8, 0, 12, 6, 10); g.p(12, 2, 3); g.p(16, 2, 3); // the snorkel-ish stack
  g.e(6, 19, 3, 3, 11); g.e(20, 19, 3, 3, 11);
  if (f) g.r(24, 6, 4, 8, 4); // the barrel arm
}), 15));
XS.wingfan = [0, 1].map(f => outline(spr(34, 26, g => {
  g.e(17, 13, 12, 9, 8); g.e(17, 15, 9, 6, 9);
  g.e(13, 12, 3, 3, 15); g.e(21, 12, 3, 3, 15);
  g.r(14, 20, 6, 4, 11); g.r(23, 20, 6, 4, 11);
  if (f) { g.line(2, 8, 8, 10, 13); g.line(32, 8, 26, 10, 13); } else { g.line(2, 14, 8, 12, 13); g.line(32, 14, 26, 12, 13); }
  g.e(17, 13, 8, 2, f ? 14 : 12); // the spinning fan
}), 15));
XS.walker = [0, 1].map(f => outline(spr(40, 60, g => {
  g.e(20, 12, 12, 9, 8); g.e(23, 10, 3, 4, 3); g.p(24, 9, 15); g.r(16, 16, 9, 2, 15);
  g.r(6, 18, 28, 30, 10); g.r(6, 18, 28, 2, 11); g.r(9, 22, 22, 6, 8);
  g.r(10, 20, 20, 4, 15); // the cockpit slit
  g.r(8, 48, 10 - f, 12, 11); g.r(24 - f, 48, 10, 12, 11);
  g.r(6 + (f ? 2 : 8), 58, 12, 2, 15); g.r(22 - (f ? 2 : 8), 58, 12, 2, 15);
  glyphOn(g, 16, 30, '$', 2);
}), 15));
XS.barrel = outline(spr(12, 12, g => { g.r(1, 1, 10, 10, 8); g.r(1, 1, 10, 1, 9); g.r(1, 10, 10, 1, 9); g.r(1, 5, 10, 2, 9); g.p(4, 4, 4); }), 15);

// ---------------- son2 themes/backdrops/tracks ----------------
BACKS.aquar = T => { // the ruin: arches over water, tiles that fell in the flood
  const sea = 150 - camY * .05; rectF(0, sea, W, H, hex('#24496d'));
  const off = camX * .25; for (let i = Math.floor(off / 90) - 1; i < Math.floor(off / 90) + 5; i++) { const x = i * 90 - off;
    rectF(x + 16, 50, 8, sea, hex('#1c4a6d')); // pillars
    // the arch
    for (let a = 0; a < 3.14; a += .2) rectF(x + 24 + Math.cos(a) * 26 - 2, 50 + Math.sin(a) * 26 * .6, 4, 4, hex('#1c4a6d'));
    rectF(x + 40, 40, 30, 8, hex('#1c4a6d')); }
  for (let i = 0; i < 6; i++) rectF(((i * 71 - camX * .5) % 340 + 340) % 340 - 20, 40 + (i * 31) % 90, 14, 6, hex('#245a8f'));
};
BACKS.hilltop = T => { // hilltop: red mesas and pools of lava that reflect nothing
  const off = camX * .22; for (let i = Math.floor(off / 96) - 1; i < Math.floor(off / 96) + 5; i++) { const x = i * 96 - off, h = 60 + hash(i) * 50;
    rectF(x + 10, H - h, 44, h, hex('#b64900')); rectF(x + 16, H - h - 8, 32, 10, hex('#db6d24')); }
  for (let i = 0; i < 5; i++) { const x = ((i * 87 - camX * .4) % 340 + 340) % 340 - 20; rectF(x, H - 34, 40, 4, hex('#ff6d24')); for (let y = H - 26; y < H; y += 8) rectF(x + 6, y, 28, 2, hex('#922400')); }
};
BACKS.mcave = T => { // mystic: stalactites that watch, glow worms that also watch
  const off = camX * .25; for (let i = Math.floor(off / 60) - 1; i < Math.floor(off / 60) + 7; i++) { const x = i * 60 - off;
    for (let k = 0; k < 3; k++) { const h = 18 + hash(i * 5 + k) * 40; triF(x + 8 + k * 18, 0, x + 12 + k * 18, h, x + 16 + k * 18, 0, hex('#1c1036')); } }
  for (let i = 0; i < 14; i++) { const x = ((i * 63 - camX * .4) % 340 + 340) % 340 - 16, y = 60 + (i * 29) % 120; circF(x, y, 1.6, hex(i & 1 ? '#49ff92' : '#6dffff')); }
};
BACKS.oilocean = T => { // oil ocean: the rig, the black sea, the burn-off flame
  const sea = 140 - camY * .05; rectF(0, sea, W, H, hex('#121008'));
  for (let i = 0; i < 10; i++) rectF(((i * 67 - camX * .35) % 340 + 340) % 340 - 20, sea + 8 + (i * 13) % 60, 30, 1, hex('#493600'));
  const off = camX * .12; for (let i = Math.floor(off / 200) - 1; i < Math.floor(off / 200) + 3; i++) { const x = i * 200 - off + 60;
    rectF(x, 40, 8, sea, hex('#241c10')); rectF(x - 12, 40, 52, 6, hex('#241c10')); rectF(x - 4, 28, 18, 12, hex('#362a18'));
    for (let k = 0; k < 3; k++) rectF(x - 8 + k * 8, 36, 4, 4, hex('#ff9224')); }
  for (let i = 0; i < 8; i++) { const x = ((i * 73 - camX * .5) % 340 + 340) % 340 - 16, y = 60 + (i * 41) % 100; rectF(x, y, 2, 8, hex('#6d3600')); circF(x + 1, y, 2.4 + Math.sin(frame * .2 + i) * .7, hex('#ff9224')); }
};
Object.assign(XTHEMES, {
  aquar: { P: tpal('#1c4a6d', '#3a6d92', '#6d92b6', '#b6dbdb', '#1c4a6d', '#3a6d92', '#ffff92'), sky: ['#0a3a6d', '#3a7ab6'], kind: 'aquar', tile: 'stone', grass: false, far: '#0a3a6d', mid: '#123a5f', music: 'cwar' },
  hillt: { P: tpal('#6d2400', '#b64900', '#db6d24', '#ffdb92', '#6d2400', '#b64900', '#ff9224'), sky: ['#922449', '#ff9249'], kind: 'hilltop', grass: true, far: '#b64900', mid: '#6d2400', music: 'cht' },
  mvv: { P: tpal('#0a0418', '#1c1036', '#361f5f', '#926db6', '#120a26', '#24124f', '#49ff92'), sky: ['#000008', '#0a0418'], kind: 'mcave', tile: 'stone', grass: false, far: '#000008', mid: '#0a0418', music: 'cmv' },
  ooz: { P: tpal('#121008', '#241c10', '#493600', '#92824a', '#121008', '#241c10', '#ff9224'), sky: ['#0a0804', '#241c10'], kind: 'oilocean', tile: 'checker', grass: false, far: '#0a0804', mid: '#121008', music: 'coo' },
});
Object.assign(TRACKS, {
  cwar: { bpm: 120, ch: [
    { ins: 'epiano', n: 'A4 . C5 . E5 . C5 . A4 . . . G4 . A4 . C5 . E5 . G5 . E5 . C5 . A4 . . . B4 . C5 . D5 - - .' },
    { ins: 'bass', n: 'A2 . E2 . A2 . E2 . F2 . C3 . F2 . C3 . G2 . D3 . G2 . D3 . A2 . E2 . A2 . . .' },
    { drum: 1, vol: .3, n: 'k . . . h . . . k . . . h . . .' }] },
  cht: { bpm: 144, ch: [
    { ins: 'guitar', n: 'E4 . G4 . A4 . G4 . E4 . . . D4 . E4 . G4 . A4 . C5 . A4 . G4 . E4 . . .' },
    { ins: 'slap', n: 'E2 E2 . A2 . A2 E2 . C2 C2 . G2 . G2 C2 .' },
    { drum: 1, n: 'k . h k s . h . k . h k s . h h' }] },
  cmv: { bpm: 138, ch: [
    { ins: 'pluck', n: 'D4 F4 A4 F4 D4 F4 A4 F4 C4 E4 G4 E4 C4 E4 G4 E4 B3 D4 F#4 D4 B3 D4 F#4 D4 A3 C4 E4 C4 A3 C4 E4 C4' },
    { ins: 'bass', n: 'D2 . A2 . D2 . A2 . C2 . G2 . C2 . G2 . B1 . F#2 . B1 . F#2 . A1 . E2 . A1 . E2 .' },
    { drum: 1, vol: .4, n: 'k . h . s . h . k . h . s . h .' }] },
  coo: { bpm: 128, ch: [
    { ins: 'sax', n: 'C4 . . . D#4 . . . C4 . . . G3 . . . C4 . . . D#4 . . . F4 . . . G4 . F4 . D#4 .' },
    { ins: 'bass', n: 'C2 . . C2 . . D#2 . . A#1 . . A#1 C2 C2 . .' },
    { drum: 1, vol: .35, n: 'k . . . s . . . k . . . s . h .' }] },
  cwsk: { bpm: 160, ch: [
    { ins: 'pluck', n: 'G5 . E5 . C5 . E5 . G5 . A5 . G5 . E5 . C5 . D5 . E5 . F5 . G5 - - -' },
    { ins: 'bass', n: 'C2 . G2 . C2 . G2 . A1 . E2 . A1 . E2 . F1 . C2 . G1 . D2 . G2 . .' },
    { drum: 1, vol: .45, n: 'k . h . s . h . k . h . s . h .' }] },
  cwf: { bpm: 150, ch: [
    { ins: 'organ', n: 'A4 . A4 . A4 . G#4 . A4 . C5 . B4 . A4 . . . A4 . A4 . A4 . C5 . D5 . E5 . D5 . C5 .' },
    { ins: 'bass', n: 'A2 A2 A2 A2 . . . . A2 A2 A2 A2 . . . . F2 F2 F2 F2 . . . . G2 G2 G2 G2 . . . .' },
    { drum: 1, vol: .5, n: 'k . h . s h . . k . h . s h . .' }] },
});

// ---------------- son2 levels: the 12 new acts, in route order (the cart's order() drives play) ----------------
LEVELS.push(
  { id: 'son2a2', camp: 'son2', tag: '2', name: 'EMERALD HELL', theme: 'ehz', card: 'zone', rules: SON2, goal: 'sign', items: {"16,11":"bux10","96,5":"1up","162,9":"bux10"},
    build() {
      const b=LB(260); // ridge shortcut above a spin-dash tunnel
      b.ground(0,259).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(16,11,'M').put(24,11,'z');
      b.plat(28,40,10).plat(44,60,8).plat(64,104,6).row(68,5,'$$$$$$$$$$$$').put(96,5,'M');
      b.fill(50,104,8,8,'#').fill(62,62,9,11,'Z').row(70,10,'$$$$$$$$$$$$').put(116,11,'C').put(128,11,'Q');
      b.ground(148,169,10).put(162,9,'M').put(178,11,'C').put(192,11,'J').row(198,10,'$$$$$$$$$$');
      b.put(220,11,'c').put(232,11,'C').put(246,11,'E');
      return b;
    } },
  { id: 'son2aq1', camp: 'son2', tag: '1', name: 'AQUATIC RUIN', theme: 'aquar', card: 'zone', rules: SON2, goal: 'sign', water: 9, items: {"16,7":"bux10","82,11":"bubble","204,6":"1up"},
    build() {
      const b=LB(240); // dry bridges above optional flooded ruins
      b.ground(0,239).ground(0,28,8).put(3,7,'@').row(6,6,'$$$$$$$$$$').put(16,7,'M');
      b.plat(32,54,7).plat(58,84,5).row(62,4,'$$$$$$$$$$$$').put(70,4,'x').plat(88,114,7).put(104,6,'C');
      b.plat(118,144,7).ground(148,174,8).put(160,7,'c').plat(178,220,7).put(204,6,'M').ground(224,239,8).put(230,7,'E');
      b.put(38,11,'v').put(54,10,'f').put(82,11,'M').row(86,10,'$$$$$$$$$$$$$$$$').put(116,11,'v').put(140,10,'j');
      b.fill(164,167,10,11,'#').put(182,11,'v').put(190,11,'J').row(194,10,'$$$$$$$$$$$$');
      return b;
    } },
  { id: 'son2aq2', camp: 'son2', tag: '2', name: 'AQUATIC RUIN', theme: 'aquar', card: 'zone', rules: SON2, goal: 'sign', water: 9, boss: { id: 'diverdrill', at: 200 }, items: {"18,7":"bux10","98,11":"bubble","188,11":"bubble"},
    build() {
      const b=LB(230); // broken arches and a flooded descent to the drill
      b.ground(0,229).ground(0,30,8).put(3,7,'@').row(6,6,'$$$$$$$$$$').put(18,7,'M');
      b.plat(34,50,8).plat(54,70,6).plat(74,108,6).fill(52,108,2,3,'#').row(80,5,'$$$$$$$$$$$$').put(104,5,'C');
      b.fill(42,45,10,11,'#').put(62,11,'v').put(80,10,'f').put(98,11,'M').row(110,10,'$$$$$$$$$$').put(126,11,'v');
      b.plat(114,136,8).plat(140,164,9).put(148,8,'c').put(166,11,'v').put(178,11,'C').put(188,11,'M').row(190,10,'$$$$$$$$');
      b.ground(200,229).put(222,11,'v').put(224,11,'E');
      return b;
    } },
  { id: 'son2b2', camp: 'son2', tag: '2', name: 'CASINO NIGHT', theme: 'casino', card: 'zone', rules: SON2, goal: 'sign', items: {"16,11":"bux10","112,3":"star","202,11":"bux10"},
    build() {
      const b=LB(240); // a pinball staircase with a floor below missed bounces
      b.ground(0,239).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(16,11,'M');
      b.plat(30,44,10).put(34,8,'*').plat(48,62,8).put(52,6,'*').plat(66,82,6).put(72,4,'*');
      b.plat(86,134,4).row(88,3,'$$$$$$$$$$$$$$$$').put(112,3,'M').put(132,11,'C');
      b.plat(140,160,7).put(148,5,'*').plat(164,182,9).put(172,7,'*').put(186,11,'J');
      b.put(196,8,'*').put(202,11,'M').row(206,10,'$$$$$$$$$$').put(218,11,'C').put(228,11,'E');
      return b;
    } },
  { id: 'son2d2', camp: 'son2', tag: '2', name: 'CHEMICAL HELL', theme: 'chem', card: 'zone', rules: SON2, goal: 'sign', water: 10, items: {"16,7":"bux10","94,11":"bubble","170,9":"bux10"},
    build() {
      const b=LB(250); // factory catwalks above a flooded processing trench
      b.ground(0,249).ground(0,34,8).put(3,7,'@').row(6,6,'$$$$$$$$$$$$').put(16,7,'M');
      b.plat(38,66,7).put(50,6,'z').plat(70,88,9).put(82,8,'C').fill(90,146,2,3,'#');
      b.plat(94,110,8).plat(114,130,6).row(116,5,'$$$$$$$$$$$$').plat(134,152,8).put(148,7,'C');
      b.put(54,11,'v').put(94,11,'M').row(100,10,'$$$$$$$$$$').fill(112,126,12,12,'}').put(138,11,'v');
      b.ground(158,184,10).put(170,9,'M').plat(188,216,8).row(192,7,'$$$$$$$$$$$$').ground(222,249,10).put(228,9,'C').put(240,9,'E');
      return b;
    } },
  { id: 'son2ht1', camp: 'son2', tag: '1', name: 'HILL TOP', theme: 'hillt', card: 'zone', rules: SON2, goal: 'sign', items: {"16,11":"bux10","98,7":"bux10","212,5":"1up"},
    build() {
      const b=LB(250); // two hill crests and bridges over lava beds
      b.ground(0,44).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(16,11,'M').plat(30,44,10);
      b.fill(45,68,13,13,'^').plat(48,66,10).put(54,9,'e').ground(70,110,8).put(82,7,'C').put(98,7,'M');
      b.plat(114,130,10).fill(112,160,13,13,'^').plat(134,158,8).put(148,7,'e').row(136,7,'$$$$$$$$$$$$');
      b.ground(164,190,10).put(176,9,'C').put(184,10,'s').plat(190,196,8).ground(194,222,6).put(212,5,'M').row(196,5,'$$$$$$$$$$');
      b.ground(224,249,8).put(228,7,'C').put(240,7,'E');
      return b;
    } },
  { id: 'son2ht2', camp: 'son2', tag: '2', name: 'HILL TOP', theme: 'hillt', card: 'zone', rules: SON2, goal: 'sign', boss: { id: 'dipper', at: 190 }, items: {"14,11":"bux10","114,7":"zap","178,11":"bux10"},
    build() {
      const b=LB(220); // a low lava cave opens into a summit climb
      b.ground(0,42).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(14,11,'M').fill(24,78,3,5,'#');
      b.fill(43,80,13,13,'^').plat(46,60,11).plat(64,78,10).put(68,9,'e').ground(82,104,10).put(88,9,'C');
      b.ground(108,128,8).put(114,7,'M').row(118,7,'$$$$$$$$').plat(132,152,6).put(144,5,'e');
      b.ground(156,189).put(164,11,'C').put(178,11,'M').row(180,10,'$$$$$$$$');
      b.ground(190,219).put(208,11,'E');
      return b;
    } },
  { id: 'son2mv1', camp: 'son2', tag: '1', name: 'MYSTIC CAVE', theme: 'mvv', card: 'zone', rules: SON2, goal: 'sign', items: {"16,11":"bux10","102,9":"1up","208,11":"bux10"},
    build() {
      const b=LB(250); // low tunnels and a central rope chamber
      b.ground(0,249).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(16,11,'M').fill(20,66,6,8,'#').put(44,11,'h');
      b.fill(72,130,1,2,'#').rope(84,3,5).plat(76,92,8).plat(98,118,10).put(102,9,'M').put(112,5,'h');
      b.put(134,11,'C').fill(142,182,6,8,'#').fill(160,160,9,11,'Z').row(146,10,'$$$$$$$$$$$$').put(174,11,'h');
      b.plat(122,134,8).plat(136,146,6).plat(150,182,4).put(168,3,'J').put(192,11,'C').put(208,11,'M').put(224,9,'h').put(240,11,'E');
      return b;
    } },
  { id: 'son2mv2', camp: 'son2', tag: '2', name: 'MYSTIC CAVE', theme: 'mvv', card: 'zone', rules: SON2, goal: 'sign', boss: { id: 'minecar', at: 190 }, items: {"14,11":"bux10","82,7":"zap","176,11":"bux10"},
    build() {
      const b=LB(220); // hanging ledges over a spike trench, then a narrow gallery
      b.ground(0,34).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(14,11,'M').fill(0,34,1,3,'#');
      b.fill(35,98,13,13,'^').plat(38,54,10).plat(58,72,8).plat(76,96,8).put(82,7,'M').put(92,5,'h');
      b.ground(100,189).put(110,11,'C').fill(118,158,6,8,'#').row(122,10,'$$$$$$$$$$$$').put(148,11,'h');
      b.plat(120,136,4).plat(140,158,4).put(162,11,'C').put(176,11,'M').row(180,10,'$$$$$$$$');
      b.ground(190,219).put(208,11,'E');
      return b;
    } },
  { id: 'son2oo1', camp: 'son2', tag: '1', name: 'OIL OCEAN', theme: 'ooz', card: 'zone', rules: SON2, goal: 'sign', water: 10, items: {"14,7":"bux10","88,11":"bubble","156,5":"1up"},
    build() {
      const b=LB(250); // cargo decks above oil with optional submerged pipes
      b.ground(0,249).ground(0,30,8).put(3,7,'@').row(6,6,'$$$$$$$$$$').put(14,7,'M');
      b.plat(34,58,8).put(46,7,'z').plat(62,80,6).put(70,5,'C').plat(84,104,8).fill(90,114,2,3,'#');
      b.plat(108,132,10).put(118,10,'s').plat(130,140,8).plat(136,170,6).put(156,5,'M').row(140,5,'$$$$$$$$$$$$');
      b.plat(174,204,8).put(184,7,'C').put(196,7,'J').plat(202,210,10).plat(204,214,9).ground(208,249,8).put(218,7,'x').put(240,7,'E');
      b.put(44,11,'v').put(62,10,'j').put(88,11,'M').fill(96,126,12,12,'}').put(142,11,'v').put(168,10,'f').row(174,10,'$$$$$$$$$$$$');
      return b;
    } },
  { id: 'son2oo2', camp: 'son2', tag: '2', name: 'OIL OCEAN', theme: 'ooz', card: 'zone', rules: SON2, goal: 'sign', water: 10, boss: { id: 'oiler', at: 200 }, items: {"16,7":"bux10","112,9":"bux10","188,11":"bubble"},
    build() {
      const b=LB(230); // steam-launch deck and pipe ceiling lead to the refinery boss
      b.ground(0,229).ground(0,38,8).put(3,7,'@').row(6,6,'$$$$$$$$$$').put(16,7,'M').put(30,8,'s');
      b.plat(42,72,4).row(46,3,'$$$$$$$$$$$$').put(60,3,'x').plat(76,100,6).put(90,5,'C');
      b.ground(104,138,10).put(112,9,'M').fill(118,168,2,4,'#').put(128,10,'s').plat(140,162,8);
      b.put(58,11,'v').fill(72,96,12,12,'}').put(108,11,'v').row(146,10,'$$$$$$$$$$$$').put(166,11,'C').put(188,11,'M');
      b.ground(200,229).put(224,11,'v').put(226,11,'E');
      return b;
    } },
  { id: 'son2e2', camp: 'son2', tag: '2', name: 'METROPOLIS', theme: 'metro', card: 'zone', rules: SON2, goal: 'sign', items: {"16,11":"bux10","100,3":"1up","218,9":"bux10"},
    build() {
      const b=LB(260); // zigzag tower crossing above a slower floor route
      b.ground(0,259).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(16,11,'M');
      b.plat(30,46,10).plat(50,66,8).plat(70,86,6).plat(90,132,4).put(100,3,'M').row(106,3,'$$$$$$$$$$$$');
      b.fill(48,128,8,8,'#').fill(62,62,9,11,'Z').put(82,11,'c').row(90,10,'$$$$$$$$$$$$').put(140,11,'C');
      b.plat(138,158,6).plat(162,182,8).put(174,7,'x').ground(188,232,10).put(200,9,'C').put(218,9,'M');
      b.put(234,11,'c').put(246,11,'E');
      return b;
    } },
  { id: 'son2e3', camp: 'son2', tag: '3', name: 'METROPOLIS', theme: 'metro', card: 'zone', rules: SON2, goal: 'sign', items: {"16,11":"bux10","96,7":"bux10","224,11":"1up"},
    build() {
      const b=LB(260); // alternating conveyor galleries and a tall lift room
      b.ground(0,259).put(3,11,'@').row(6,10,'$$$$$$$$$$').put(16,11,'M').fill(24,64,6,8,'#').fill(30,60,12,12,'}');
      b.plat(70,88,10).plat(92,108,8).plat(106,116,6).put(96,7,'M').put(116,9,'T').plat(112,142,5).row(114,4,'$$$$$$$$$$$$').put(136,4,'J');
      b.put(150,11,'C').fill(158,210,5,7,'#').fill(166,170,12,12,'{').fill(182,186,12,12,'{').put(176,11,'c').row(184,10,'$$$$$$$$$$$$');
      b.plat(146,156,5).plat(158,176,3).plat(180,210,3).put(202,2,'x').put(216,11,'C').put(224,11,'M').put(242,11,'c').put(248,11,'E');
      return b;
    } },
  { id: 'son2sk1', camp: 'son2', tag: '1', name: 'SKY CHASE', theme: 'sky', card: 'zone', rules: SON2, goal: 'sign', zones: [{ x0: 20, x1: 200, y0: 2, y1: 13, vx: .018 }], signs: [[6, 12, 'B = SKY. WIND AT YOUR BACK.']], items: { '14,11': 'bux10', '104,8': 'bux10', '192,7': '1up', '184,11': 'bux10' },
    build() { // the sky ride: platforms in the wind, the troposphere under your feet, nothing forgiving
      const b = LB(220);
      b.ground(0, 20).put(2, 11, '@').row(5, 10, '$$$$$').put(14,11,'M').plat(22,30,11).put(34,4,'x');
      b.plat(26, 32, 10).plat(38, 44, 8).plat(50, 56, 8).plat(62, 68, 6).plat(74, 80, 9).put(72, 6, 'x');
      b.plat(88, 96, 7).row(90, 6, '$$$').plat(104, 110, 9).put(104, 8, 'M').plat(118, 124, 8).put(128, 2, 'x').put(132, 7, 'C');
      b.plat(132, 138, 8).plat(146, 152, 9).put(156, 5, 'x').plat(160, 166, 7).put(178, 8, 'C').plat(174, 180, 9);
      b.plat(188, 194, 8).put(192, 7, 'M').plat(202, 208, 8).row(203, 7, '$$$$').put(206, 7, 'E');
      b.plat(21,46,12).plat(48,84,11).plat(86,124,12).plat(126,160,11).plat(162,194,12).plat(196,219,11);
      b.row(54,10,'$$$$$$').put(74,10,'C').row(138,10,'$$$$$$').put(178,11,'C').put(184,11,'M');
      return b;
    } },
  { id: 'son2wf1', camp: 'son2', tag: '2', name: 'WING FORTRESS', theme: 'wilee', card: 'zone', rules: SON2, goal: 'sign', boss: { id: 'wingfan', at: 190 }, items: {"14,7":"bux10","106,5":"zap","176,11":"bux10"},
    build() {
      const b=LB(220); // exposed airship decks, an engine tunnel, then the fan
      b.ground(0,28,8).put(3,7,'@').row(6,6,'$$$$$$$$$$').put(14,7,'M');
      b.plat(32,48,8).put(42,5,'l').plat(52,70,6).plat(74,92,8).put(82,7,'C').plat(96,120,6).put(106,5,'M');
      b.ground(124,189).fill(130,158,6,8,'#').fill(136,154,12,12,'}').put(146,11,'z').put(166,11,'C').put(176,11,'M');
      b.ground(190,219).row(182,10,'$$$$$$$$').put(208,11,'E');
      return b;
    } },
);
// ================================================================
// ================= HEDGECARL CD: OUT OF OFFICE =================
// Seven zones x three acts. Acts 1 and 2 exist in four states: the present (the default), the past
// (sustain speed past an N time sign), the good future (the two generators down) and the bad future
// (they still hum). Act 3 is the achieved future, and every act 3 ends in a zone machine. Seven
// stage-end rings play the UFO CATCH for seven TIME STONES; with all seven, futures come up good
// without the generators (the stone route). No Super in this source: Carl stays Carl. Documented
// omission: era palette moods are wave-8 art work; the states differ in gameplay here.
const SCDC = { speed: 1, ball: 1, rings: 1, spindash: 1, soncd: 1, nolite: 1 };
// ---------------- the time sign (N) and the generator (V): the whole travel loop ----------------
BONUS_ENTS.N = (wx, wy, x, y, def) => ({ kind: 'timesign', x: wx + 1, y: wy - 22, w: 14, h: 38, tx: x, ty: y, cd: 0,
  upd(e) {
    if (e.cd > 0) e.cd--;
    if (PL.dead) return 1;
    const fast = Math.abs(PL.vx) > 3.2;
    e.blink = fast ? 0 : Math.abs(PL.vx) > 1.2 ? 1 : 0;
    if (!overlap(PL, e) || !fast || e.cd) return 1;
    e.cd = 150;
    const d = LV.def;
    let targetId = null;
    if (d.era === 'present' && d.tv && d.tv.past) targetId = d.tv.past;
    else if (d.era === 'past' && d.tv) {
      const good = (RUN.x && RUN.x.stones === 127) || (LV.genKills || 0) >= (d.gen || 0);
      targetId = good ? (d.tv.g || d.tv.b) : d.tv.b;
    }
    if (!targetId) return 1;
    const tgt = LEVELS.find(l => l.id === targetId);
    if (!tgt) return 1;
    run(async () => {
      CUT = 1; music(null); sfx('glitch'); post.wave = 3; RUN.words += 2;
      await wait(40); await fadeOut(.05); post.wave = 0;
      const entry = { x: e.tx };
      const outer = LV.finish; // playLevel is awaiting the origin stage's finisher; the new stage forwards to it
      loadLevel(tgt); scene = worldScene; CUT = 0; music(LV.theme.music);
      LV.finish = r => { LV.finish = null; if (outer) outer(r); };
      let py = null; const tg = tgt.build();
      for (let y2 = 1; y2 < LV.h; y2++) {
        const c = (tg.g[y2] || '')[entry.x], below = (tg.g[y2 + 1] || '')[entry.x];
        if (c === '.' && (below === '#' || below === '=')) { py = y2; break; }
      }
      if (py !== null) { PL.x = PL.cx = entry.x * 16 + 3; PL.y = PL.cy = py * 16 + 16 - PL.h; respawnState(); PL.x = PL.cx = entry.x * 16 + 3; PL.y = PL.cy = py * 16 + 16 - PL.h; }
      if (tgt.era === 'good' || tgt.era === 'bad') { (RUN.x || (RUN.x = {}))['f' + (tgt.zi || 0)] = tgt.era; }
      RUN.lv = LEVELS.indexOf(tgt);
      if (RUN.camp) saveCartRun(RUN.camp, tgt.id, RUN.bux, RUN.lives);
      RUN.words += 2;
      banner(tgt.era === 'past' ? 'THE PAST' : tgt.era === 'good' ? 'A GOOD FUTURE' : 'THE BAD FUTURE', 130); sfx('crash');
      await fadeIn(.08);
    });
    return 1;
  },
  draw(e, sx, sy) {
    rectF(sx + 6, sy + 20, 2, 18, hex('#49496d'));
    rectF(sx, sy, 14, 20, hex('#241049')); frameRect(sx, sy, 14, 20, hex('#b649db'));
    if (e.blink || frame % 40 < 20) { triF(sx + 7, sy + 3, sx + 3, sy + 10, sx + 11, sy + 10, hex('#ff49db')); rectF(sx + 3, sy + 10, 9, 2, hex('#ff49db')); }
  } });
BONUS_ENTS.V = (wx, wy) => ({ foe: 1, kind: 'generator', x: wx - 4, y: wy - 12, w: 24, h: 28, hp: 6, hpMax: 6, t: 0, flash: 0, vy: 0, ai() {},
  touch(e) { return true; },
  onDie(e) { LV.genKills = (LV.genKills || 0) + 1; giveItem('bux10'); return true; },
  draw(e, sx, sy) {
    rectF(sx + 2, sy + 4, 20, 24, hex('#2a2a40')); frameRect(sx + 2, sy + 4, 20, 24, hex('#49496d'));
    rectF(sx + 6, sy + 8, 4, 10, hex((frame >> 4) & 1 ? '#ff2449' : '#8f2020'));
    rectF(sx + 14, sy + 8, 4, 10, hex((frame >> 4) & 1 ? '#ffdb24' : '#92822a'));
    for (let y = 20; y < 26; y += 4) rectF(sx + 6, sy + y, 12, 1, hex('#49496d'));
  } });

// ---------------- music: seven zone pieces plus a UFO tune; the past and futures derived from them ----------------
Object.assign(TRACKS, {
  cda: { bpm: 150, ch: [
    { ins: 'pluck', n: 'E5 . G5 . A5 - G5 . E5 . D5 . E5 - - - G5 . A5 . B5 - A5 . G5 . E5 . D5 - - -' },
    { ins: 'bass', n: 'E2 E3 . E2 . E2 E3 . A2 A3 . A2 . A2 A3 . C2 C3 . C2 . C2 C3 . B1 B2 . B1 . B1 B2 .' },
    { drum: 1, vol: .5, n: 'k . h . s . h h k . h . s . h .' }] },
  cdb: { bpm: 158, ch: [
    { ins: 'bell', n: 'D5 - F#5 - A5 - F#5 - D5 - B4 - A4 - B4 - - - D5 - F#5 - B5 - A5 - F#5 - D5 - B4 - A4 -' },
    { ins: 'bass', n: 'D2 D3 D2 D3 B1 B2 B1 B2 G1 G2 G1 G2 A1 A2 A1 A2 D2 D3 D2 D3 B1 B2 B1 B2 G1 G2 G1 G2 A1 A2 A1 A2' },
    { drum: 1, n: 'k h . h s . h h k h . h s . h h' }] },
  cdc: { bpm: 126, ch: [
    { ins: 'epiano', n: 'F4 . . A4 . G4 . F4 . . . E4 . F4 . G4 . A4 . C5 . A4 . G4 . F4 . . .' },
    { ins: 'bass', n: 'F2 . . . C3 . . . F2 . . . C3 . . . D2 . . . A2 . . . A#1 . . . F2 . . .' },
    { drum: 1, vol: .3, n: 'k . . . s . . . k . . . s . . .' }] },
  cdd: { bpm: 148, ch: [
    { ins: 'guitar', n: 'C#5 - B4 - A4 - B4 - C#5 - E5 - D5 - C#5 - B4 - - - C#5 - B4 - A4 - B4 - E4 - F#4 - A4 - F#4 - B4 - - .' },
    { ins: 'slap', n: 'A1 A2 A1 A2 A1 A2 A1 A2 E1 E2 E1 E2 E1 E2 E1 E2 F#1 F#2 F#1 F#2 F#1 F#2 F#1 F#2 B1 B2 B1 B2 B1 B2 B1 B2' },
    { drum: 1, n: 'k . h k s . h . k . h k s . h s' }] },
  cde: { bpm: 140, ch: [
    { ins: 'organ', n: 'E4 . G4 . E4 . C4 . E4 . G4 . A4 - G4 - E4 . . . D4 . F4 . D4 . B3 . D4 . F4 . G4 - F4 - D4 . . .' },
    { ins: 'bass', n: 'E2 . E2 . C2 . C2 . E2 . E2 . A1 . A1 . D2 . D2 . B1 . B1 .' },
    { drum: 1, vol: .4, n: 'k . h . s . h . k . h . s . h .' }] },
  cdf: { bpm: 164, ch: [
    { ins: 'lead', n: 'A4 . C5 . E5 - D5 . C5 . B4 . C5 - D5 - E5 - - - A4 . C5 . E5 - F5 . E5 . D5 . E5 - - -' },
    { ins: 'bass', n: 'A1 A2 A1 A2 F1 F2 F1 F2 G1 G2 G1 G2 E1 E2 E1 E2 A1 A2 A1 A2 F1 F2 F1 F2 G1 G2 G1 G2 E1 E2 E1 E2' },
    { drum: 1, n: 'k . h k s . h h k . h k s . h s' }] },
  cdg: { bpm: 152, ch: [
    { ins: 'brass', n: 'D5 - D5 - C5 - A4 - D5 - D5 - F5 - E5 - D5 - - - G5 - F5 - E5 - D5 - C5 - A4 - D5 - - .' },
    { ins: 'bass', n: 'D2 D2 D3 D2 D2 D3 D2 D3 A1 A1 A2 A1 A1 A2 A1 A2 D2 D2 D3 D2 D2 D3 D2 D3 A1 A1 A2 A1 D2 . D2 .' },
    { drum: 1, n: 'k h . h s h . h k h . h s h . h' }] },
  hcufo: { bpm: 170, ch: [
    { ins: 'bell', n: 'C6 B5 A5 G5 A5 B5 C6 B5 A5 G5 E5 G5 A5 - G5 E5 D5 E5 G5 A5 C6 - - .' },
    { ins: 'bass', n: 'C2 C3 C2 C3 F2 F3 F2 F3 G2 G3 G2 G3 C2 C3 C2 C3' },
    { drum: 1, vol: .5, n: 'k . h s . k h s . k h s . k h s' }] },
});
// the past is slower and warmer; the futures run faster and thinner: same notes, different mood
for (const z of ['cda', 'cdb', 'cdc', 'cdd', 'cde', 'cdf', 'cdg']) {
  TRACKS[z + 'p'] = { bpm: Math.round(TRACKS[z].bpm * .86), ch: TRACKS[z].ch.map((c2, i) => Object.assign({}, c2, i === 0 ? { ins: 'sax' } : {})) };
  TRACKS[z + 'f'] = { bpm: Math.round(TRACKS[z].bpm * 1.14), ch: TRACKS[z].ch.map((c2, i) => Object.assign({}, c2, i === 0 ? { ins: 'bell' } : {})) };
}// ---------------- seven zone builders; era differences are content, not paint ----------------
// palm: bright resort. chaos: pinball. tidal: flooded. quartz: crystal diggings. workbench: tinkering.
// speedway: the neon raceway (the race in act 3). madness: the closing factory.
const CDZ = {
  palm(b, act, era) {
    const lush = era === 'past', good = era === 'good', bad = era === 'bad', pre = era === 'present';
    if (act === 1) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, pre ? 'M' : lush ? 'V' : 'j').put(24, 11, lush ? 'I' : 'c').put(34, 11, pre ? 'N' : lush ? 'N' : 'x').put(44, 11, lush ? 'V' : 'e').put(54, 11, 'C');
      b.ground(60, 130).put(70, 11, lush ? 'I' : 'j').put(82, 11, lush ? 's' : 'f').put(94, 11, pre || lush ? 'M' : bad ? 'd' : 'M').fill(104, 105, pre || lush ? 12 : 11, 12, pre || lush ? '}' : '^').put(114, 11, 'C');
      b.ground(136, 199).put(144, 11, lush ? 'V' : good ? 'M' : 'x').put(156, 11, lush ? 'I' : 'j').put(170, 11, 'M').put(186, 11, pre || lush ? 'N' : 'E');
    } else if (act === 2) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, lush ? 'V' : 'M').put(26, lush ? 9 : 6, lush ? 'I' : 'f').put(36, 11, 'C').fill(46, 47, pre || lush ? 12 : 11, 12, pre || lush ? '}' : '^');
      b.ground(54, 130).put(64, 11, lush ? 'I' : 'x').put(74, lush ? 10 : 8, lush ? 'I' : 'j').put(84, 11, 'M').put(96, 11, 'C').fill(106, 107, bad ? 11 : 0, bad ? 12 : 0, bad ? '^' : '.');
      b.ground(136, 199).put(146, 11, lush ? 'V' : 'e').put(160, lush ? 9 : 8, lush ? 'I' : 'f').put(174, 11, 'M').put(186, 11, pre || lush ? 'N' : 'E');
    } else {
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$$$').put(16, 11, pre ? 'M' : bad ? 'd' : 'j').put(30, 11, 'C');
      b.ground(40, 120).fill(48, 49, bad ? 11 : 12, 12, bad ? '^' : '}').put(60, 11, bad ? 'd' : 'j').put(74, 11, 'C');
      b.ground(130, 199).put(140, 11, bad ? 'd' : 'x').put(160, 11, 'C').put(186, 11, 'E');
    }
    return b;
  },
  chaos(b, act, era) {
    const lush = era === 'past', good = era === 'good', bad = era === 'bad', pre = era === 'present';
    if (act === 1) {
      b.ground(0, 200).put(2, 11, '@').put(14, 8, '*').put(20, 6, '*').put(28, 11, pre || lush ? 'M' : bad ? 'd' : 'x').put(40, 8, '*').put(52, 11, 'C');
      b.ground(60, 200).put(70, 8, '*').put(80, 6, '*').put(90, 11, lush ? 'V' : 'x').put(100, 8, '*').put(112, lush ? 10 : 11, lush ? 'H' : 'M').put(124, 11, pre ? 'N' : 'x').put(150, 11, lush ? 'V' : good ? 'M' : 'x').put(170, 8, '*').put(186, 11, pre ? 'N' : 'E');
    } else if (act === 2) {
      b.ground(0, 200).put(2, 11, '@').put(15, 8, '*').put(24, 6, '*').put(30, 3, '*').put(40, 11, lush ? 'V' : 'x').put(56, 11, 'C');
      b.ground(60, 200).fill(70, 71, 12, 12, bad ? '^' : '}').put(84, 8, '*').put(94, 11, lush ? 'V' : 'x').put(110, 8, '*').put(124, 11, 'M').put(140, lush ? 10 : 11, lush ? 'H' : '*').put(150, 11, pre ? 'N' : 'x').put(176, 11, lush ? 'V' : 'x').put(186, 11, pre ? 'N' : 'E');
    } else {
      b.ground(0, 200).put(2, 11, '@').put(20, 8, '*').put(36, 11, pre ? 'M' : bad ? 'd' : 'x').put(50, 11, 'C').fill(60, 61, 12, 12, bad ? '^' : '}');
      b.ground(70, 199).put(84, 8, '*').put(100, 11, bad ? 'd' : 'x').put(120, 11, 'C').put(150, 11, 'E');
    }
    return b;
  },
  tidal(b, act, era) {
    const lush = era === 'past', good = era === 'good', bad = era === 'bad', pre = era === 'present';
    if (act === 1) {
      b.ground(0, 199, 12).fill(0, 20, 4, 5, '#').put(2, 4, '@').put(10, 4, 'M').row(4, 3, '$$$$$');
      b.put(28, 8, 'j').put(38, 11, 'v').fill(46, 50, 9, 11, '#').put(58, 9, 'f').put(70, 11, 'C');
      b.fill(80, 118, 4, 5, '#').put(90, 10, 'f').put(100, 8, 'j').put(108, 11, lush ? 'V' : 'v').put(116, 11, pre ? 'M' : bad ? 'd' : 'f').put(126, 11, 'C').put(140, 8, 'j').put(152, 10, 'f').put(168, 11, lush ? 'I' : 'v').put(186, 11, pre ? 'N' : 'E');
    } else if (act === 2) {
      b.ground(0, 199, 12).fill(0, 14, 5, 6, '#').put(2, 5, '@').put(10, 5, 'M').row(4, 4, '$$$$$');
      b.put(26, 9, 'f').put(36, 11, 'v').fill(44, 48, 9, 11, '#').put(58, 8, 'j').put(70, 11, lush ? 'V' : 'C').put(84, 10, 'f');
      b.fill(96, 126, 4, 5, '#').put(106, 10, 'f').row(100, 10, '$$$$$$$').put(118, 8, 'j').put(128, 11, pre ? 'N' : lush ? 'V' : 'C').put(140, 11, lush ? 'V' : 'M').put(156, 9, 'f').put(186, 11, pre ? 'N' : 'E');
    } else {
      b.ground(0, 199, 12).fill(0, 14, 5, 6, '#').put(2, 5, '@').put(10, 5, 'M').row(4, 4, '$$$$$');
      b.put(30, 8, 'j').put(44, 11, 'v').put(70, 11, 'C').put(100, 10, 'f').put(130, 11, bad ? 'd' : 'j').put(160, 11, 'C').put(186, 11, 'E');
    }
    return b;
  },
  quartz(b, act, era) {
    const lush = era === 'past', good = era === 'good', bad = era === 'bad', pre = era === 'present';
    if (act === 1) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, pre ? 'M' : lush ? 'V' : 'c').put(22, 11, 'T').put(34, 11, 'C');
      b.ground(40, 130).put(48, 11, 'c').put(58, 11, 'T').put(70, 11, 'M').fill(80, 81, 12, 12, pre || lush ? '}' : '^').put(94, 11, 'C');
      b.ground(136, 199).put(146, 11, lush ? 'V' : 'c').put(158, 11, 'T').put(172, 11, 'M').put(186, 11, pre ? 'N' : 'E');
    } else if (act === 2) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(16, 11, lush ? 'V' : 'c').fill(26, 27, 12, 12, bad ? '^' : '}').put(38, 11, 'C');
      b.ground(44, 130).put(54, 11, 'T').put(66, 11, 'c').put(78, 11, 'J').put(90, 11, 'C').fill(100, 101, good ? 0 : 11, good ? 0 : 11, good ? '.' : '^');
      b.ground(108, 199).put(118, 11, lush ? 'V' : 'c').put(134, 11, 'T').put(150, 11, 'M').put(170, 11, 'C').put(186, 11, pre ? 'N' : 'E');
    } else {
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$$$').put(18, 11, pre ? 'c' : bad ? 'd' : 'j').put(34, 11, 'C');
      b.ground(44, 120).fill(52, 53, 12, 12, bad ? '^' : '}').put(64, 11, bad ? 'd' : 'c').put(80, 11, 'C');
      b.ground(130, 199).put(140, 11, bad ? 'd' : 'c').put(160, 11, 'C').put(186, 11, 'E');
    }
    return b;
  },
  workbench(b, act, era) {
    const lush = era === 'past', good = era === 'good', bad = era === 'bad', pre = era === 'present';
    if (act === 1) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, pre ? 'M' : lush ? 'V' : 'm').put(24, 12, 'l').put(36, 11, 'C');
      b.ground(44, 130).put(52, 12, 'l').put(62, 11, 'm').fill(72, 73, 12, 12, pre || lush ? '}' : '^').put(84, 11, 'M').put(96, 11, 'C').put(108, 12, 'l');
      b.ground(136, 199).put(146, 11, lush ? 'V' : 'm').put(158, 12, 'l').put(172, 11, 'M').put(186, 11, pre ? 'N' : 'E');
    } else if (act === 2) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(16, 11, lush ? 'V' : 'm').put(26, 12, 'l').put(38, 11, 'C').fill(48, 49, 12, 12, bad ? '^' : '}');
      b.ground(54, 130).put(64, 12, 'l').put(74, 11, 'm').put(86, 11, 'J').put(98, 11, 'C').put(110, 12, 'l');
      b.ground(136, 199).put(146, 11, lush ? 'V' : 'm').put(158, 12, 'l').put(174, 11, 'M').put(186, 11, pre ? 'N' : 'E');
    } else {
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$$$').put(18, 11, pre ? 'm' : bad ? 'd' : 'j').put(34, 11, 'C');
      b.ground(44, 120).fill(52, 53, 12, 12, bad ? '^' : '}').put(66, 12, 'l').put(80, 11, 'C');
      b.ground(130, 199).put(140, 11, bad ? 'd' : 'm').put(160, 11, 'C').put(186, 11, 'E');
    }
    return b;
  },
  speedway(b, act, era) {
    const lush = era === 'past', good = era === 'good', bad = era === 'bad', pre = era === 'present';
    if (act === 1) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(12, 11, pre ? 'M' : lush ? 'V' : 'x').plat(34, 40, 9).plat(44, 50, 7).put(56, 11, 'C');
      b.plat(64, 70, 10).plat(74, 80, 8).row(76, 7, '$$$').plat(84, 90, 10).fill(94, 95, 12, 12, pre || lush ? '}' : '^').put(100, 11, 'C');
      b.ground(104, 199).plat(140, 146, 10).plat(152, 158, 8).put(186, 11, pre || lush ? 'N' : 'E');
    } else if (act === 2) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, lush ? 'V' : 'x').plat(34, 40, 9).put(36, 7, '$').put(56, 11, 'C');
      b.plat(64, 70, 10).plat(74, 80, 8).fill(84, 85, 12, 12, pre || lush ? '}' : '^').plat(90, 96, 10).put(104, 11, 'J').put(112, 11, 'C');
      b.ground(104, 199).plat(150, 156, 10).plat(162, 168, 8).put(186, 11, pre || lush ? 'N' : 'E');
    } else {
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$$$').put(20, 11, pre ? 'x' : bad ? 'd' : 'j').put(36, 11, 'C');
      b.plat(48, 54, 10).plat(62, 68, 9).plat(80, 86, 10).put(96, 11, 'C');
      b.ground(110, 199).put(120, 11, bad ? 'd' : 'x').put(140, 11, 'C').put(186, 11, 'E');
    }
    return b;
  },
  madness(b, act, era) {
    const lush = era === 'past', good = era === 'good', bad = era === 'bad', pre = era === 'present';
    if (act === 1) {
      b.ground(0, 60).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, pre ? 'M' : lush ? 'V' : 'm').fill(24, 25, 9, 11, '#').put(36, 11, 'C');
      b.ground(60, 130).put(68, 11, 'm').fill(78, 79, 12, 12, pre || lush ? '}' : '^').put(90, 11, 'M').put(102, 11, 'C').put(112, 12, 'l');
      b.ground(136, 199).put(146, 11, lush ? 'V' : 'm').fill(156, 157, 9, 11, '#').put(172, 11, 'M').put(186, 11, pre ? 'N' : 'E');
    } else if (act === 2) {
      b.ground(0, 200).put(2, 11, '@').row(6, 10, '$$$$$$$$').put(14, 11, lush ? 'V' : 'm').put(26, 12, 'l').fill(36, 37, 9, 11, '#').put(48, 11, 'C');
      b.ground(54, 200).put(66, 11, 'm').fill(76, 77, 12, 12, bad ? '^' : '}').put(88, 11, 'M').put(102, 11, 'C').put(114, 8, 'j').put(130, 11, lush ? 'V' : 'm').put(146, 11, 'M').put(162, 11, 'C').put(186, 11, pre ? 'N' : 'E');
    } else {
      b.ground(0, 199).put(2, 11, '@').row(8, 10, '$$$$$$$$$$').put(18, 11, pre ? 'm' : bad ? 'd' : 'j').put(34, 11, 'C');
      b.ground(44, 120).fill(52, 53, 12, 12, bad ? '^' : '}').put(68, 12, 'l').put(80, 11, 'C');
      b.ground(130, 199).put(140, 11, bad ? 'd' : 'm').put(160, 11, 'C').put(186, 11, 'E');
    }
    return b;
  },
};// ---------------- soncd art ----------------
XS.petal = outline(spr(10, 12, g => { g.r(1, 1, 8, 10, 6); g.r(2, 11, 6, 1, 7); for (let y = 3; y < 10; y += 3) g.r(2, y, 6, 1, 7); }), 15);
XS.petalCore = [0, 1].map(f => outline(spr(28, 36, g => {
  g.e(14, 18, 11, 15, 7); g.e(14, 20, 8, 11, 5);
  if (f) { g.e(10, 14, 4, 2.5, 5); g.e(18, 16, 3, 2, 5); } else { g.e(10, 14, 4, 2.5, 15); g.e(18, 16, 3, 2, 15); }
  g.r(4, 16, 20, 2, 4);
}), 15));
XS.flipperbot = [0, 1].map(f => outline(spr(30, 34, g => {
  g.r(4, 8, 22, 18, 8); g.r(4, 8, 22, 2, 9);
  g.e(11, 14, 4, 3, 15); g.p(13, 13, 15); g.r(18, 16, 4, 3, 15);
  if (f) { g.r(0, 26, 12, 4, 10); g.r(20, 26, 10, 4, 10); }
  g.r(10, 0, 10, 8, 10); g.p(13, 1, 3); g.p(17, 1, 3);
}), 15));
XS.winder = [0, 1].map(f => outline(spr(32, 32, g => {
  g.e(16, 16, 13, 10, 8); g.e(18, 18, 9, 6, 9);
  for (let i = 0; i < 4; i++) g.line(6 + i * 7, 22, 7 + i * 7, 30 - f * 2, 6);
  g.e(22, 14, 3, 3, 15); g.p(23, 13, 3);
}), 15));
XS.shatter = [0, 1].map(f => outline(spr(24, 40, g => {
  g.line(12, 0, 4, 14, 5); g.line(12, 0, 20, 14, 5); g.r(4, 14, 16, 20, 5);
  if (f) { g.line(12, 8, 7, 20, 15); g.line(12, 8, 17, 20, 15); g.r(10, 20, 5, 12, 15); } else { g.r(10, 20, 4, 12, 5); g.r(8, 6, 2, 12, 15); }
}), 15));
XS.zaplet = outline(spr(8, 6, g => { g.r(0, 0, 8, 6, 10); g.p(2, 2, 15); g.r(0, 5, 8, 1, 9); }), 15);
XS.zapper = [0, 1].map(f => outline(spr(32, 34, g => {
  g.r(3, 10, 24, 20, 8); g.r(3, 10, 24, 2, 9);
  g.r(10, 2, 12, 9, 10); g.r(13, 0, 6, 3, 9);
  g.e(13, 6, 3, 3, f ? 14 : 10);
  if (f) g.line(26, 14, 31, 10, 4);
}), 15));
XS.pacer = [0, 1, 2, 3].map(f => outline(spr(30, 42, g => {
  g.r(7, 30, 6, 10, 9); g.r(17, 30, 6, 10, 9); g.r(9, 39, 6, 2, 15); g.r(15, 39, 6, 2, 15);
  g.r(9, 14, 10, 16, 10);
  g.line(15, 16, 22, 12 + (f & 1), 10); g.line(15, 18, 8, 20, 10);
  g.e(15, 7, 8, 7, 2); g.e(18, 8, 2, 2, 7); g.p(19, 9, 8);
  g.r(19, 4, 9, 2, 5);
}), 15));
XS.grinder = [0, 1].map(f => outline(spr(38, 34, g => {
  g.r(2, 2, 34, 18, 8); g.r(2, 2, 34, 2, 9);
  g.e(11, 9, 3, 2, 15); g.e(26, 9, 3, 2, 15);
  for (let i = 0; i < 5; i++) g.r(5 + i * 6, 20, 4, f ? 12 : 6, 11);
  g.r(4, 26 + (f ? 8 : 0), 30, 4, 10);
}), 15));

// ---------------- soncd themes, backdrops ----------------
BACKS.cdz = T => { // a generic palm-lit resort backdrop the seven zones share, tinted by their palettes
  const off = camX * .2; for (let i = Math.floor(off / 120) - 1; i < Math.floor(off / 120) + 4; i++) { const x = i * 120 - off, h = 40 + hash(i) * 40;
    circF(x + 60, H - 30, h, hex(T.far)); circF(x + 60, H - 30, h * .82, hex(T.mid)); }
  for (let i = 0; i < 16; i++) { const x = ((i * 79 - camX * .45) % 340 + 340) % 340 - 20, y = 30 + (i * 53) % 110; if (((frame >> 3) + i) & 1) rectF(x, y, 2, 2, hex(T.glow || '#ffffff')); }
};
Object.assign(XTHEMES, {
  cdpalm: { P: tpal('#126d36', '#24b649', '#92ff49', '#dbffb6', '#924924', '#db9249', '#ffff92'), sky: ['#49b6ff', '#dbffff'], kind: 'cdz', grass: true, far: '#b6ffb6', mid: '#6ddb92', glow: '#ffffff', music: 'cda' },
  cdchaos: { P: tpal('#6d1236', '#b62449', '#ff6d92', '#ffdbff', '#24124f', '#492470', '#ffdb24'), sky: ['#10002a', '#36126d'], kind: 'cdz', grass: false, far: '#241049', mid: '#36184f', glow: '#ffdb24', music: 'cdb' },
  cdtide: { P: tpal('#0a4a4a', '#249292', '#6ddbdb', '#dbffff', '#0a4a4a', '#247070', '#6dffff'), sky: ['#0a3a6d', '#3a7ab6'], kind: 'cdz', grass: false, far: '#0a3a6d', mid: '#123a5f', glow: '#dbffff', music: 'cdc' },
  cdquartz: { P: tpal('#123a5f', '#2470b6', '#6db6ff', '#b6dbff', '#0a1c36', '#123a5f', '#ffff92'), sky: ['#0a0a1c', '#12244f'], kind: 'cdz', grass: false, far: '#0a0a1c', mid: '#12244f', glow: '#ffff92', music: 'cdd' },
  cdbench: { P: tpal('#4a2400', '#924900', '#db9224', '#ffdb92', '#241200', '#4a2400', '#ff6d24'), sky: ['#120800', '#361800'], kind: 'cdz', grass: false, far: '#120800', mid: '#361800', glow: '#ff9224', music: 'cde' },
  cdspeed: { P: tpal('#0a0030', '#1c0a6d', '#4949db', '#92b6ff', '#080018', '#12003a', '#ff49db'), sky: ['#0a0030', '#241a6d'], kind: 'cdz', grass: false, far: '#080018', mid: '#12003a', glow: '#ff49db', music: 'cdf' },
  cdmad: { P: tpal('#181018', '#362436', '#6d496d', '#b692b6', '#0a060a', '#181018', '#ff2449'), sky: ['#0a000a', '#181018'], kind: 'cdz', grass: false, far: '#0a060a', mid: '#181018', glow: '#ff2449', music: 'cdg' },
});

// ---------------- soncd outfits ----------------
OUTFITS.push(
  { id: 'cdjacket', name: 'CD JACKET', blurb: 'LONG SLEEVE. SHORT MEETING.', c: { 5: '#24246d', 6: '#4949b6', 10: '#12103a', 13: '#db2424' }, camp: 'soncd' },
  { id: 'timeout', name: 'TIME OFF', blurb: 'THE WHOLE ERATHEON', c: { 5: '#ff49db', 6: '#ff92db', 10: '#241049', 13: '#ffdb24' }, acc: 'shades', camp: 'soncd', clear: 1 },
);

// ---------------- the soncd stage set: generated, stable ids, every era explicit ----------------
const CDZONES = [
  { i: 'a', k: 'palm', zi: 1, name: 'PALM TREE PANIC', theme: 'cdpalm', boss: 'petalwink' },
  { i: 'b', k: 'chaos', zi: 2, name: 'COLLISION CHAOS', theme: 'cdchaos', boss: 'flipperbot' },
  { i: 'c', k: 'tidal', zi: 3, name: 'TIDAL TEMPEST', theme: 'cdtide', boss: 'tidewinder', water: 4 },
  { i: 'd', k: 'quartz', zi: 4, name: 'QUARTZ QUADRANT', theme: 'cdquartz', boss: 'shatter' },
  { i: 'e', k: 'workbench', zi: 5, name: 'WACKY WORKBENCH', theme: 'cdbench', boss: 'zapper' },
  { i: 'f', k: 'speedway', zi: 6, name: 'STARDUST SPEEDWAY', theme: 'cdspeed', boss: 'pacebot' },
  { i: 'g', k: 'madness', zi: 7, name: 'METALLIC MADNESS', theme: 'cdmad', boss: 'grinder' },
];
const cdera = { past: 'p', good: 'g', bad: 'b' };
for (const z of CDZONES) {
  for (const act of [1, 2]) {
    LEVELS.push({ id: 'cd' + z.i + act, camp: 'soncd', tag: '' + act, name: z.name, theme: z.theme, card: 'zone', rules: SCDC, goal: 'sign', zi: z.zi, water: z.water, era: 'present',
      tv: { past: 'cd' + z.i + act + 'p', g: 'cd' + z.i + act + 'g', b: 'cd' + z.i + act + 'b' },
      build() { const b = CDZ[z.k](LB(200), act, 'present'); b.row(10, 10, '$$$$$'); b.row(30, 9, '$$$$$'); b.row(58, 10, '$$$$$'); b.put(130, 11, 'M'); b.put(190, 11, 'E'); return b; } });
  }
  for (const era of ['past', 'good', 'bad']) {
    for (const act of [1, 2]) {
      LEVELS.push({ id: 'cd' + z.i + act + cdera[era], camp: 'soncd', tag: act + (era === 'past' ? 'T' : 'F'), name: z.name, theme: z.theme, card: 'zone', rules: SCDC, goal: 'sign', zi: z.zi, water: z.water, era: era,
        gen: era === 'past' ? 2 : undefined,
        tv: { g: 'cd' + z.i + act + 'g', b: 'cd' + z.i + act + 'b' },
        build() { const b = CDZ[z.k](LB(200), act, era); b.row(10, 10, '$$$$$'); b.row(30, 9, '$$$$$'); b.row(58, 10, '$$$$$'); b.put(130, 11, 'M'); b.put(190, 11, 'E'); return b; } });
    }
  }
  for (const [sfx3, era] of [['', 'present'], ['g', 'good'], ['b', 'bad']]) {
    LEVELS.push({ id: 'cd' + z.i + '3' + sfx3, camp: 'soncd', tag: '3' + (sfx3 ? sfx3.toUpperCase() : ''), name: z.name, theme: z.theme, card: 'zone', rules: SCDC, goal: 'sign', zi: z.zi, water: z.water, era: era !== 'present' ? era : undefined,
      boss: { id: z.boss, at: 150 },
      build() { const b = CDZ[z.k](LB(200), 3, era); b.row(20, 10, '$$$$$'); b.row(120, 10, '$$$$$');
        // Keep retries outside the sealed room, with rings on the approach.
        for (const row of b.g) for (let x = 0; x < row.length; x++) if (row[x] === 'E' || x >= 150 && row[x] === 'C') row[x] = '.';
        b.put(144, 11, 'C').row(145, 10, '$$$$').put(186, 11, 'E'); return b; } });
  }
}

// ---------------- the soncd route ----------------
const cdNext = (r, id) => {
  const x = r.x || (r.x = {});
  const m = id.match(/^cd([a-g])(\d)([pgb])?$/);
  if (!m) return null;
  const zi = 'abcdefg'.indexOf(m[1]), act = +m[2], tail = m[3] || '';
  const z = CDZONES[zi], zf = x['f' + z.zi];
  if (act === 3) return zi < 6 ? 'cd' + CDZONES[zi + 1].i + '1' : null;
  if (tail === 'p') return 'cd' + m[1] + act + (zf === 'good' ? 'g' : 'b');
  if (tail === 'g' || tail === 'b') return act === 2 ? 'cd' + m[1] + '3' + tail : 'cd' + m[1] + '2';
  return act === 1 ? 'cd' + m[1] + '2' : 'cd' + m[1] + '3' + (zf === 'good' ? 'g' : zf === 'bad' ? 'b' : '');
};
CATALOG.find(c => c.id === 'soncd').order = () => {
  const ids = [];
  for (const z of CDZONES) for (const act of [1, 2]) ids.push('cd' + z.i + act);
  for (const z of CDZONES) for (const sfx3 of ['', 'g', 'b']) ids.push('cd' + z.i + '3' + sfx3);
  for (const z of CDZONES) for (const act of [1, 2]) for (const sfx of ['p', 'g', 'b']) ids.push('cd' + z.i + act + sfx);
  return ids;
};
CATALOG.find(c => c.id === 'soncd').next = cdNext;
// ---------------- soncd machines (one per zone act 3) ----------------
Object.assign(BOSSES, {
  petalwink() { // PALM TREE PANIC: the blossom ring opens toward the player once a spin
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'PETALWINK', hp: 10, max: 10, x: x0 + 14 * TS, y: floor - 44, w: 28, h: 36, t: 0, flash: 0, a: 0,
      hitbox() { const open = this.a % 6.283 > 2.6 && (this.a % 6.283) < 4; return this.dying || !open ? none : { x: this.x + 6, y: this.y + 6, w: 16, h: 24 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 5) quip('THE HEDGE IS GROOMED.', this); if (this.hp <= 0) bossDown(this, async () => { quip('POLLINATION SCHEDULED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; this.a += .028;
        if (this.t % 110 === 50) { for (const a of [-.4, .4]) SHOTS.push({ x: this.x + 14, y: this.y + 18, w: 9, h: 11, vx: Math.sign(PL.x - this.x) * 1.8, vy: a * 1.6 - .4, t: 190, bongable: 1, solid: 0, spr: XS.petal, P: XP.bn }); sfx('tick'); }
        bossTouch(this, this.hitbox(), false);
      },
      draw() {
        for (let i = 0; i < 6; i++) { const a = this.a + i * 1.047; const px = this.x + 14 + Math.cos(a) * 26, py = this.y + 20 + Math.sin(a) * 26; draw(XS.petal, px - 5 - camX, py - 6 - camY, XP.bn); }
        draw(XS.petalCore[0], this.x - camX, this.y - camY, XP.bn, false, this.flash & 2 ? WHITE : 0);
      },
    };
    return B;
  },
  flipperbot() { // COLLISION CHAOS: bounces the arena like a pinball and the flippers slam
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'FLIPPERBOT', hp: 11, max: 11, x: x0 + 14 * TS, y: floor - 26, w: 24, h: 26, dir: 1, t: 0, flash: 0, vx: 2.2, vy: -5,
      hitbox() { return this.dying ? none : { x: this.x + 3, y: this.y + 2, w: 18, h: 24 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 5) quip('THE HOUSE ALWAYS WINS.', this); if (this.hp <= 0) bossDown(this, async () => { quip('TILT.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        this.x = clamp(this.x + this.vx, L, R); if (this.x <= L || this.x >= R) this.vx = -this.vx;
        this.vy += .26; this.y += this.vy;
        if (this.y >= floor - this.h && this.vy > 0) { this.vy = -4.4 - Math.random() * 2; sfx('land'); if (this.t % 90 < 2) { SHOTS.push({ x: this.x + 12, y: this.y + 20, w: 10, h: 10, vx: 0, vy: 2.4, ay: .18, t: 170, bongable: 1, solid: 0, spr: XS.pellet, P: XP.bn }); } }
        if (this.y <= 2 * TS && this.vy < 0) this.vy = Math.abs(this.vy);
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.flipperbot[(this.t >> 3) & 1], this.x - 3 - camX, this.y - 4 - camY, XP.bn, this.vx < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  tidewinder() { // TIDAL TEMPEST: circles the flooded room spitting bubbles, dives on the timer
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'TIDEWINDER', hp: 10, max: 10, x: x0 + 14 * TS, y: 3 * TS, w: 30, h: 30, t: 0, flash: 0, mode: 0,
      hitbox() { return this.dying ? none : { x: this.x + 5, y: this.y + 5, w: 20, h: 20 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 5) quip('THE TIDE IS AUDITED.', this); if (this.hp <= 0) bossDown(this, async () => { quip('DIRECTIONS CLEARED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        if (!this.mode && this.t % 160 === 90) { this.mode = 120; sfx('alert'); }
        if (this.mode > 0) { this.mode--; this.y += 2.2; if (this.y >= floor - this.h) { this.y = floor - this.h; if (this.t % 30 === 0) { SHOTS.push({ x: this.x + 15, y: this.y, w: 10, h: 10, vx: (PL.x > this.x ? 1 : -1) * 1.6, vy: -2.6, ay: .1, t: 180, bongable: 1, solid: 0, spr: XS.pellet, P: XP.bn }); sfx('tick'); } } }
        else { this.y += clamp(3 * TS + Math.sin(this.t * .02) * 26 - this.y, -.6, .6); this.x += clamp(PL.x + 80 - this.x, -1.4, 1.4) * .3; }
        this.x = clamp(this.x, x0 + 24, x0 + 16 * TS - this.w);
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.winder[this.mode > 0 ? 1 : 0], this.x - camX, this.y - camY, XP.bn, PL.x < this.x, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  shatter() { // QUARTZ QUADRANT: hit the crystal and it throws shards, splitting wide
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'SHATTER', hp: 12, max: 12, x: x0 + 15 * TS, y: floor - 40, w: 24, h: 40, t: 0, flash: 0, broken: 0,
      hitbox() { return this.dying ? none : { x: this.x + 4, y: this.y + 8, w: 16, h: 30 }; },
      hit() { this.broken = 70; this.hp--; bossHitFlash(this); sfx('crash'); post.shake = 2; SHAKE = 6;
        for (const d of [-2.2, 2.2]) SHOTS.push({ x: this.x + 12, y: this.y + 10, w: 9, h: 9, vx: d, vy: -3.6, ay: .18, t: 170, bongable: 1, spr: XS.rubble, P: XP.bn });
        if (this.hp === 6) quip('THE CRYSTALS ARE LEDGERED.', this);
        if (this.hp <= 0) bossDown(this, async () => { quip('INVENTORY ZERO.'); openArena(); }); },
      fire(z) { if (!this.dying && this.broken && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        if (this.broken > 0) this.broken--;
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.shatter[this.broken > 0 ? 1 : 0], this.x - camX, this.y - camY, XP.bn, false, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  zapper() { // WACKY WORKBENCH: short fast zaps, then the long sweep; the bench lamp is the soft spot
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'ZAPPERNINE', hp: 10, max: 10, x: x0 + 15 * TS, y: floor - 34, w: 26, h: 34, dir: -1, t: 0, flash: 0, sweep: 0,
      hitbox() { return this.dying ? none : this.sweep ? { x: this.x + 6, y: this.y - 6, w: 14, h: 12 } : { x: this.x + 6, y: this.y + 8, w: 14, h: 24 }; },
      hit(b) { if (!this.sweep) return clink(b); this.hp--; bossHitFlash(this); if (this.hp === 5) quip('THE ZAPPER WAS INSPECTED.', this); if (this.hp <= 0) bossDown(this, async () => { quip('OUT OF THE BENCH.'); openArena(); }); },
      fire(z) { if (!this.dying && this.sweep && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        this.dir = PL.x < this.x + 13 ? -1 : 1; this.x = clamp(this.x + this.dir * 1.4, L, R);
        if (this.t % 70 === 30) { SHOTS.push({ x: this.x + 13 + this.dir * 12, y: this.y + 18, w: 8, h: 6, vx: this.dir * 3, vy: 0, t: 110, bongable: 1, solid: 0, spr: XS.zaplet, P: XP.bn }); sfx('zap'); }
        if (this.t % 240 === 120) { this.sweep = 80; sfx('alert'); }
        if (this.sweep > 0) this.sweep--;
        bossTouch(this, this.hitbox(), !!this.sweep);
      },
      draw() { draw(XS.zapper[this.sweep ? 1 : 0], this.x - 3 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  pacebot() { // STARDUST SPEEDWAY: THE RACE. He paces ahead of you in the lane; catch up and bong him
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE PACER', hp: 8, max: 8, x: x0 + 8 * TS, y: floor - 40, w: 22, h: 40, dir: 1, t: 0, flash: 0,
      hitbox() { return this.dying ? none : { x: this.x + 2, y: this.y + 4, w: 18, h: 34 }; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 4) quip('RECORD LAP: HIS.', this); if (this.hp <= 0) bossDown(this, async () => { quip('DISQUALIFIED.'); openArena(); }); },
      fire(z) { if (!this.dying && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++;
        const L = x0 + 16, R = x0 + 19 * TS - this.w;
        this.x = clamp(this.x + this.dir * 4.2, L, R); if (this.x <= L || this.x >= R) this.dir *= -1;
        if (!PL.dead && overlap(PL, this.hitbox())) ouch(1, 'boss', this.x + 11);
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.pacer[(this.t >> 2) & 3], this.x - 3 - camX, this.y - camY, XP.bn, this.dir < 0, this.flash & 2 ? WHITE : 0); },
    };
    return B;
  },
  grinder() { // METALLIC MADNESS: the tube. It grinds down from the ceiling at your spot, spikes first
    const x0 = ARENA.x0, floor = 12 * TS;
    const B = { name: 'THE GRINDER', hp: 12, max: 12, x: x0 + 14 * TS, y: 2 * TS, w: 34, h: 34, t: 0, flash: 0, st: 'slide', dir: 1,
      hitbox() { return this.dying ? none : this.st === 'grind' ? { x: this.x + 6, y: this.y + 14, w: 22, h: 20 } : none; },
      hit() { this.hp--; bossHitFlash(this); if (this.hp === 6) quip('THE OVERTIME NEVER ENDS.', this); if (this.hp <= 0) bossDown(this, async () => { quip('GROUND DOWN.'); openArena(); }); },
      fire(z) { if (!this.dying && this.st === 'grind' && frame % 10 === 0 && overlap(z, this.hitbox())) this.hit(); },
      update() {
        if (this.dying) return; this.t++; if (this.flash > 0) this.flash--;
        const L = x0 + 16, R = x0 + 18 * TS - this.w;
        if (this.st === 'slide') { this.x = clamp(this.x + this.dir * 2.6, L, R); if (this.x <= L || this.x >= R) { this.dir = -this.dir; sfx('tick'); }
          if (this.t % 150 === 40 && !PL.dead) { this.st = 'grind'; this.t = 0; this.x = clamp(PL.x - 12, L, R); sfx('alert'); } }
        else if (this.st === 'grind') { this.y += 4.4; if (this.y >= floor - this.h) { this.y = floor - this.h; this.st = 'lift'; this.t = 0; sfx('crash'); post.shake = 3; SHAKE = 8;
            if (overlap(PL, { x: this.x + 6, y: this.y + 14, w: 22, h: 20 })) ouch(1, 'boss', this.x + 17); } }
        else if (this.st === 'lift') { this.y -= 2.2; if (this.y <= 2 * TS) { this.y = 2 * TS; this.st = 'slide'; this.t = 0; } }
        bossTouch(this, this.hitbox(), false);
      },
      draw() { draw(XS.grinder[this.st === 'grind' ? 1 : 0], this.x - 2 - camX, this.y - camY, XP.bn, false, this.flash & 2 ? WHITE : 0);
        if (this.st === 'grind') for (let i = 0; i < 5; i++) rectF(this.x + 8 + i * 5 - camX, this.y + this.h - 2 - camY, 3, 6 + Math.sin(frame * .4 + i) * 3, hex('#ff6d24')); },
    };
    return B;
  },
});
