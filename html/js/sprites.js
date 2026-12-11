/* ============================================================
   PIXEL MAYHEM – METAL-SLUG INSPIRED 32-BIT PIXEL ART ATLAS
   Outlined & Shaded Sprites: 4 Distinct Heroes (Multi-Frame),
   4 Detailed Weapons, 7 Animated Enemies, 4 Giant Bosses, Pickups
   ============================================================ */

window.PMSprites = (() => {
  const DATA = window.PM_DATA;
  const cache = new Map();

  function renderGrid(grid, pal, scale = 3) {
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

  // Color shading helper for 32-bit pixel depth (outline O = #14110f, highlight, base, shadow)
  function makeHeroPal(sk) {
    return {
      O: "#14110f", // Crisp dark pixel outline
      H: sk.hair,
      h: "#fef08a", // Hair highlight
      S: "#f8c9a4", // Skin base
      s: "#d99b72", // Skin shadow
      E: "#111827", // Eye
      W: "#ffffff", // White highlight / sclera
      M: "#dc2626", // Red bandana / mouth / accent
      B: sk.body,   // Shirt / Jacket
      b: "#1f2937", // Tactical vest / trim / shadow
      P: sk.pants,  // Pants
      G: "#f59e0b", // Belt buckle / gold detail
      K: sk.boots,  // Boots
      C: "#38bdf8"  // Goggles / visor
    };
  }

  // ------------------------------------------------------------
  // 1) THE SKINNY GIANT — Ultra-tall, lanky, bandana + goggles + giant boots (14x22)
  // ------------------------------------------------------------
  const SKINNY = {
    idle: [
      "....OOOOOO....",
      "...OHHHHHHO...",
      "..OMMMMMMMMO..",
      "..OHCCWWCCHO..",
      "...OSSSSSSO...",
      "...OSsEEsSO...",
      "....OSSSSO....",
      "...OOBBBBOO...",
      "..OSOBGBBOSO..",
      "..OSOBBBBOsO..",
      "..OSOBBBBOsO..",
      "...OOGGGGOO...",
      "....OPPPPO....",
      "....OPOOPO....",
      "....OPOOPO....",
      "....OPOOPO....",
      "....OPOOPO....",
      "....OPOOPO....",
      "...OPO..OPO...",
      "..OKKKOOKKKO..",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO.."
    ],
    run1: [
      "....OOOOOO....",
      "...OHHHHHHO...",
      "..OMMMMMMMMO..",
      "..OHCCWWCCHO..",
      "...OSSSSSSO...",
      "...OSsEEsSO...",
      "...OOBBBBOO...",
      "..OSOBGBBOSO..",
      ".OSOOBBBBO.SO.",
      "...OOGGGGOO...",
      "....OPPPPO....",
      "...OPO..OPO...",
      "..OPO....OPO..",
      ".OPO......OPO.",
      "OKKKO....OKKKO",
      "OKKKO....OKKKO",
      "OOOOO....OOOOO",
      "..............",
      "..............",
      "..............",
      "..............",
      ".............."
    ],
    run2: [
      "....OOOOOO....",
      "...OHHHHHHO...",
      "..OMMMMMMMMO..",
      "..OHCCWWCCHO..",
      "...OSSSSSSO...",
      "...OSsEEsSO...",
      "...OOBBBBOO...",
      "...SOBGBBOS...",
      "....OBBBBO....",
      "...OOGGGGOO...",
      "....OPPPPO....",
      "...OPO..OPO...",
      "...OPO..OPO...",
      "..OKKKO.OPO...",
      "..OOOOOOKKKO..",
      ".......OOOOO..",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      ".............."
    ],
    jump: [
      "....OOOOOO....",
      "...OHHHHHHO...",
      "..OMMMMMMMMO..",
      "..OHCCWWCCHO..",
      "..OS.OSSO.SO..",
      ".OSOOBBBBOsO..",
      "..OOOBGBBOOO..",
      "....OOGGOO....",
      "...OPO..OPO...",
      "..OPO....OPO..",
      ".OKKKO..OKKKO.",
      ".OOOOO..OOOOO.",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      ".............."
    ],
    shoot: [
      "....OOOOOO....",
      "...OHHHHHHO...",
      "..OMMMMMMMMO..",
      "..OHCCWWCCHO..",
      "...OSSSSSSO...",
      "...OSsEEsSO...",
      "...OOBBBBOO...",
      "..OSOBGBBSSO..",
      "..OOOBBBBOOO..",
      "...OOGGGGOO...",
      "....OPPPPO....",
      "...OPO..OPO...",
      "...OPO..OPO...",
      "...OPO..OPO...",
      "...OPO..OPO...",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO..",
      "..............",
      "..............",
      "..............",
      "..............",
      ".............."
    ]
  };

  // ------------------------------------------------------------
  // 2) BIG BELLY — Huge barrel-chested commando with ammo belt & bouncing belly (18x17)
  // ------------------------------------------------------------
  const BELLY = {
    idle: [
      ".....OOOOOOOO.....",
      "....OHHHHHHHHO....",
      "...OMMMMMMMMMMO...",
      "....OSSSSSSSSO....",
      "....OSEWOOEWSSO...",
      "....OSSsMMsSSO....",
      "..OOBBBBBBBBBBOO..",
      ".OSOBBGGGGGGGBOSO.",
      "OSOBBBBBBBBBBBBOSO",
      "OSOBBBbBBBBbBBBOSO",
      ".OOBBBBBBBBBBBBOO.",
      "..OOGGGGGGGGGGOO..",
      "...OPPPPOOPPPPO...",
      "...OPPPPOOPPPPO...",
      "..OKKKKOOOKKKKO...",
      "..OKKKKOOOKKKKO...",
      "..OOOOOOOOOOOOO..."
    ],
    run1: [
      ".....OOOOOOOO.....",
      "....OHHHHHHHHO....",
      "...OMMMMMMMMMMO...",
      "....OSSSSSSSSO....",
      "....OSEWOOEWSSO...",
      "..OOBBBBBBBBBBOO..",
      "OSOBBBGGGGGGGBBOSO",
      "OSOBBBBBBBBBBBBOSO",
      "OSOBBBbBBBBbBBBOSO",
      ".OOBBBBBBBBBBBBOO.",
      "..OOGGGGGGGGGGOO..",
      "..OPPPPO..OPPPPO..",
      ".OKKKKO....OPPPPO.",
      ".OOOOOO...OKKKKO..",
      "..........OOOOOO..",
      "..................",
      ".................."
    ],
    run2: [
      ".....OOOOOOOO.....",
      "....OHHHHHHHHO....",
      "...OMMMMMMMMMMO...",
      "....OSSSSSSSSO....",
      "....OSEWOOEWSSO...",
      "..OOBBBBBBBBBBOO..",
      ".OSOBBGGGGGGGBOSO.",
      "OSOBBBBBBBBBBBBOSO",
      "OSOBBBbBBBBbBBBOSO",
      ".OOBBBBBBBBBBBBOO.",
      "..OOGGGGGGGGGGOO..",
      "...OPPPPOOPPPPO...",
      "..OKKKKO..OKKKKO..",
      "..OOOOOO..OOOOOO..",
      "..................",
      "..................",
      ".................."
    ],
    jump: [
      ".....OOOOOOOO.....",
      "....OHHHHHHHHO....",
      "...OMMMMMMMMMMO...",
      "....OSSSSSSSSO....",
      ".OS.OSEWOOEWSS.SO.",
      "OSOBBBGGGGGGGBBOSO",
      "OSOBBBBBBBBBBBBOSO",
      ".OOBBBBBBBBBBBBOO.",
      "..OOGGGGGGGGGGOO..",
      "..OKKKKO..OKKKKO..",
      "..OOOOOO..OOOOOO..",
      "..................",
      "..................",
      "..................",
      "..................",
      "..................",
      ".................."
    ],
    shoot: [
      ".....OOOOOOOO.....",
      "....OHHHHHHHHO....",
      "...OMMMMMMMMMMO...",
      "....OSSSSSSSSO....",
      "....OSEWOOEWSSO...",
      "..OOBBBBBBBBBBOO..",
      ".OSOBBGGGGGGGBSSSO",
      "OSOBBBBBBBBBBBBOOO",
      ".OOBBBBBBBBBBBBOO.",
      "..OOGGGGGGGGGGOO..",
      "...OPPPPOOPPPPO...",
      "..OKKKKOOOKKKKO...",
      "..OOOOOOOOOOOOO...",
      "..................",
      "..................",
      "..................",
      ".................."
    ]
  };

  // ------------------------------------------------------------
  // 3) LITTLE TROUBLEMAKER — Tiny body + huge mischievous head + backwards cap (14x14)
  // ------------------------------------------------------------
  const KID = {
    idle: [
      "..OOOOOOOOOO..",
      ".OMMMMMMMMMMO.",
      "OMMMHHHHHHHHMO",
      ".OHSSSSSSSSHO.",
      ".OHSEWOOEWSHO.",
      ".OHSSWWWWSSHO.",
      "..OSSSSSSSSO..",
      "...OOBBBBOO...",
      "..OSOBGBBOSO..",
      "...OOPPPPOO...",
      "...OPO..OPO...",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO..",
      ".............."
    ],
    run1: [
      "..OOOOOOOOOO..",
      ".OMMMMMMMMMMO.",
      "OMMMHHHHHHHHMO",
      ".OHSSSSSSSSHO.",
      ".OHSEWOOEWSHO.",
      ".OHSSWWWWSSHO.",
      "..OSSSSSSSSO..",
      "..OSOBBBBOO...",
      "...OOBGBBOSO..",
      "..OPO....OPO..",
      ".OKKKO..OKKKO.",
      ".OOOOO..OOOOO.",
      "..............",
      ".............."
    ],
    run2: [
      "..OOOOOOOOOO..",
      ".OMMMMMMMMMMO.",
      "OMMMHHHHHHHHMO",
      ".OHSSSSSSSSHO.",
      ".OHSEWOOEWSHO.",
      ".OHSSWWWWSSHO.",
      "..OSSSSSSSSO..",
      "...OOBBBBOSO..",
      "..OSOBGBBOO...",
      "...OPO..OPO...",
      "..OKKKO.OKKKO.",
      "..OOOOO.OOOOO.",
      "..............",
      ".............."
    ],
    jump: [
      "..OOOOOOOOOO..",
      ".OMMMMMMMMMMO.",
      "OMMMHHHHHHHHMO",
      ".OHSSSSSSSSHO.",
      ".OHSEWOOEWSHO.",
      ".OHSSWWWWSSHO.",
      ".OSOOBBBBOOSO.",
      "..OOOBGBBOOO..",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO..",
      "..............",
      "..............",
      "..............",
      ".............."
    ],
    shoot: [
      "..OOOOOOOOOO..",
      ".OMMMMMMMMMMO.",
      "OMMMHHHHHHHHMO",
      ".OHSSSSSSSSHO.",
      ".OHSEWOOEWSHO.",
      ".OHSSWWWWSSHO.",
      "..OSSSSSSSSO..",
      "...OOBBBBSSO..",
      "..OSOBGBBOOO..",
      "...OPO..OPO...",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO..",
      "..............",
      ".............."
    ]
  };

  // ------------------------------------------------------------
  // 4) MISS BADASS — Stylish tactical jacket, flowing ponytail, sunglasses (14x17)
  // ------------------------------------------------------------
  const BADASS = {
    idle: [
      "...OOOOOOOO...",
      "..OHHHHHHHHO..",
      ".OHHSSSSSSHHO.",
      ".OHSCCCCCCSHO.",
      ".OHHSSSSSSHHO.",
      ".OHOOBBBBOOHO.",
      ".OO.OBGBBO.OO.",
      "...OSBBBBSO...",
      "...OSBBBBSO...",
      "....OGGGGO....",
      "...OPPPPPPO...",
      "...OPO..OPO...",
      "...OPO..OPO...",
      "...OPO..OPO...",
      "..OKKKOOKKKO..",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO.."
    ],
    run1: [
      "...OOOOOOOO...",
      "..OHHHHHHHHO..",
      "OHHHSSSSSSHHO.",
      "OHHSCCCCCCSHO.",
      "OH..OSSSSO....",
      "...OOBBBBOO...",
      "..OSOBGBBOSO..",
      "...OOBBBBOO...",
      "....OGGGGO....",
      "...OPO..OPO...",
      "..OPO....OPO..",
      ".OKKKO..OKKKO.",
      ".OOOOO..OOOOO.",
      "..............",
      "..............",
      "..............",
      ".............."
    ],
    run2: [
      "...OOOOOOOO...",
      "..OHHHHHHHHO..",
      ".OHHSSSSSSHHO.",
      ".OHSCCCCCCSHO.",
      "..O.OSSSSO....",
      "...OOBBBBOO...",
      "...SOBGBBOS...",
      "...OOBBBBOO...",
      "....OGGGGO....",
      "...OPO..OPO...",
      "...OPO..OPO...",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO..",
      "..............",
      "..............",
      "..............",
      ".............."
    ],
    jump: [
      "...OOOOOOOO...",
      "..OHHHHHHHHO..",
      "OHHHSSSSSSHHO.",
      ".OHSCCCCCCSHO.",
      "..OSOBBBBOSO..",
      "...OOBGBBOO...",
      "....OGGGGO....",
      "...OPO..OPO...",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO..",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
      ".............."
    ],
    shoot: [
      "...OOOOOOOO...",
      "..OHHHHHHHHO..",
      ".OHHSSSSSSHHO.",
      ".OHSCCCCCCSHO.",
      ".OHOOBBBBOOHO.",
      "...OOBGBBSSO..",
      "..OSOBBBBOOO..",
      "....OGGGGO....",
      "...OPPPPPPO...",
      "...OPO..OPO...",
      "...OPO..OPO...",
      "..OKKKOOKKKO..",
      "..OOOOOOOOOO..",
      "..............",
      "..............",
      "..............",
      ".............."
    ]
  };

  const HERO_SETS = { skinny: SKINNY, belly: BELLY, kid: KID, badass: BADASS };

  // ------------------------------------------------------------
  // 4 DETAILED PIXEL WEAPONS (NO EMOJIS!)
  // ------------------------------------------------------------
  const WEAPON_GRIDS = {
    bubble: [
      "....OOOOOO....",
      "...OCWWWWCO...",
      "..OCWCCCWWCO..",
      ".OOCCCCCCCOOO.",
      "OBBBBBBBBBBBGO",
      "OBBYYYYBBBBGGO",
      ".OOBBBOOOOOOO.",
      "..OBBO........",
      "..OOOO........"
    ],
    whip: [
      "........OOOO..",
      "......OOMMMMO.",
      ".....OMMYYMMO.",
      "....OMMO..OMO.",
      "...OMMO...OMO.",
      "..OYYO........",
      ".OYYO.........",
      "OGGO..........",
      "OOO..........."
    ],
    water: [
      "...OOOOOOOO...",
      "..OCWWWWWWCO..",
      ".OCCCCCCCCCCO.",
      "OYYYYYYYYYYCCO",
      "OYBBBBBBBBYCCO",
      ".OOYYOOOOOOO..",
      "..OYYO........",
      "..OOOO........",
      ".............."
    ],
    missile: [
      "..........OOO.",
      "OOOOOOOOOORRRO",
      "OGGGGGGGGGYYRO",
      "OGGWWWWGGGRRRO",
      "OGGGGGGGGGGOOO",
      "OOOOOOOOOOO...",
      "...OBBO.......",
      "...OOOO.......",
      ".............."
    ]
  };

  // Detailed Pixel Pickup Sprites (Medkit, Energy Cell, Upgrade Star Crate, Gold Coin)
  const PICKUP_GRIDS = {
    hp: [
      ".OOOOOOOO.",
      "OWWWWWWWWO",
      "OWWWRRWWWO",
      "OWWRRRRWW0",
      "OWWWRRWWWO",
      "OWWWWWWWWO",
      ".OOOOOOOO."
    ],
    energy: [
      "..OOOOOO..",
      ".OYYYYYYO.",
      ".OYCCCCYO.",
      ".OYCWWCYO.",
      ".OYCCCCYO.",
      ".OYYYYYYO.",
      "..OOOOOO.."
    ],
    upgrade: [
      ".OOOOOOOO.",
      "OPPPPPPPPO",
      "OPPPYYPPPO",
      "OPPYYYYPPO",
      "OPPPYYPPPO",
      "OPPPPPPPPO",
      ".OOOOOOOO."
    ],
    coin: [
      "..OOOO..",
      ".OYYYYO.",
      "OYWYYWYO",
      "OYYYYYYO",
      "OYYGGYYO",
      ".OYYYYO.",
      "..OOOO.."
    ]
  };

  // Animated 2-frame Enemy Sprites (Metal Slug enemy troopers & drones)
  const ENEMY_WALK1 = [
    "...OOOOOO...",
    "..OAAAAAAO..",
    ".OAVVVVVVAO.",
    ".OAVEVVEVAO.",
    "..OOBBBBOO..",
    ".OABBBBBBAO.",
    "..OOBBBBOO..",
    "..OBO..OBO..",
    ".OKKO..OKKO.",
    ".OOOO..OOOO."
  ];
  const ENEMY_WALK2 = [
    "...OOOOOO...",
    "..OAAAAAAO..",
    ".OAVVVVVVAO.",
    ".OAVEVVEVAO.",
    "..OOBBBBOO..",
    "..OABBBBAO..",
    "..OOBBBBOO..",
    "...OBOOBO...",
    "..OKKOOKKO..",
    "..OOOOOOOO.."
  ];
  const DRONE_F1 = [
    "..OOOOOOOO..",
    ".OCWWWWWWCO.",
    "OCWWRRRRWWCO",
    ".OCWWWWWWCO.",
    "..OOCOOCCO..",
    ".OYYO..OYYO."
  ];
  const DRONE_F2 = [
    "..OOOOOOOO..",
    ".OCWWWWWWCO.",
    "OCWWRRRRWWCO",
    ".OCWWWWWWCO.",
    "..OOCOOCCO..",
    ".ORRO..ORRO."
  ];

  // Destructible Crates & Explosive Barrels
  const CRATE_GRID = [
    "OOOOOOOOOO",
    "OYYYYYYYYO",
    "OYBYYYYBYO",
    "OYYBYYBYYO",
    "OYYYBBYYYO",
    "OYYBYYBYYO",
    "OYBYYYYBYO",
    "OYYYYYYYYO",
    "OOOOOOOOOO"
  ];
  const BARREL_GRID = [
    "..OOOOOO..",
    ".OYYYYYYO.",
    ".ORRRRRRO.",
    ".ORWWWRRO.",
    ".ORWRWRRO.",
    ".ORWWWRRO.",
    ".ORRRRRRO.",
    ".OYYYYYYO.",
    "..OOOOOO.."
  ];

  // Massive Multi-Detail Boss Chassis (20x18 at scale 5 = 100x90!)
  const BOSS_CHASSIS = [
    "......OOOOOOOO......",
    "....OOYYYYYYYYOO....",
    "...OYYGGGGGGGGYYO...",
    "..OGGGGGGGGGGGGGGO..",
    "..OGGSSSSSSSSSSGGO..",
    "..OGGSRRWSSWRRSGGO..",
    "..OGGSSSSSSSSSSGGO..",
    ".OOBBBBBBBBBBBBBBOO.",
    "OBBBBBBBCCCCBBBBBBBO",
    "OBBGBBBBCCCCBBBBGBBO",
    "OBBGBBBBCWWCBBBBGBBO",
    "OBBGBBBBCCCCBBBBGBBO",
    ".OOBBBBBBBBBBBBBBOO.",
    "..OOBBBBBBBBBBBBOO..",
    "...OBBBBOOOBBBBO....",
    "..OKKKKKO.OKKKKKO...",
    "..OKKKKKO.OKKKKKO...",
    "..OOOOOOO.OOOOOOO..."
  ];

  function getCharSprite(charId, skinId = "default", pose = "idle") {
    const safePose = (HERO_SETS[charId] && HERO_SETS[charId][pose]) ? pose : "idle";
    const key = `hero_${charId}_${skinId}_${safePose}`;
    if (!cache.has(key)) {
      const ch = DATA.CHARACTERS.find((c) => c.id === charId) || DATA.CHARACTERS[0];
      const sk = ch.skins.find((s) => s.id === skinId) || ch.skins[0];
      const grid = (HERO_SETS[charId] || SKINNY)[safePose];
      cache.set(key, renderGrid(grid, makeHeroPal(sk), 3));
    }
    return cache.get(key);
  }

  function initStatic() {
    const wPal = {
      O: "#14110f", C: "#38bdf8", W: "#ffffff", B: "#334155", G: "#4d7c0f",
      Y: "#facc15", M: "#f472b6", R: "#ef4444"
    };
    Object.keys(WEAPON_GRIDS).forEach((wid) => {
      cache.set(`wpn_${wid}`, renderGrid(WEAPON_GRIDS[wid], wPal, 2));
      cache.set(`wpn_lg_${wid}`, renderGrid(WEAPON_GRIDS[wid], wPal, 4));
    });

    const pPal = { O: "#14110f", W: "#ffffff", R: "#ef4444", Y: "#facc15", C: "#00f5ff", P: "#a855f7", G: "#d97706", "0": "#14110f" };
    Object.keys(PICKUP_GRIDS).forEach((pid) => {
      cache.set(`pk_${pid}`, renderGrid(PICKUP_GRIDS[pid], pPal, 3));
    });

    Object.keys(DATA.ENEMY_ARCHETYPES).forEach((id) => {
      const e = DATA.ENEMY_ARCHETYPES[id];
      if (e.flying) {
        const pal = { O: "#14110f", C: e.color, W: "#1e293b", R: "#ff2a55", Y: "#facc15" };
        cache.set(`en_${id}_0`, renderGrid(DRONE_F1, pal, 3));
        cache.set(`en_${id}_1`, renderGrid(DRONE_F2, pal, 3));
      } else {
        const sc = (id === "heavy" || id === "spawner") ? 4 : 3;
        const pal = { O: "#14110f", A: e.color, V: "#111827", E: "#facc15", B: "#374151", K: "#1f2937" };
        cache.set(`en_${id}_0`, renderGrid(ENEMY_WALK1, pal, sc));
        cache.set(`en_${id}_1`, renderGrid(ENEMY_WALK2, pal, sc));
      }
    });

    cache.set("prop_crate", renderGrid(CRATE_GRID, { O: "#14110f", B: "#78350f", Y: "#d97706" }, 3));
    cache.set("prop_barrel", renderGrid(BARREL_GRID, { O: "#14110f", R: "#dc2626", Y: "#facc15", W: "#ffffff" }, 3));

    cache.set("boss_pharaoh", renderGrid(BOSS_CHASSIS, {
      O: "#14110f", Y: "#facc15", G: "#b45309", S: "#fde68a", R: "#00f5ff", W: "#ffffff", B: "#1e3a8a", C: "#facc15", K: "#78350f"
    }, 5));
    cache.set("boss_inferno", renderGrid(BOSS_CHASSIS, {
      O: "#14110f", Y: "#facc15", G: "#b91c1c", S: "#fb923c", R: "#facc15", W: "#ffffff", B: "#450a0a", C: "#ff5500", K: "#7f1d1d"
    }, 5));
    cache.set("boss_jungle_beast", renderGrid(BOSS_CHASSIS, {
      O: "#14110f", Y: "#c084fc", G: "#15803d", S: "#86efac", R: "#f43f5e", W: "#facc15", B: "#14532d", C: "#22c55e", K: "#3f2e1d"
    }, 5));
    cache.set("boss_warlord", renderGrid(BOSS_CHASSIS, {
      O: "#14110f", Y: "#38bdf8", G: "#475569", S: "#cbd5e1", R: "#ef4444", W: "#ffffff", B: "#1e293b", C: "#ef4444", K: "#0f172a"
    }, 5));
  }

  initStatic();

  return {
    get(key) { return cache.get(key); },
    getCharSprite,
    getCharDataURL(charId, skinId = "default", pose = "idle") {
      const c = getCharSprite(charId, skinId, pose);
      return c ? c.toDataURL() : "";
    },
    getWeaponDataURL(weaponId, large = true) {
      const c = cache.get(large ? `wpn_lg_${weaponId}` : `wpn_${weaponId}`);
      return c ? c.toDataURL() : "";
    },
    getDataURL(key) {
      const c = cache.get(key);
      return c ? c.toDataURL() : "";
    }
  };
})();
