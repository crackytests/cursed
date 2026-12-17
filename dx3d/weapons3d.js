'use strict';
// ================= DEUS EX NEVADA 3D: First-Person Codex Weapon & Tool Viewmodels (Carl's alien hands) =================
// Loads chroma-keyed 256x256 Codex-generated hand-painted OVA cel weapon sprites from spr/w_*.png
// (generated via tools/dx3dwpngen.js + tools/dx3dwpnpack.py), with procedural canvas fallback while loading
// or for generic held items. Compatible with ../js/weapon-viewmodel.js drawWeapon().
const WPN_VIEW = {};
const WPN_IMG = {};

const ITEM_TO_CODEX = {
  fists: 'w_fists',
  w_pistol: 'w_pistol',
  w_spistol: 'w_spistol',
  w_xbow: 'w_xbow',
  w_rifle: 'w_rifle',
  w_shotgun: 'w_shotgun',
  w_sniper: 'w_sniper',
  w_gep: 'w_gep',
  w_law: 'w_law',
  w_flame: 'w_flame',
  w_plasma: 'w_plasma',
  w_knife: 'w_knife',
  w_baton: 'w_baton',
  w_crowbar: 'w_crowbar',
  w_prod: 'w_prod',
  w_bong: 'w_bong',
  w_smoke: 'w_smoke',
  w_lam: 'w_lam',
  w_gasnade: 'w_gasnade',
  w_empnade: 'w_empnade',
  w_scramnade: 'w_scramnade',
  lockpick: 'w_lockpick',
  multitool: 'w_multitool',
  medkit: 'w_medkit',
  biocell: 'w_biocell',
};

function preloadCodexWeapons() {
  if (typeof Image === 'undefined') return;
  const keys = (typeof DX3D_WEAPONS !== 'undefined' && DX3D_WEAPONS)
    ? Object.keys(DX3D_WEAPONS)
    : [...new Set(Object.values(ITEM_TO_CODEX))];
  for (const k of keys) {
    if (WPN_IMG[k]) continue;
    const im = new Image();
    im.src = 'spr/' + k + '.png';
    WPN_IMG[k] = im;
  }
}

function makeViewCanvas(draw) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const r = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  const p = (col, pts) => { x.fillStyle = col; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fill(); };
  const e = (col, cx, cy, rx, ry) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill(); };
  const l = (col, w, pts) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); };
  // Carl's dark trenchcoat sleeve + teal-green alien hand gripping at cuff (lower-right)
  const hand = (hx = 84, hy = 94, open = false) => {
    // Trenchcoat cuff
    p('#161a26', [hx - 6, 128, hx + 26, 128, hx + 32, hy + 10, hx - 2, hy + 14]);
    p('#2a3248', [hx - 6, 128, hx + 4, 128, hx + 6, hy + 13, hx - 2, hy + 14]);
    r('#c8a840', hx + 18, hy + 18, 4, 4); // brass cuff button
    // Teal alien wrist & palm
    e('#3ca688', hx + 10, hy + 6, 15, 13);
    e('#5ac8a8', hx + 8, hy + 3, 13, 11);
    e('#7ee4c4', hx + 4, hy, 7, 5);
    if (open) {
      for (let i = 0; i < 4; i++) {
        r('#4ab898', hx - 6 + i * 6, hy - 14 + i * 2, 5, 16);
        r('#7ee4c4', hx - 6 + i * 6, hy - 14 + i * 2, 2, 12);
      }
    } else {
      // Gripping fingers
      r('#2c886c', hx - 4, hy - 2, 16, 12);
      for (let i = 0; i < 3; i++) {
        r('#5ac8a8', hx - 3, hy - 1 + i * 4, 13, 3);
        r('#7ee4c4', hx - 3, hy - 1 + i * 4, 6, 1);
      }
      e('#5ac8a8', hx + 12, hy - 6, 6, 4); // thumb
    }
  };
  draw({ x, r, p, e, l, hand });
  c.viewmodel = true;
  return c;
}

function weaponViewArt(it) {
  preloadCodexWeapons();
  const id = it ? it.id : 'fists';
  const ck = ITEM_TO_CODEX[id];
  if (ck && WPN_IMG[ck] && WPN_IMG[ck].complete && WPN_IMG[ck].naturalWidth) {
    return WPN_IMG[ck];
  }
  if (WPN_VIEW[id]) return WPN_VIEW[id];
  const make = {
    fists: ({ hand, p, r }) => {
      hand(84, 90, true);
      p('#161a26', [68, 128, 108, 128, 114, 100, 74, 104]);
      r('#2a3248', 74, 104, 8, 24);
    },
    w_pistol: ({ p, r, hand }) => {
      p('#181a22', [66, 70, 96, 70, 102, 110, 76, 112]); // grip
      p('#2c303c', [36, 42, 98, 44, 100, 74, 38, 68]);   // slide
      p('#545a6e', [36, 42, 98, 44, 98, 52, 36, 50]);    // top bevel
      p('#7c8498', [38, 44, 92, 46, 92, 48, 38, 46]);    // highlight
      r('#101218', 36, 52, 8, 12);                       // muzzle bore
      r('#ffd040', 42, 40, 4, 4);                        // front sight
      r('#ffd040', 90, 41, 4, 4);                        // rear sight
      r('#12141a', 60, 68, 18, 12);                      // trigger guard
      r('#c8c8d4', 52, 54, 16, 4);                       // ejection port
      hand(80, 92);
    },
    w_spistol: ({ p, r, hand }) => {
      p('#12141a', [68, 70, 96, 70, 102, 112, 76, 112]);
      p('#1e222c', [44, 44, 98, 46, 100, 72, 46, 68]);
      p('#3a4254', [44, 44, 98, 46, 98, 52, 44, 50]);
      // Integrated silencer tube
      p('#141820', [8, 42, 48, 44, 48, 60, 8, 58]);
      p('#303846', [8, 42, 48, 44, 48, 48, 8, 46]);
      r('#40ff88', 88, 42, 4, 3);                        // tritium night sight
      r('#40ff88', 42, 41, 4, 3);
      hand(82, 92);
    },
    w_xbow: ({ p, r, l, hand }) => {
      p('#3a2c1e', [46, 56, 96, 58, 98, 76, 48, 72]);    // stock
      p('#5a4630', [46, 56, 96, 58, 96, 63, 46, 61]);
      // Crossbow prod arms
      p('#2c323c', [16, 46, 52, 52, 50, 60, 14, 54]);
      p('#2c323c', [52, 52, 96, 36, 98, 44, 54, 60]);
      l('#c8d4e0', 2, [16, 50, 66, 60, 96, 40]);         // bowstring
      // Tranq dart loaded
      l('#50ff90', 3, [26, 42, 62, 58]);
      r('#ffffff', 24, 40, 4, 4);
      hand(80, 90);
    },
    w_rifle: ({ p, r, hand }) => {
      p('#222820', [12, 46, 108, 50, 112, 82, 16, 70]);  // receiver
      p('#3a4434', [12, 46, 108, 50, 108, 60, 12, 56]);
      p('#54624c', [18, 47, 102, 51, 102, 54, 18, 50]);
      p('#181c18', [4, 52, 20, 52, 20, 60, 4, 60]);      // barrel + flash hider
      p('#1c201a', [52, 72, 68, 74, 64, 108, 48, 104]);  // curved mag
      p('#262c24', [24, 64, 48, 66, 48, 76, 24, 72]);    // underbarrel 20mm launcher
      r('#30ff80', 76, 44, 12, 6);                       // tactical reflex rail
      hand(84, 92);
    },
    w_shotgun: ({ p, r, hand }) => {
      p('#5a381e', [64, 68, 114, 80, 116, 116, 68, 96]); // wooden stock
      p('#7c5230', [66, 68, 112, 80, 112, 88, 66, 76]);
      p('#2a2e38', [14, 44, 78, 58, 76, 76, 12, 62]);    // twin barrels
      p('#4e5668', [14, 44, 78, 58, 78, 64, 14, 50]);
      p('#6e4828', [24, 60, 58, 68, 56, 78, 22, 70]);    // pump forend
      r('#d83030', 70, 54, 6, 4);                        // brass bead
      hand(82, 92);
    },
    w_sniper: ({ p, r, hand }) => {
      p('#2a2822', [8, 50, 112, 60, 114, 88, 10, 68]);   // long rifle frame
      p('#444034', [8, 50, 112, 60, 112, 67, 8, 57]);
      p('#14161a', [38, 32, 92, 38, 92, 52, 38, 46]);    // scope tube
      p('#343a48', [38, 32, 92, 38, 92, 42, 38, 36]);
      r('#40d8ff', 40, 35, 6, 9);                        // scope lens glint
      r('#101216', 2, 52, 12, 8);                        // muzzle brake
      hand(84, 94);
    },
    w_gep: ({ p, r, e, hand }) => {
      p('#2c3a24', [4, 24, 118, 40, 118, 96, 4, 78]);    // huge green tube
      p('#4a5e3c', [4, 24, 118, 40, 118, 56, 4, 40]);
      p('#6e865a', [8, 28, 112, 42, 112, 47, 8, 33]);
      e('#101410', 10, 52, 10, 26);                      // launch mouth
      r('#e0c020', 46, 52, 26, 6);                       // hazard stripe
      r('#ff3030', 80, 34, 12, 10);                      // targeting optic
      r('#40ff90', 82, 36, 8, 6);
      hand(86, 98);
    },
    w_law: ({ p, r, hand }) => {
      p('#3e4c26', [6, 34, 116, 48, 116, 82, 6, 68]);
      p('#64783e', [6, 34, 116, 48, 116, 58, 6, 44]);
      r('#ffd040', 30, 50, 44, 5);
      r('#1a1c18', 6, 34, 12, 34);
      hand(86, 94);
    },
    w_flame: ({ p, r, e, hand }) => {
      p('#44382c', [14, 46, 106, 56, 108, 86, 16, 74]);
      p('#685644', [14, 46, 106, 56, 106, 64, 14, 54]);
      e('#a82818', 64, 86, 22, 16);                      // napalm tank
      e('#d84428', 60, 82, 12, 8);
      r('#ff9020', 8, 50, 10, 10);                       // pilot flame
      r('#fff480', 10, 52, 6, 6);
      hand(86, 94);
    },
    w_plasma: ({ p, r, hand }) => {
      p('#282c44', [10, 38, 112, 48, 114, 90, 12, 76]);
      p('#444c72', [10, 38, 112, 48, 112, 58, 10, 48]);
      // Glowing cyan plasma coils
      for (let i = 0; i < 4; i++) {
        r('#20b8ff', 24 + i * 16, 48 + i * 1.5, 10, 18);
        r('#b0ffff', 26 + i * 16, 50 + i * 1.5, 6, 14);
      }
      hand(86, 94);
    },
    w_knife: ({ p, r, hand }) => {
      p('#8892a0', [30, 16, 74, 70, 62, 80, 26, 28]);    // blade
      p('#d8e4f0', [30, 16, 74, 70, 69, 74, 28, 22]);    // bright edge
      p('#222024', [60, 76, 82, 66, 96, 96, 74, 106]);   // handle
      r('#5a5e68', 58, 70, 24, 6);                       // guard
      hand(80, 92);
    },
    w_baton: ({ p, r, hand }) => {
      p('#1a1c24', [24, 14, 38, 10, 84, 90, 70, 96]);
      p('#444a5c', [26, 14, 33, 12, 77, 90, 70, 93]);
      r('#ffd040', 46, 48, 12, 4);                       // FATCO band
      hand(78, 92);
    },
    w_crowbar: ({ p, l, hand }) => {
      l('#b82020', 11, [78, 96, 36, 28, 22, 34]);
      l('#e84848', 4, [76, 94, 36, 26, 23, 32]);
      p('#888e98', [14, 32, 28, 24, 26, 40]);            // steel claw tip
      hand(78, 94);
    },
    w_prod: ({ p, r, l, hand }) => {
      p('#2a3044', [40, 36, 60, 28, 90, 94, 70, 102]);
      p('#4a5474', [42, 36, 52, 32, 80, 94, 70, 98]);
      l('#40b8ff', 4, [42, 34, 30, 14]);                 // twin electric prongs
      l('#40b8ff', 4, [56, 28, 44, 8]);
      l('#d0ffff', 2, [30, 14, 37, 18, 44, 8]);          // electric arc!
      r('#40ff90', 60, 56, 8, 5);
      hand(78, 94);
    },
    w_bong: ({ p, e, r, hand }) => {
      // THE DRAGON'S BONG: glowing emerald crystalline blade-bong!
      e('#1a7048', 74, 82, 20, 18);                      // glass chamber base
      e('#38c880', 72, 80, 16, 14);
      e('#b0ffe0', 66, 74, 6, 5);
      p('#249860', [24, 6, 44, 4, 78, 72, 58, 78]);      // crystalline neck/blade
      p('#60ffa8', [24, 6, 34, 5, 68, 74, 58, 78]);      // razor luminous edge
      p('#e8fff4', [26, 8, 30, 7, 62, 72, 59, 73]);
      r('#28a068', 42, 62, 16, 8);                       // downstem bowl
      r('#d0ffe8', 22, 4, 24, 5);                        // mouthpiece rim
      hand(78, 94);
    },
    w_smoke: ({ p, e, r, hand }) => {
      p('#2c5830', [22, 42, 98, 54, 96, 84, 20, 72]);    // leaf-blower tube
      p('#48884c', [22, 42, 98, 54, 98, 62, 22, 50]);
      e('#38a060', 66, 42, 14, 14);                      // mounted glass bowl
      r('#ff7020', 62, 30, 8, 6);                        // glowing ember
      e('rgba(190,235,200,0.65)', 18, 46, 12, 12);       // smoke puff
      e('rgba(210,245,215,0.45)', 10, 34, 10, 9);
      hand(82, 92);
    },
    w_lam: ({ p, r, hand }) => {
      p('#3a4234', [52, 42, 92, 42, 94, 88, 50, 88]);
      p('#54604c', [54, 44, 90, 44, 90, 52, 54, 52]);
      r('#ff3030', 60, 56, 8, 6); r('#30ff60', 76, 56, 8, 6);
      hand(78, 92);
    },
    w_gasnade: ({ e, r, hand }) => {
      e('#4a6e32', 74, 66, 16, 20); e('#72a050', 69, 60, 7, 12);
      r('#9098a0', 68, 40, 12, 10); r('#e0d040', 60, 62, 28, 6);
      hand(78, 92);
    },
    w_empnade: ({ e, r, hand }) => {
      e('#284898', 74, 66, 16, 20); e('#5088e0', 69, 60, 7, 12);
      r('#80f0ff', 60, 62, 28, 5); r('#9098a0', 68, 40, 12, 10);
      hand(78, 92);
    },
    w_scramnade: ({ e, r, hand }) => {
      e('#6a2898', 74, 66, 16, 20); e('#a450e0', 69, 60, 7, 12);
      r('#ff80ff', 60, 62, 28, 5); r('#9098a0', 68, 40, 12, 10);
      hand(78, 92);
    },
    lockpick: ({ l, r, hand }) => {
      l('#c8d4e0', 3, [76, 86, 36, 38, 28, 44]);
      l('#9aa4b4', 3, [82, 88, 52, 34, 46, 30]);
      r('#5a4630', 66, 78, 18, 16);
      hand(80, 94);
    },
    multitool: ({ p, r, l, hand }) => {
      p('#b82820', [54, 46, 92, 50, 94, 90, 52, 86]);
      p('#e04438', [54, 46, 92, 50, 92, 58, 54, 54]);
      r('#102014', 60, 58, 24, 12);
      r('#50ff80', 62, 62, 16, 4);
      l('#d8e0e8', 3, [64, 46, 42, 24]);
      l('#ffd040', 3, [76, 48, 58, 20]);
      hand(80, 94);
    },
    medkit: ({ r, hand }) => {
      r('#dce4ec', 48, 48, 46, 38); r('#ffffff', 48, 48, 46, 6);
      r('#d82028', 66, 56, 10, 22); r('#d82028', 60, 62, 22, 10);
      hand(80, 94);
    },
    biocell: ({ r, hand }) => {
      r('#223450', 58, 42, 28, 44); r('#40e8ff', 62, 48, 20, 32);
      r('#c0ffff', 64, 50, 6, 28); r('#a0a8b4', 64, 34, 16, 8);
      hand(80, 94);
    },
  };
  const fn = make[id] || (({ r, hand }) => {
    // Generic held consumable/item using its DX icon!
    const ic = typeof iconOf === 'function' ? iconOf(id) : null;
    if (ic) {
      const cv = bufToCanvas(ic);
      if (cv) {
        hand(80, 94);
        return;
      }
    }
    r('#607088', 58, 52, 26, 26);
    hand(80, 94);
  });
  const c = makeViewCanvas(ctx => {
    if (!make[id] && typeof iconOf === 'function') {
      const ic = iconOf(id), cv = bufToCanvas(ic);
      if (cv) {
        ctx.x.imageSmoothingEnabled = false;
        ctx.x.drawImage(cv, 44, 46, 52, 34);
        ctx.hand(80, 94);
        return;
      }
    }
    fn(ctx);
  });
  return WPN_VIEW[id] = c;
}

preloadCodexWeapons();
