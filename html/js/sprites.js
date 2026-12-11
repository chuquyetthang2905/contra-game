/* ============================================================
   PIXEL MAYHEM – 32-BIT INSPIRED PIXEL ART SPRITE ATLAS
   4 Totally Distinct Character Silhouettes + 4 Weapons + 7 Enemies + 4 Giant Bosses
   ============================================================ */

window.PMSprites = (() => {
  const DATA = window.PM_DATA;
  const cache = new Map();

  function makeGridCanvas(grid, pal, scale = 3) {
    const h = grid.length;
    const w = grid[0].length;
    const c = document.createElement("canvas");
    c.width = w * scale;
    c.height = h * scale;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        const col = pal[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return c;
  }

  // 1) THE SKINNY GIANT: Tall & Lanky (12x20!)
  const SKINNY_FRAMES = {
    idle: [
      "....HHHH....",
      "...HHHHHH...",
      "...HSSSSH...",
      "...HSEwSH...",
      "...HSSSSH...",
      "....BBBB....",
      "...SBBBBS...",
      "...SBBBBS...",
      "....BBBB....",
      "....PPPP....",
      "....P..P....",
      "....P..P....",
      "....P..P....",
      "....P..P....",
      "....P..P....",
      "...PP..PP...",
      "..KKK..KKK..",
      "..KKK..KKK.."
    ],
    run: [
      "....HHHH....",
      "...HHHHHH...",
      "...HSSSSH...",
      "...HSEwSH...",
      "...HSSSSH...",
      "...SBBBB....",
      "..SSBBBBS...",
      "....BBBBS...",
      "....PPPP....",
      "...PP..PP...",
      "..PP....PP..",
      ".PP......PP.",
      ".PP.......PP",
      "KKK......KKK",
      "KKK......KKK",
      "............",
      "............",
      "............"
    ],
    jump: [
      "....HHHH....",
      "...HHHHHH...",
      "...HSSSSH...",
      "...HSEwSH...",
      "..SSBBBBSS..",
      ".S..BBBB..S.",
      "....BBBB....",
      "....PPPP....",
      "...PP..PP...",
      "..PP....PP..",
      "..KKK..KKK..",
      "..KKK..KKK..",
      "............",
      "............",
      "............",
      "............",
      "............",
      "............"
    ]
  };

  // 2) BIG BELLY: Huge Wide Chubby Tank (16x15!)
  const BELLY_FRAMES = {
    idle: [
      ".....HHHHHH.....",
      "....HHHHHHHH....",
      "....HSSSSSSH....",
      "....HSEwWESH....",
      "....HSSSSSSH....",
      "..BBBBBBBBBBBB..",
      ".SBBBBBBBBBBBBS.",
      "SSBBBBBBBBBBBBSS",
      "SSBBBBBBBBBBBBSS",
      ".SBBBBBBBBBBBBS.",
      "..PPPPPPPPPPPP..",
      "...PPP....PPP...",
      "...PPP....PPP...",
      "..KKKK....KKKK..",
      "..KKKK....KKKK.."
    ],
    run: [
      ".....HHHHHH.....",
      "....HHHHHHHH....",
      "....HSSSSSSH....",
      "....HSEwWESH....",
      "....HSSSSSSH....",
      "..BBBBBBBBBBBB..",
      "SSBBBBBBBBBBBBSS",
      "SSBBBBBBBBBBBBSS",
      ".SBBBBBBBBBBBBS.",
      "..PPPPPPPPPPPP..",
      "..PPP......PPP..",
      ".KKKK......PPP..",
      ".KKKK.....KKKK..",
      "..........KKKK..",
      "................"
    ],
    jump: [
      ".....HHHHHH.....",
      "....HHHHHHHH....",
      "....HSSSSSSH....",
      "....HSEwWESH....",
      ".SSBBBBBBBBBBSS.",
      "SSBBBBBBBBBBBBSS",
      "SSBBBBBBBBBBBBSS",
      ".SBBBBBBBBBBBBS.",
      "..PPPPPPPPPPPP..",
      "..KKK......KKK..",
      "..KKK......KKK..",
      "................",
      "................",
      "................",
      "................"
    ]
  };

  // 3) LITTLE TROUBLEMAKER: Small Body + Oversized Mischievous Head (12x12!)
  const KID_FRAMES = {
    idle: [
      "..HHHHHHHH..",
      ".HHHHHHHHHH.",
      ".HSSSSSSSSh.",
      ".HSEEwwEESH.",
      ".HSSSMMMSSH.",
      "..HSSSSSSH..",
      "...BBBBBB...",
      "..SBBBBBBS..",
      "...PPPPPP...",
      "...PP..PP...",
      "..KKK..KKK..",
      "............"
    ],
    run: [
      "..HHHHHHHH..",
      ".HHHHHHHHHH.",
      ".HSSSSSSSSh.",
      ".HSEEwwEESH.",
      ".HSSSMMMSSH.",
      "..HSSSSSSH..",
      "..SBBBBBB...",
      "...BBBBBBS..",
      "..PP....PP..",
      ".KKK....KKK.",
      "............",
      "............"
    ],
    jump: [
      "..HHHHHHHH..",
      ".HHHHHHHHHH.",
      ".HSSSSSSSSh.",
      ".HSEEwwEESH.",
      ".HSSSMMMSSH.",
      ".SSBBBBBBSS.",
      "...PPPPPP...",
      "..KKK..KKK..",
      "............",
      "............",
      "............",
      "............"
    ]
  };

  // 4) MISS BADASS: Stylish Confident Fighter (12x15!)
  const BADASS_FRAMES = {
    idle: [
      "..HHHHHHHH..",
      ".HHHHHHHHHH.",
      ".HHSSSSSSHH.",
      ".HHSEwWESHH.",
      ".HHSSSSSSHH.",
      ".H..BBBB..H.",
      "...SBBBBS...",
      "...SBBBBS...",
      "....BBBB....",
      "...PPPPPP...",
      "...PP..PP...",
      "...PP..PP...",
      "...PP..PP...",
      "..KKK..KKK..",
      "............"
    ],
    run: [
      "..HHHHHHHH..",
      ".HHHHHHHHHH.",
      ".HHSSSSSSHH.",
      ".HHSEwWESHH.",
      ".HHSSSSSSHH.",
      "H..SBBBB....",
      "...SBBBBS...",
      "....BBBB....",
      "...PPPPPP...",
      "..PP....PP..",
      ".PP......PP.",
      ".KKK....KKK.",
      "............",
      "............",
      "............"
    ],
    jump: [
      "..HHHHHHHH..",
      ".HHHHHHHHHH.",
      ".HHSSSSSSHH.",
      ".HHSEwWESHH.",
      "HH.SBBBB.SHH",
      "....BBBB....",
      "...PPPPPP...",
      "..PP....PP..",
      "..KKK..KKK..",
      "............",
      "............",
      "............",
      "............",
      "............",
      "............"
    ]
  };

  const CHAR_GRIDS = {
    skinny: SKINNY_FRAMES,
    belly: BELLY_FRAMES,
    kid: KID_FRAMES,
    badass: BADASS_FRAMES
  };

  // Enemies & Props
  const ENEMY_GRID = [
    "...AAAA...",
    "..AAAAAA..",
    ".AAVEVVAA.",
    ".AAVVVVAA.",
    "..BBBBBB..",
    ".ABBBBBBA.",
    "..BBBBBB..",
    "..BB..BB..",
    ".KK....KK."
  ];

  const DRONE_GRID = [
    "..CCCCCC..",
    ".CWWWWWWC.",
    "CWWRRRRWWC",
    ".CWWWWWWC.",
    "..CC..CC..",
    ".R......R."
  ];

  const BOSS_GRID = [
    "....YYYYYYYY....",
    "...YYGGGGGGYY...",
    "..GGGGGGGGGGGG..",
    "..GGSSSSSSSSGG..",
    "..GGSRRSSRRSSG..",
    "..GGSWWSSWWSSG..",
    "..GGSSSSSSSSGG..",
    ".BBBBBBBBBBBBBB.",
    "BBBBBBCCCCBBBBBB",
    "BBGBBBCCCCBBBGGB",
    "BBGBBBCCCCBBBGGB",
    ".BBBBBBBBBBBBBB.",
    "..BBBBBBBBBBBB..",
    "...BBBB..BBBB...",
    "..KKKK....KKKK..",
    "................"
  ];

  const CRATE_GRID = [
    "BBBBBBBBBB",
    "BYYYYYYYYB",
    "BYBYYYYBYB",
    "BYYBYYBYYB",
    "BYYYBBYYYB",
    "BYYBYYBYYB",
    "BYBYYYYBYB",
    "BYYYYYYYYB",
    "BBBBBBBBBB"
  ];

  const BARREL_GRID = [
    "..RRRRRR..",
    ".RYYYYYYR.",
    ".RRRRRRRR.",
    ".RWWWWWRR.",
    ".RWRRRWRR.",
    ".RWWWWWRR.",
    ".RRRRRRRR.",
    ".RYYYYYYR.",
    "..RRRRRR.."
  ];

  function getCharSprite(charId, skinId = "default", pose = "idle") {
    const key = `ch_${charId}_${skinId}_${pose}`;
    if (!cache.has(key)) {
      const ch = DATA.CHARACTERS.find((c) => c.id === charId) || DATA.CHARACTERS[0];
      const sk = ch.skins.find((s) => s.id === skinId) || ch.skins[0];
      const frames = CHAR_GRIDS[charId] || SKINNY_FRAMES;
      const grid = frames[pose] || frames.idle;
      const pal = {
        H: sk.hair, h: sk.hair, S: "#ffd9c0", E: "#111827", w: "#ffffff", W: "#ffffff",
        M: "#ef4444", B: sk.body, P: sk.pants, K: sk.boots
      };
      cache.set(key, makeGridCanvas(grid, pal, 3));
    }
    return cache.get(key);
  }

  function initStatic() {
    // 7 Enemy Archetypes
    Object.keys(DATA.ENEMY_ARCHETYPES).forEach((id) => {
      const e = DATA.ENEMY_ARCHETYPES[id];
      if (e.flying) {
        cache.set(`en_${id}`, makeGridCanvas(DRONE_GRID, { C: e.color, W: "#1e293b", R: "#ff2a55" }, 3));
      } else {
        const scale = id === "heavy" || id === "spawner" ? 4 : 3;
        cache.set(`en_${id}`, makeGridCanvas(ENEMY_GRID, { A: e.color, V: "#0f172a", E: "#ffe600", B: "#334155", K: "#0f172a" }, scale));
      }
    });

    // 4 Giant World Bosses (scale 5 -> 80x80!)
    cache.set("boss_pharaoh", makeGridCanvas(BOSS_GRID, {
      Y: "#ffe600", G: "#d97706", S: "#fde68a", R: "#00f5ff", W: "#ffffff", B: "#1e3a8a", C: "#ffe600", K: "#92400e"
    }, 5));
    cache.set("boss_inferno", makeGridCanvas(BOSS_GRID, {
      Y: "#ffe600", G: "#dc2626", S: "#fb923c", R: "#ffe600", W: "#ffffff", B: "#450a0a", C: "#ff7a00", K: "#7f1d1d"
    }, 5));
    cache.set("boss_jungle_beast", makeGridCanvas(BOSS_GRID, {
      Y: "#c084fc", G: "#16a34a", S: "#86efac", R: "#ff2bd6", W: "#ffe600", B: "#14532d", C: "#22ff88", K: "#3f2e1d"
    }, 5));
    cache.set("boss_warlord", makeGridCanvas(BOSS_GRID, {
      Y: "#00f5ff", G: "#475569", S: "#cbd5e1", R: "#ff2a55", W: "#ffffff", B: "#1e293b", C: "#ef4444", K: "#0f172a"
    }, 5));

    // Destructible Crates & Explosive Barrels
    cache.set("prop_crate", makeGridCanvas(CRATE_GRID, { B: "#78350f", Y: "#d97706" }, 3));
    cache.set("prop_barrel", makeGridCanvas(BARREL_GRID, { R: "#dc2626", Y: "#ffe600", W: "#ffffff" }, 3));
  }

  initStatic();

  return {
    get(key) { return cache.get(key); },
    getCharSprite,
    getCharDataURL(charId, skinId = "default", pose = "idle") {
      const c = getCharSprite(charId, skinId, pose);
      return c ? c.toDataURL() : "";
    },
    getDataURL(key) {
      const c = cache.get(key);
      return c ? c.toDataURL() : "";
    }
  };
})();
