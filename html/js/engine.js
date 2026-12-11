/* ============================================================
   PIXEL MAYHEM – 60FPS 2D SIDE-SCROLLING SHOOTER / PLATFORMER ENGINE
   Supports Campaign (4 Worlds + 4 Bosses), Survival Mode & 2-4P Online Co-op
   ============================================================ */

window.PMEngine = (() => {
  const DATA = window.PM_DATA;
  const SPRITES = window.PMSprites;
  const AUDIO = window.PMAudio;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const VIEW_W = 1040;
  const VIEW_H = 585;
  const GROUND_Y = 505;
  const GRAVITY = 1350;
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;

  // Object Pools (Zero GC pressure)
  const MAX_BULLETS = 280;
  const MAX_PARTICLES = 360;
  const MAX_TEXTS = 50;

  const bullets = Array.from({ length: MAX_BULLETS }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, r: 7, dmg: 15, fromPlayer: true,
    kind: "bubble", color: "#00f5ff", life: 0, gravity: 0, homing: false,
    giant: false, wobble: 0, age: 0
  }));

  const particles = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, color: "#fff", life: 0, maxLife: 0.4, gravity: 0
  }));

  const texts = Array.from({ length: MAX_TEXTS }, () => ({
    active: false, x: 0, y: 0, vy: -45, text: "", color: "#ffe600", size: 15, life: 0, maxLife: 0.9
  }));

  // Game & World State
  let state = "menu"; // menu | playing | paused | victory | gameover
  let mode = "campaign"; // campaign | survival
  let world = DATA.WORLDS[0];
  let stageWidth = 3000;
  let camX = 0;
  let callbacks = {};

  // Multiplayer Context
  let mp = { enabled: false, isHost: true, myId: 1, send: null, peers: new Map() };
  let syncTick = 0;
  let worldSyncTick = 0;

  // Entities
  let player = null;
  let platforms = [];
  let hazards = [];
  let props = []; // Destructible crates & barrels
  let pickups = [];
  let enemies = [];
  let boss = null;
  let whipArcs = [];
  let puddles = [];
  let muzzleFlashes = [];
  let tsunamiWave = null;
  let comboBanner = { text: "", color: "#ffe600", timer: 0 };

  let score = 0;
  let kills = 0;
  let damageDealt = 0;
  let runTime = 0;
  let menuTime = 0;
  let hitStopTimer = 0;
  let wave = 1;
  let survivalTimer = 0;
  let shakeTime = 0;
  let shakeAmp = 0;
  let damageFlash = 0;
  let hudTick = 0;
  let nextEnemyId = 1;

  // Input
  const keys = Object.create(null);
  const touchInput = { left: false, right: false, jump: false, shoot: false };

  function triggerShake(amp = 8, dur = 0.25) {
    shakeAmp = Math.max(shakeAmp, amp);
    shakeTime = Math.max(shakeTime, dur);
  }

  function spawnParticle(x, y, vx, vy, color, size = 4, life = 0.45, gravity = 280) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x; p.y = y; p.vx = vx; p.vy = vy;
        p.color = color; p.size = size;
        p.life = life; p.maxLife = life; p.gravity = gravity;
        return;
      }
    }
  }

  function explodePixels(x, y, colors, count = 20, speed = 200) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 50 + Math.random() * speed;
      const c = colors[Math.floor(Math.random() * colors.length)];
      spawnParticle(x, y, Math.cos(a) * s, Math.sin(a) * s - 60, c, 3 + Math.floor(Math.random() * 4), 0.35 + Math.random() * 0.4, 340);
    }
  }

  function spawnText(x, y, text, color = "#ffe600", size = 15, life = 0.95) {
    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = texts[i];
      if (!t.active) {
        t.active = true;
        t.x = x; t.y = y; t.vy = -48;
        t.text = text; t.color = color; t.size = size;
        t.life = life; t.maxLife = life;
        return;
      }
    }
  }

  function spawnBullet(opts) {
    for (let i = 0; i < MAX_BULLETS; i++) {
      const b = bullets[i];
      if (!b.active) {
        b.active = true;
        b.x = opts.x; b.y = opts.y;
        b.vx = opts.vx; b.vy = opts.vy;
        b.r = opts.r || 7;
        b.dmg = opts.dmg || 15;
        b.fromPlayer = opts.fromPlayer !== false;
        b.kind = opts.kind || "bubble";
        b.color = opts.color || "#00f5ff";
        b.life = opts.life || 2.5;
        b.gravity = opts.gravity || 0;
        b.homing = !!opts.homing;
        b.giant = !!opts.giant;
        b.wobble = opts.wobble || 0;
        b.age = 0;
        return b;
      }
    }
    return null;
  }

  // ------------------------------------------------------------
  // Stage Builder (4 Unique Worlds + Platforms + Hazards + Destructibles)
  // ------------------------------------------------------------
  function buildStage(worldId, gameMode) {
    world = DATA.WORLDS.find((w) => w.id === worldId) || DATA.WORLDS[0];
    mode = gameMode || "campaign";
    stageWidth = mode === "survival" ? 1360 : world.stageLen;

    bullets.forEach((b) => (b.active = false));
    particles.forEach((p) => (p.active = false));
    texts.forEach((t) => (t.active = false));
    platforms = [];
    hazards = [];
    props = [];
    pickups = [];
    enemies = [];
    whipArcs = [];
    puddles = [];
    muzzleFlashes = [];
    boss = null;
    tsunamiWave = null;

    if (mode === "survival") {
      // Compact 3-tier platform arena for endless Survival
      platforms.push(
        { x: 180, y: 390, w: 220, h: 16 },
        { x: 560, y: 340, w: 240, h: 16 },
        { x: 940, y: 390, w: 220, h: 16 },
        { x: 350, y: 245, w: 180, h: 16 },
        { x: 820, y: 245, w: 180, h: 16 }
      );
      for (let i = 0; i < 4; i++) {
        props.push({ id: i + 1, x: 240 + i * 280, y: GROUND_Y - 27, kind: i % 2 === 0 ? "barrel" : "crate", hp: 35, maxHp: 35 });
      }
    } else {
      // Side-scrolling Campaign stage with platforms, hazards, crates, barrels & enemy waves
      for (let px = 280; px < stageWidth - 780; px += 260) {
        const py = 355 - ((px / 260) % 2) * 65;
        platforms.push({ x: px, y: py, w: 175, h: 16 });
        if ((px / 260) % 2 === 0) {
          hazards.push({ x: px + 40, y: GROUND_Y - 12, w: 72, h: 12, type: world.hazardType });
        }
        props.push({
          id: props.length + 1,
          x: px + 80,
          y: (px / 260) % 3 === 0 ? py - 27 : GROUND_Y - 27,
          kind: (px / 260) % 2 === 0 ? "barrel" : "crate",
          hp: 35,
          maxHp: 35
        });
      }
      // Boss Arena platforms at the end of the stage
      platforms.push(
        { x: stageWidth - 760, y: 390, w: 180, h: 16 },
        { x: stageWidth - 460, y: 330, w: 180, h: 16 },
        { x: stageWidth - 220, y: 390, w: 160, h: 16 }
      );

      // Populate initial campaign enemies along the stage
      if (!mp.enabled || mp.isHost) {
        for (let ex = 560; ex < stageWidth - 740; ex += 250) {
          spawnEnemyAt(ex, GROUND_Y - 24);
          if (Math.random() < 0.55) spawnEnemyAt(ex + 90, 210, "drone");
        }
      }
    }
  }

  function spawnEnemyAt(x, y, forceType = null) {
    const pool = world.enemyPool || ["soldier", "melee", "drone"];
    const typeId = forceType || pool[Math.floor(Math.random() * pool.length)];
    const tpl = DATA.ENEMY_ARCHETYPES[typeId] || DATA.ENEMY_ARCHETYPES.soldier;
    const playerScale = 1 + Math.max(0, mp.peers.size) * 0.25;
    const waveScale = mode === "survival" ? (1 + (wave - 1) * 0.16) : (1 + (world.index - 1) * 0.22);
    const hp = Math.round(tpl.hp * playerScale * waveScale);
    enemies.push({
      id: nextEnemyId++,
      type: typeId,
      x,
      y: tpl.flying ? Math.min(y, 260) : GROUND_Y - 22,
      vx: 0,
      vy: 0,
      r: tpl.r,
      hp,
      maxHp: hp,
      speed: tpl.speed,
      flying: tpl.flying,
      score: tpl.score,
      facing: -1,
      shootCd: 1.0 + Math.random() * 1.4,
      hitFlash: 0,
      spinTimer: 0,
      rot: 0,
      bubbledTimer: 0,
      slowTimer: 0,
      stunTimer: 0
    });
  }

  function spawnWorldBoss() {
    if (boss) return;
    const b = world.boss;
    const playerScale = 1 + Math.max(0, mp.peers.size) * 0.45;
    const hp = Math.round(b.hp * playerScale * (mode === "survival" ? 1 + wave * 0.1 : 1));
    boss = {
      id: b.id,
      name: b.name,
      color: b.color,
      accent: b.accent,
      x: stageWidth - 190,
      y: GROUND_Y - 52,
      vx: 0,
      vy: 0,
      r: 44,
      hp,
      maxHp: hp,
      phase: 1,
      attackCd: 2.0,
      attackStep: 0,
      hitFlash: 0,
      telegraph: null
    };
    AUDIO.startBgm("boss");
    triggerShake(14, 0.6);
    spawnText(boss.x, boss.y - 70, `⚠ ${boss.name} ⚠`, "#ffe600", 20, 2.0);
  }

  // ------------------------------------------------------------
  // Start Run (Single-Player or Online Co-op)
  // ------------------------------------------------------------
  function startRun(opts) {
    const ch = DATA.CHARACTERS.find((c) => c.id === opts.charId) || DATA.CHARACTERS[0];
    const wpnIdx = Math.max(0, DATA.WEAPONS.findIndex((w) => w.id === opts.weaponId));

    mp.enabled = !!opts.isMultiplayer;
    mp.isHost = opts.isHost !== false;
    mp.myId = opts.myId || 1;
    mp.send = opts.netSend || null;
    if (!mp.enabled) mp.peers.clear();

    buildStage(opts.worldId || "egypt", opts.mode || "campaign");

    player = {
      id: mp.myId,
      name: opts.playerName || "Player",
      charId: ch.id,
      skinId: opts.skinId || "default",
      charDef: ch,
      weaponIdx: wpnIdx,
      weaponLevel: 1,
      x: 120 + (mp.myId % 4) * 34,
      y: GROUND_Y - ch.hitbox.h / 2,
      vx: 0,
      vy: 0,
      w: ch.hitbox.w,
      h: ch.hitbox.h,
      facing: 1,
      grounded: false,
      jumpsLeft: ch.maxJumps,
      crouching: false,
      hp: ch.hp,
      maxHp: ch.hp,
      armor: ch.armor,
      maxArmor: ch.armor,
      energy: 60,
      maxEnergy: 100,
      fireCd: 0,
      recoil: 0,
      whipCombo: 0,
      invuln: 0,
      hitFlash: 0,
      animTime: 0,
      downed: false,
      dead: false
    };

    score = 0;
    kills = 0;
    damageDealt = 0;
    runTime = 0;
    wave = 1;
    survivalTimer = 0;
    camX = 0;
    state = "playing";

    AUDIO.startBgm(world.theme);
    pushHud();
  }

  // ------------------------------------------------------------
  // 4 Signature Weapons & Special Abilities!
  // ------------------------------------------------------------
  function getWeapon() {
    return DATA.WEAPONS[player.weaponIdx] || DATA.WEAPONS[0];
  }

  function fireWeapon(isRemote = false, origin = null) {
    const p = origin || player;
    const wpn = DATA.WEAPONS[p.weaponIdx] || DATA.WEAPONS[0];
    const lvl = p.weaponLevel || 1;
    const dmgMult = (p.charDef ? (p.charDef.dmgMult || 1) : 1) * (1 + (lvl - 1) * 0.18);
    const dir = p.facing;
    const sx = p.x + dir * 24;
    const sy = p.y - (p.crouching ? -4 : 6);
    muzzleFlashes.push({ x: sx, y: sy, color: wpn.color, r: 12, life: 0.08 });

    if (!isRemote) {
      p.fireCd = wpn.fireRate * (p.charDef.fireRateMult || 1) * Math.max(0.62, 1 - (lvl - 1) * 0.07);
      p.recoil = 1.0;
      if (mp.enabled && mp.send) {
        mp.send({ type: "player_shoot", x: p.x, y: p.y, facing: dir, weaponIdx: p.weaponIdx, weaponLevel: lvl });
      }
    }

    if (wpn.id === "bubble") {
      AUDIO.bubble();
      const count = lvl >= 3 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        spawnBullet({
          x: sx, y: sy + (i - (count - 1) / 2) * 14,
          vx: dir * wpn.speed, vy: -25 + (Math.random() - 0.5) * 45,
          r: 10 + lvl, dmg: wpn.damage * dmgMult, kind: "bubble",
          color: `hsl(${Math.random() * 360}, 100%, 72%)`, wobble: 5, life: 2.2
        });
      }
    } else if (wpn.id === "whip") {
      AUDIO.whip();
      p.whipCombo = Math.min(5, (p.whipCombo || 0) + 1);
      const reach = wpn.range + (lvl - 1) * 16;
      whipArcs.push({ x: sx, y: sy, dir, reach, life: 0.18, maxLife: 0.18, color: p.whipCombo >= 4 ? "#ffe600" : "#ff2bd6" });
      if (!isRemote) {
        const dmg = wpn.damage * dmgMult * (1 + p.whipCombo * 0.12);
        enemies.forEach((e) => {
          const dx = (e.x - p.x) * dir;
          if (dx > -10 && dx < reach && Math.abs(e.y - sy) < 62) {
            hitEnemy(e, dmg, "whip", dir);
          }
        });
        if (boss) {
          const dx = (boss.x - p.x) * dir;
          if (dx > -15 && dx < reach + 24 && Math.abs(boss.y - sy) < 84) hitBoss(dmg);
        }
        hitPropsInBox(sx, sy, dir, reach);
      }
    } else if (wpn.id === "water") {
      AUDIO.water();
      const streams = lvl >= 3 ? 2 : 1;
      for (let i = 0; i < streams; i++) {
        spawnBullet({
          x: sx, y: sy,
          vx: dir * (wpn.speed + i * 45), vy: -155 - i * 45,
          r: 9, dmg: wpn.damage * dmgMult, kind: "water", color: "#00f5ff", gravity: 640, life: 1.6
        });
      }
    } else {
      // Mini Missile Launcher
      AUDIO.missile();
      const count = lvl >= 2 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        spawnBullet({
          x: sx, y: sy + (i - (count - 1) / 2) * 14,
          vx: dir * (wpn.speed * 0.75), vy: (i === 0 ? -90 : 75),
          r: 9, dmg: wpn.damage * dmgMult, kind: "missile", color: "#ff7a00", homing: true, life: 2.6
        });
      }
    }
  }

  function triggerSpecial(weaponId, x, y, fromRemote = false) {
    if (!fromRemote) {
      if (player.energy < 100 || player.downed) return;
      player.energy = 0;
      if (mp.enabled && mp.send) {
        mp.send({ type: "player_special", weaponId, x, y });
      }
    }

    AUDIO.special();
    triggerShake(12, 0.45);
    const wpn = DATA.WEAPONS.find((w) => w.id === weaponId) || DATA.WEAPONS[0];
    spawnText(x, y - 48, `${wpn.icon} ${wpn.specialName}!!`, wpn.color, 18, 1.5);

    if (weaponId === "bubble") {
      // BUBBLE APOCALYPSE: 18 giant bubbles erupting & lifting everything!
      for (let i = 0; i < 18; i++) {
        const a = (Math.PI * 2 * i) / 18;
        spawnBullet({
          x, y: y - 10,
          vx: Math.cos(a) * (160 + Math.random() * 140),
          vy: Math.sin(a) * (140 + Math.random() * 120) - 60,
          r: 20, dmg: 52, kind: "bubble", giant: true,
          color: `hsl(${i * 20}, 100%, 70%)`, wobble: 6, life: 1.9
        });
      }
    } else if (weaponId === "whip") {
      // WHIP STORM: Multi-directional magical whips shredding nearby enemies!
      for (let i = 0; i < 6; i++) {
        whipArcs.push({ x, y: y - 10, dir: i % 2 === 0 ? 1 : -1, reach: 260, life: 0.45, maxLife: 0.45, color: i % 2 === 0 ? "#ff2bd6" : "#ffe600" });
      }
      enemies.forEach((e) => {
        if (Math.abs(e.x - x) < 340) hitEnemy(e, 110, "whip", e.x > x ? 1 : -1);
      });
      if (boss && Math.abs(boss.x - x) < 380) hitBoss(150);
    } else if (weaponId === "water") {
      // TSUNAMI CHAOS: Enormous water wave sweeping across the viewport!
      tsunamiWave = { x: camX - 90, speed: 680, endX: camX + VIEW_W + 160, hitSet: new Set() };
    } else {
      // BIG BOSS ROCKET: Giant erratic homing rocket!
      spawnBullet({
        x, y: y - 16, vx: player.facing * 240, vy: -180,
        r: 22, dmg: 195, kind: "missile", giant: true, homing: true, color: "#ff2a55", life: 3.8
      });
    }
  }

  function triggerCoopCombo(comboId) {
    const info = DATA.COOP_COMBOS[comboId] || DATA.COOP_COMBOS.team_combo;
    AUDIO.coopCombo();
    triggerShake(18, 0.75);
    comboBanner = { text: `${info.name} — ${info.desc}`, color: info.color, timer: 2.8 };
    // Wipe all enemy bullets & blast every enemy & boss on screen!
    for (let i = 0; i < MAX_BULLETS; i++) {
      if (bullets[i].active && !bullets[i].fromPlayer) bullets[i].active = false;
    }
    enemies.forEach((e) => {
      if (e.x >= camX - 60 && e.x <= camX + VIEW_W + 60) {
        hitEnemy(e, comboId === "quad_ultimate" ? 320 : 185, "combo", 1);
      }
    });
    if (boss) hitBoss(comboId === "quad_ultimate" ? 420 : 240);
    explodePixels(camX + VIEW_W / 2, VIEW_H / 2, ["#ffe600", "#00f5ff", "#ff2bd6", "#22ff88"], 65, 340);
  }

  // ------------------------------------------------------------
  // Damage, Funny Cartoon Physics & Destructibles
  // ------------------------------------------------------------
  function hitEnemy(e, dmg, kind, dir = 1) {
    if (mp.enabled && !mp.isHost) {
      if (mp.send) mp.send({ type: "damage_enemy", enemyId: e.id, dmg, kind, dir });
      e.hitFlash = 0.1;
      return;
    }
    const isCrit = Math.random() < (player.charDef.critChance || 0.15);
    const finalDmg = Math.round(dmg * (isCrit ? 1.8 : 1));
    e.hp -= finalDmg;
    e.hitFlash = 0.12;
    damageDealt += finalDmg;
    AUDIO.hit();

    // Funny cartoon weapon reactions!
    if (kind === "bubble") {
      e.bubbledTimer = 2.0;
      e.slowTimer = 2.5;
      e.vy = -190;
    } else if (kind === "whip") {
      e.spinTimer = 1.1;
      e.vx = dir * 240;
      e.vy = -210;
    } else if (kind === "water") {
      e.vx = dir * 320;
      e.slowTimer = 1.8;
    } else if (kind === "missile" || kind === "combo") {
      e.spinTimer = 1.2;
      e.vx = dir * 210;
      e.vy = -260;
    }

    if (isCrit) spawnText(e.x, e.y - 24, `CRIT ${finalDmg}!`, "#ffe600", 14);
    if (e.hp <= 0) {
      kills++;
      score += e.score;
      player.energy = Math.min(player.maxEnergy, player.energy + 10);
      AUDIO.explode();
      explodePixels(e.x, e.y, ["#ffe600", "#ff2bd6", "#00f5ff", "#ff7a00"], 18, 220);
      if (Math.random() < 0.28) dropPickup(e.x, e.y);
      const idx = enemies.indexOf(e);
      if (idx >= 0) enemies.splice(idx, 1);
    }
  }

  function hitBoss(dmg) {
    if (!boss) return;
    if (mp.enabled && !mp.isHost) {
      if (mp.send) mp.send({ type: "damage_enemy", isBoss: true, dmg });
      boss.hitFlash = 0.08;
      return;
    }
    const isCrit = Math.random() < (player.charDef.critChance || 0.15);
    const finalDmg = Math.round(dmg * (isCrit ? 1.75 : 1));
    boss.hp -= finalDmg;
    boss.hitFlash = 0.09;
    damageDealt += finalDmg;
    player.energy = Math.min(player.maxEnergy, player.energy + 1.8);
    if (isCrit) spawnText(boss.x + (Math.random() - 0.5) * 40, boss.y - 45, `CRIT ${finalDmg}!`, "#ffe600", 16);

    if (boss.hp <= boss.maxHp * 0.5 && boss.phase === 1) {
      boss.phase = 2;
      hitStopTimer = 0.06;
      triggerShake(14, 0.5);
      spawnText(boss.x, boss.y - 68, "PHASE 2 ENRAGED!!", "#ff2a55", 19, 1.5);
    }

    if (boss.hp <= 0) {
      score += 1800 + world.index * 500;
      kills++;
      AUDIO.victory();
      triggerShake(20, 0.8);
      explodePixels(boss.x, boss.y, ["#ffe600", "#ff2a55", "#00f5ff", "#ff2bd6", "#ffffff"], 75, 340);
      const defeatedName = boss.name;
      boss = null;
      if (mode === "campaign") {
        state = "victory";
        if (callbacks.onStageEnd) {
          callbacks.onStageEnd({ victory: true, worldId: world.id, bossName: defeatedName, score: Math.round(score), kills, damageDealt, time: runTime, mode });
        }
      } else {
        wave++;
        spawnText(player.x, player.y - 60, `BOSS DEFEATED! WAVE ${wave}!`, "#22ff88", 18, 1.6);
        AUDIO.startBgm(world.theme);
      }
    }
  }

  function hitPropsInBox(sx, sy, dir, reach) {
    for (let i = props.length - 1; i >= 0; i--) {
      const pr = props[i];
      const dx = (pr.x - sx) * dir;
      if (dx > -20 && dx < reach && Math.abs(pr.y - sy) < 55) damageProp(pr, i, 25);
    }
  }

  function damageProp(pr, idx, dmg) {
    pr.hp -= dmg;
    if (pr.hp <= 0) {
      props.splice(idx, 1);
      AUDIO.explode();
      if (pr.kind === "barrel") {
        hitStopTimer = 0.045;
        triggerShake(12, 0.35);
        explodePixels(pr.x, pr.y, ["#ff2a55", "#ff7a00", "#ffe600", "#ffffff"], 32, 260);
        spawnText(pr.x, pr.y - 24, "BOOM!!", "#ff7a00", 16);
        enemies.forEach((e) => {
          if (Math.hypot(e.x - pr.x, e.y - pr.y) < 150) hitEnemy(e, 95, "missile", e.x > pr.x ? 1 : -1);
        });
        if (boss && Math.hypot(boss.x - pr.x, boss.y - pr.y) < 170) hitBoss(110);
      } else {
        explodePixels(pr.x, pr.y, ["#d97706", "#f59e0b", "#78350f"], 18, 170);
        dropPickup(pr.x, pr.y);
      }
    }
  }

  function dropPickup(x, y) {
    const roll = Math.random();
    let kind = "coin", icon = "🪙", color = "#ffe600";
    if (roll < 0.28) { kind = "hp"; icon = "❤️"; color = "#22ff88"; }
    else if (roll < 0.54) { kind = "energy"; icon = "⚡"; color = "#00f5ff"; }
    else if (roll < 0.76) { kind = "upgrade"; icon = "⬆️"; color = "#ff2bd6"; }
    pickups.push({ x, y, vy: -180, kind, icon, color, life: 14 });
  }

  function hurtPlayer(dmg) {
    if (!player || player.dead || player.downed || player.invuln > 0) return;
    let rem = dmg;
    if (player.armor > 0) {
      const absorbed = Math.min(player.armor, rem * 0.65);
      player.armor -= absorbed;
      rem -= absorbed;
    }
    player.hp -= rem;
    player.invuln = 0.75;
    player.hitFlash = 0.25;
    damageFlash = 0.26;
    AUDIO.hurt();
    triggerShake(8, 0.2);
    spawnText(player.x, player.y - 32, `-${Math.round(rem)}`, "#ff2a55", 15);

    if (player.hp <= 0) {
      player.hp = 0;
      if (mp.enabled && mp.peers.size > 0) {
        player.downed = true;
        spawnText(player.x, player.y - 44, "DOWNED! Đồng đội bấm F để cứu!", "#ffe600", 15, 2.2);
      } else {
        player.dead = true;
        state = "gameover";
        AUDIO.stopBgm();
        if (callbacks.onStageEnd) {
          callbacks.onStageEnd({ victory: false, worldId: world.id, score: Math.round(score), kills, damageDealt, time: runTime, mode });
        }
      }
    }
  }

  // ------------------------------------------------------------
  // Update Loop (60FPS Fixed-Cap)
  // ------------------------------------------------------------
  function readGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads[0];
    if (!gp) return { lx: 0, jump: false, shoot: false, special: false };
    return {
      lx: Math.abs(gp.axes[0]) > 0.25 ? gp.axes[0] : 0,
      jump: gp.buttons[0]?.pressed,
      shoot: gp.buttons[2]?.pressed || gp.buttons[7]?.pressed,
      special: gp.buttons[1]?.pressed || gp.buttons[3]?.pressed
    };
  }

  function update(dt) {
    if (state === "menu") {
      menuTime += dt;
      return;
    }
    if (state !== "playing" || !player) return;
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      return;
    }
    runTime += dt;
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (damageFlash > 0) damageFlash = Math.max(0, damageFlash - dt);
    if (comboBanner.timer > 0) comboBanner.timer = Math.max(0, comboBanner.timer - dt);
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
    if (player.hitFlash > 0) player.hitFlash = Math.max(0, player.hitFlash - dt);
    if (player.fireCd > 0) player.fireCd = Math.max(0, player.fireCd - dt);
    if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 5);

    const gp = readGamepad();

    // Movement & Platforming Physics
    if (!player.downed) {
      let mx = 0;
      if (keys["KeyA"] || keys["ArrowLeft"] || touchInput.left || gp.lx < -0.25) mx -= 1;
      if (keys["KeyD"] || keys["ArrowRight"] || touchInput.right || gp.lx > 0.25) mx += 1;
      player.crouching = !!(keys["KeyS"] || keys["ArrowDown"]) && player.grounded;

      const spd = player.charDef.speed * (player.crouching ? 0.45 : 1);
      player.vx = mx * spd;
      if (mx !== 0) {
        player.facing = mx > 0 ? 1 : -1;
        player.animTime += dt * 11;
      }

      if (gp.jump && player.jumpsLeft > 0 && !player._gpJumpHeld) {
        player.vy = -player.charDef.jumpPower;
        player.grounded = false;
        player.jumpsLeft--;
        AUDIO.jump();
      }
      player._gpJumpHeld = !!gp.jump;

      if ((keys["KeyJ"] || touchInput.shoot || gp.shoot) && player.fireCd <= 0) {
        fireWeapon(false);
      }
      if (gp.special && player.energy >= 100) {
        triggerSpecial(getWeapon().id, player.x, player.y, false);
      }

      // Passive energy regen
      player.energy = Math.min(player.maxEnergy, player.energy + dt * 4.5);
    } else {
      player.vx = 0;
    }

    const prevBottom = player.y + player.h / 2;
    player.vy += GRAVITY * dt;
    player.x = Math.max(24, Math.min(stageWidth - 24, player.x + player.vx * dt));
    player.y += player.vy * dt;

    let landed = false;
    // Platform landing (one-way from top)
    if (player.vy >= 0 && !keys["KeyS"]) {
      for (let i = 0; i < platforms.length; i++) {
        const pl = platforms[i];
        if (player.x > pl.x - 10 && player.x < pl.x + pl.w + 10 && prevBottom <= pl.y + 8 && player.y + player.h / 2 >= pl.y) {
          player.y = pl.y - player.h / 2;
          player.vy = 0;
          landed = true;
          break;
        }
      }
    }
    // Ground floor landing
    if (player.y + player.h / 2 >= GROUND_Y) {
      player.y = GROUND_Y - player.h / 2;
      if (!player.grounded && player.vy > 220) {
        AUDIO.land();
        // Big Belly ground-shaking slam on landing!
        if (player.charId === "belly") {
          triggerShake(7, 0.16);
          explodePixels(player.x, GROUND_Y, ["#f59e0b", "#ffe600", "#ffffff"], 10, 120);
        }
      }
      player.vy = 0;
      landed = true;
    }
    player.grounded = landed;
    if (landed) player.jumpsLeft = player.charDef.maxJumps;

    // Smooth camera follow
    const desiredCam = Math.max(0, Math.min(stageWidth - VIEW_W, player.x - VIEW_W * 0.36));
    camX += (desiredCam - camX) * Math.min(1, dt * 8);

    // Trigger Boss when approaching end of Campaign stage
    if (mode === "campaign" && !boss && player.x > stageWidth - 780 && (!mp.enabled || mp.isHost)) {
      spawnWorldBoss();
    }

    // Survival Mode Wave Spawner
    if (mode === "survival" && (!mp.enabled || mp.isHost)) {
      survivalTimer += dt;
      if (survivalTimer >= Math.max(1.2, 3.0 - wave * 0.18) && enemies.length < 18) {
        survivalTimer = 0;
        const sideX = Math.random() > 0.5 ? stageWidth - 40 : 40;
        spawnEnemyAt(sideX, GROUND_Y - 24);
      }
      if (kills >= wave * 10 && !boss) {
        wave++;
        spawnText(player.x, player.y - 50, `WAVE ${wave}!`, "#00f5ff", 19, 1.3);
        if (wave % 3 === 0) spawnWorldBoss();
      }
    }

    // Hazards damage
    for (let i = 0; i < hazards.length; i++) {
      const hz = hazards[i];
      if (player.x > hz.x && player.x < hz.x + hz.w && player.y + player.h / 2 >= hz.y - 4) {
        hurtPlayer(14);
      }
    }

    // Tsunami Chaos Wave
    if (tsunamiWave) {
      tsunamiWave.x += tsunamiWave.speed * dt;
      for (let i = 0; i < MAX_BULLETS; i++) {
        if (bullets[i].active && !bullets[i].fromPlayer && Math.abs(bullets[i].x - tsunamiWave.x) < 60) bullets[i].active = false;
      }
      enemies.forEach((e) => {
        if (Math.abs(e.x - tsunamiWave.x) < 70 && !tsunamiWave.hitSet.has(e.id)) {
          tsunamiWave.hitSet.add(e.id);
          hitEnemy(e, 115, "water", 1);
        }
      });
      if (boss && Math.abs(boss.x - tsunamiWave.x) < 85 && !tsunamiWave.hitSet.has("boss")) {
        tsunamiWave.hitSet.add("boss");
        hitBoss(165);
      }
      if (tsunamiWave.x > tsunamiWave.endX) tsunamiWave = null;
    }

    // Update Whip Arcs, Muzzle Flashes & Water Puddles
    for (let i = whipArcs.length - 1; i >= 0; i--) {
      whipArcs[i].life -= dt;
      if (whipArcs[i].life <= 0) whipArcs.splice(i, 1);
    }
    for (let i = muzzleFlashes.length - 1; i >= 0; i--) {
      muzzleFlashes[i].life -= dt;
      if (muzzleFlashes[i].life <= 0) muzzleFlashes.splice(i, 1);
    }
    for (let i = puddles.length - 1; i >= 0; i--) {
      const pd = puddles[i];
      pd.life -= dt;
      enemies.forEach((e) => {
        if (!e.flying && Math.abs(e.x - pd.x) < pd.w / 2 && Math.abs(e.y + e.r - GROUND_Y) < 12) {
          e.slowTimer = Math.max(e.slowTimer, 0.5);
        }
      });
      if (pd.life <= 0) puddles.splice(i, 1);
    }

    // Update Enemies (Host or Single-player runs AI)
    if (!mp.enabled || mp.isHost) {
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.hitFlash > 0) e.hitFlash -= dt;
        if (e.slowTimer > 0) e.slowTimer -= dt;
        if (e.spinTimer > 0) { e.spinTimer -= dt; e.rot += dt * 16; } else { e.rot = 0; }

        if (e.bubbledTimer > 0) {
          // Floating helplessly inside a colorful bubble!
          e.bubbledTimer -= dt;
          e.vy = -55 + Math.sin(runTime * 6 + e.id) * 20;
          e.vx *= 0.94;
          e.x += e.vx * dt;
          e.y = Math.max(90, e.y + e.vy * dt);
          continue;
        }

        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 820 && mode === "campaign") continue;

        const slowMult = e.slowTimer > 0 ? 0.45 : 1;
        e.facing = dx >= 0 ? 1 : -1;

        if (e.flying) {
          e.vx += ((dx / (dist || 1)) * e.speed * slowMult - e.vx) * dt * 3;
          const targetY = Math.min(310, Math.max(120, player.y - 115));
          e.vy += ((targetY - e.y) * 2.5 - e.vy) * dt * 3;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        } else {
          if (e.type !== "spawner") {
            const desiredVx = (Math.abs(dx) > (e.type === "sniper" ? 290 : 40)) ? e.facing * e.speed * slowMult : 0;
            e.vx += (desiredVx - e.vx) * Math.min(1, dt * 6);
          }
          e.vy += GRAVITY * dt;
          e.x = Math.max(24, Math.min(stageWidth - 24, e.x + e.vx * dt));
          e.y += e.vy * dt;
          if (e.y + e.r >= GROUND_Y) { e.y = GROUND_Y - e.r; e.vy = 0; }
        }

        if (dist < e.r + 16) {
          if (e.type === "exploder") {
            explodePixels(e.x, e.y, ["#ffe600", "#ff2a55", "#ff7a00"], 26, 230);
            hurtPlayer(22);
            enemies.splice(i, 1);
            continue;
          } else {
            hurtPlayer(10);
          }
        }

        e.shootCd -= dt;
        if (e.shootCd <= 0 && dist < 560) {
          if (e.type === "spawner") {
            e.shootCd = 4.6;
            if (enemies.length < 22) spawnEnemyAt(e.x - 24, e.y, "melee");
          } else if (e.type !== "melee" && e.type !== "exploder") {
            e.shootCd = e.type === "sniper" ? 2.4 : 1.9;
            const a = Math.atan2(dy, dx);
            const bs = e.type === "sniper" ? 410 : 250;
            spawnBullet({ x: e.x, y: e.y, vx: Math.cos(a) * bs, vy: Math.sin(a) * bs, r: 6, dmg: 11, fromPlayer: false, kind: "enemy", color: "#ff2a55", life: 3.0 });
          }
        }
      }

      // Update World Boss (Multi-Phase Attack Patterns)
      if (boss) {
        if (boss.hitFlash > 0) boss.hitFlash -= dt;
        const dx = player.x - boss.x;
        const targetX = Math.max(stageWidth - 780, Math.min(stageWidth - 110, player.x + (dx > 0 ? -240 : 240)));
        boss.x += (targetX - boss.x) * dt * (boss.phase === 2 ? 1.5 : 0.9);
        boss.y = GROUND_Y - 56 + Math.sin(runTime * 3) * 14;

        boss.attackCd -= dt;
        if (boss.attackCd <= 0) {
          boss.attackCd = boss.phase === 2 ? 1.55 : 2.25;
          const ang = Math.atan2(player.y - boss.y, player.x - boss.x);
          const pattern = boss.attackStep % 3;
          if (pattern === 0) {
            // Aimed fan barrage
            const spread = boss.phase === 2 ? 4 : 2;
            for (let k = -spread; k <= spread; k++) {
              const a = ang + k * 0.18;
              spawnBullet({ x: boss.x, y: boss.y, vx: Math.cos(a) * 290, vy: Math.sin(a) * 290, r: 9, dmg: 15, fromPlayer: false, kind: "boss", color: boss.color, life: 3.5 });
            }
          } else if (pattern === 1) {
            // Giant overhead rain / mortar
            for (let k = 0; k < (boss.phase === 2 ? 6 : 4); k++) {
              spawnBullet({
                x: boss.x - 100 - k * 115, y: 60,
                vx: (Math.random() - 0.5) * 40, vy: 220 + k * 22,
                r: 11, dmg: 16, fromPlayer: false, kind: "boss", color: boss.accent, life: 3.2
              });
            }
            triggerShake(8, 0.25);
          } else {
            // Summon minion or heal (Jungle Beast)
            if (boss.id === "jungle_beast" && boss.hp < boss.maxHp * 0.85) {
              boss.hp = Math.min(boss.maxHp, boss.hp + 60);
              spawnText(boss.x, boss.y - 55, "+60 REGEN!", "#22ff88", 14);
            } else if (enemies.length < 10) {
              spawnEnemyAt(boss.x - 60, boss.y, "drone");
            }
          }
          boss.attackStep++;
        }
      }
    }

    // Update Pooled Bullets
    for (let i = 0; i < MAX_BULLETS; i++) {
      const b = bullets[i];
      if (!b.active) continue;
      b.age += dt;
      b.life -= dt;
      if (b.life <= 0) {
        if (b.giant && b.kind === "bubble") {
          explodePixels(b.x, b.y, [b.color, "#ffffff", "#ffe600"], 12, 160);
        }
        b.active = false;
        continue;
      }

      if (b.gravity) b.vy += b.gravity * dt;
      if (b.wobble) b.vy += Math.sin(b.age * b.wobble) * 140 * dt;

      if (b.homing && b.fromPlayer) {
        let target = boss;
        let bestD = boss ? Math.hypot(boss.x - b.x, boss.y - b.y) : 99999;
        for (let j = 0; j < enemies.length; j++) {
          const d = Math.hypot(enemies[j].x - b.x, enemies[j].y - b.y);
          if (d < bestD) { bestD = d; target = enemies[j]; }
        }
        if (target && bestD < 520) {
          const a = Math.atan2(target.y - b.y, target.x - b.x);
          const spd = Math.hypot(b.vx, b.vy) || 340;
          b.vx += (Math.cos(a) * spd - b.vx) * Math.min(1, dt * 6);
          b.vy += (Math.sin(a) * spd - b.vy) * Math.min(1, dt * 6);
        }
        if (Math.random() < 0.5) spawnParticle(b.x, b.y, 0, 0, "#cbd5e1", 3, 0.25, 0);
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.y >= GROUND_Y) {
        if (b.kind === "water") {
          explodePixels(b.x, GROUND_Y, ["#00f5ff", "#ffffff"], 8, 120);
          if (puddles.length < 14) puddles.push({ x: b.x, w: 54, life: 4.5 });
        } else if (b.kind === "missile") {
          explodePixels(b.x, GROUND_Y, ["#ff7a00", "#ffe600", "#ffffff"], 14, 160);
        }
        b.active = false;
        continue;
      }

      if (b.fromPlayer) {
        // Hit destructible crates & barrels
        let hitSomething = false;
        for (let k = props.length - 1; k >= 0; k--) {
          if (Math.hypot(b.x - props[k].x, b.y - props[k].y) < b.r + 18) {
            damageProp(props[k], k, b.dmg);
            hitSomething = true;
            break;
          }
        }
        if (hitSomething) { b.active = false; continue; }

        // Hit Boss
        if (boss && Math.hypot(b.x - boss.x, b.y - boss.y) < boss.r + b.r) {
          hitBoss(b.dmg);
          if (b.kind === "missile") {
            AUDIO.explode();
            triggerShake(b.giant ? 14 : 6, 0.25);
            explodePixels(b.x, b.y, ["#ff7a00", "#ffe600", "#ff2a55", "#ffffff"], b.giant ? 36 : 14, 210);
          }
          b.active = false;
          continue;
        }
        // Hit Enemies
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + b.r) {
            hitEnemy(e, b.dmg, b.kind, b.vx >= 0 ? 1 : -1);
            if (b.kind === "missile" || b.giant) {
              AUDIO.explode();
              explodePixels(b.x, b.y, [b.color, "#ffe600", "#ffffff"], 16, 180);
            }
            b.active = false;
            break;
          }
        }
      } else {
        if (Math.hypot(b.x - player.x, b.y - player.y) < b.r + 14) {
          b.active = false;
          hurtPlayer(b.dmg);
        }
      }
    }

    // Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      pk.life -= dt;
      pk.vy += GRAVITY * 0.6 * dt;
      pk.y = Math.min(GROUND_Y - 12, pk.y + pk.vy * dt);
      if (pk.life <= 0) { pickups.splice(i, 1); continue; }
      if (Math.hypot(pk.x - player.x, pk.y - player.y) < 34) {
        AUDIO.pickup();
        if (pk.kind === "hp") { player.hp = Math.min(player.maxHp, player.hp + 30); spawnText(player.x, player.y - 30, "+30 HP!", "#22ff88"); }
        else if (pk.kind === "energy") { player.energy = Math.min(player.maxEnergy, player.energy + 35); spawnText(player.x, player.y - 30, "+35 ENERGY!", "#00f5ff"); }
        else if (pk.kind === "upgrade") { player.weaponLevel = Math.min(5, player.weaponLevel + 1); spawnText(player.x, player.y - 34, `WEAPON LV.${player.weaponLevel}!`, "#ff2bd6", 16); }
        else { score += 150; spawnText(player.x, player.y - 30, "+150 PTS!", "#ffe600"); }
        pickups.splice(i, 1);
      }
    }

    // Particles & Texts
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) continue;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) p.active = false;
    }
    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = texts[i];
      if (!t.active) continue;
      t.y += t.vy * dt;
      t.life -= dt;
      if (t.life <= 0) t.active = false;
    }

    // Online Co-op Network Sync (20Hz player state, 12Hz host world snapshot)
    if (mp.enabled && mp.send) {
      syncTick += dt;
      if (syncTick >= 0.05) {
        syncTick = 0;
        mp.send({
          type: "player_state",
          x: Math.round(player.x), y: Math.round(player.y),
          facing: player.facing, grounded: player.grounded,
          moving: Math.abs(player.vx) > 10,
          hp: Math.ceil(player.hp), maxHp: player.maxHp,
          downed: player.downed, charId: player.charId, skinId: player.skinId,
          weaponIdx: player.weaponIdx, name: player.name
        });
      }
      if (mp.isHost) {
        worldSyncTick += dt;
        if (worldSyncTick >= 0.085) {
          worldSyncTick = 0;
          mp.send({
            type: "world_sync",
            snapshot: {
              enemies: enemies.map((e) => ({ id: e.id, type: e.type, x: Math.round(e.x), y: Math.round(e.y), hp: Math.ceil(e.hp), maxHp: e.maxHp, r: e.r, bubbledTimer: e.bubbledTimer, rot: e.rot })),
              boss: boss ? { id: boss.id, name: boss.name, color: boss.color, accent: boss.accent, x: Math.round(boss.x), y: Math.round(boss.y), hp: Math.ceil(boss.hp), maxHp: boss.maxHp, r: boss.r } : null
            }
          });
        }
      }
    }

    hudTick += dt;
    if (hudTick >= 0.08) { hudTick = 0; pushHud(); }
  }

  function pushHud() {
    if (!callbacks.onHudUpdate || !player) return;
    const wpn = getWeapon();
    callbacks.onHudUpdate({
      charId: player.charId,
      skinId: player.skinId,
      name: player.name,
      hp: Math.ceil(player.hp),
      maxHp: player.maxHp,
      armor: Math.ceil(player.armor),
      maxArmor: player.maxArmor,
      energy: Math.floor(player.energy),
      weapon: wpn,
      weaponLevel: player.weaponLevel,
      worldName: world.shortName,
      progress: Math.min(1, player.x / Math.max(1, stageWidth - 300)),
      mode,
      wave,
      score: Math.round(score),
      kills,
      time: runTime,
      boss: boss ? { name: boss.name, hp: Math.max(0, Math.ceil(boss.hp)), maxHp: boss.maxHp } : null,
      peers: Array.from(mp.peers.values())
    });
  }

  // ------------------------------------------------------------
  // Multi-Layer Parallax Render + Entities
  // ------------------------------------------------------------
  function renderParallax() {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    grad.addColorStop(0, world.skyTop);
    grad.addColorStop(1, world.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Far Layer (Pyramids / Volcanoes / Giant Trees / Ruins)
    ctx.fillStyle = world.farColor;
    const farOff = -(camX * 0.2) % 320;
    for (let x = farOff - 320; x < VIEW_W + 320; x += 320) {
      if (world.theme === "egypt") {
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x + 140, 210); ctx.lineTo(x + 280, GROUND_Y); ctx.fill();
      } else if (world.theme === "lava") {
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x + 110, 190); ctx.lineTo(x + 170, 190); ctx.lineTo(x + 280, GROUND_Y); ctx.fill();
      } else if (world.theme === "jungle") {
        ctx.fillRect(x + 60, 180, 44, GROUND_Y - 180);
        ctx.beginPath(); ctx.arc(x + 82, 175, 78, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(x + 40, 260, 160, GROUND_Y - 260);
        ctx.fillRect(x + 210, 320, 80, GROUND_Y - 320);
      }
    }

    // Mid Layer
    ctx.fillStyle = world.midColor;
    const midOff = -(camX * 0.45) % 240;
    for (let x = midOff - 240; x < VIEW_W + 240; x += 240) {
      ctx.fillRect(x + 20, GROUND_Y - 95, 70, 95);
      ctx.fillRect(x + 130, GROUND_Y - 58, 85, 58);
    }
  }

  function render() {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * shakeAmp * 2, (Math.random() - 0.5) * shakeAmp * 2);
    }

    window.PMWorlds.renderBackground(ctx, world, state === "menu" ? menuTime * 55 : camX, state === "menu" ? menuTime : runTime, VIEW_W, VIEW_H, GROUND_Y);

    if (state === "menu") {
      window.PMWorlds.renderTerrain(ctx, world, VIEW_W, VIEW_H, GROUND_Y, menuTime);
      // Animated 4-Hero Parade Showcase on Main Menu!
      const ids = ["skinny", "belly", "kid", "badass"];
      const wpns = ["bubble", "missile", "water", "whip"];
      ids.forEach((id, idx) => {
        const hx = ((menuTime * 85 + idx * 140) % (VIEW_W + 180)) - 90;
        const pose = Math.floor(menuTime * 8 + idx) % 2 === 0 ? "run1" : "run2";
        const sp = SPRITES.getCharSprite(id, "default", pose);
        const wsp = SPRITES.get(`wpn_${wpns[idx]}`);
        if (sp) ctx.drawImage(sp, Math.round(hx - sp.width / 2), Math.round(GROUND_Y - sp.height));
        if (wsp && sp) ctx.drawImage(wsp, Math.round(hx + 8), Math.round(GROUND_Y - sp.height * 0.56));
      });
      ctx.restore();
      return;
    }

    // World Space Camera Transform
    ctx.save();
    ctx.translate(-Math.round(camX), 0);

    // Detailed Pixel Block Ground & Platforms
    window.PMWorlds.renderTerrain(ctx, world, stageWidth, VIEW_H, GROUND_Y, runTime);

    platforms.forEach((pl) => {
      ctx.fillStyle = "#14110f";
      ctx.fillRect(pl.x - 2, pl.y - 2, pl.w + 4, pl.h + 4);
      ctx.fillStyle = world.groundTop;
      ctx.fillRect(pl.x, pl.y, pl.w, 6);
      ctx.fillStyle = world.groundBody;
      ctx.fillRect(pl.x, pl.y + 6, pl.w, pl.h - 6);
    });

    // Water Puddles
    puddles.forEach((pd) => {
      ctx.fillStyle = "rgba(56, 189, 248, 0.7)";
      ctx.fillRect(pd.x - pd.w / 2, GROUND_Y - 4, pd.w, 6);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(pd.x - pd.w / 3, GROUND_Y - 3, pd.w / 3, 2);
    });

    // Hazards
    hazards.forEach((hz) => {
      ctx.fillStyle = hz.type === "lava" ? "#ff5500" : (hz.type === "poison" ? "#22ff88" : "#ef4444");
      ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
    });

    // Destructible Crates & Explosive Barrels
    props.forEach((pr) => {
      const sp = SPRITES.get(pr.kind === "barrel" ? "prop_barrel" : "prop_crate");
      if (sp) ctx.drawImage(sp, Math.round(pr.x - sp.width / 2), Math.round(pr.y - sp.height / 2));
    });

    // Pixel Art Pickups (NO emojis!)
    pickups.forEach((pk) => {
      const psp = SPRITES.get(`pk_${pk.kind}`);
      const bob = Math.sin(runTime * 7 + pk.x) * 3;
      if (psp) {
        ctx.drawImage(psp, Math.round(pk.x - psp.width / 2), Math.round(pk.y - psp.height / 2 + bob));
      }
    });

    // Animated 2-Frame Enemies
    const animF = Math.floor(runTime * 7) % 2;
    enemies.forEach((e) => {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot || 0);
      const sp = SPRITES.get(`en_${e.type}_${animF}`);
      if (sp) {
        if (e.hitFlash > 0) ctx.filter = "brightness(2.2)";
        ctx.scale(e.facing || 1, 1);
        ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
      }
      ctx.filter = "none";
      if (e.bubbledTimer > 0) {
        ctx.strokeStyle = "#7dd3fc";
        ctx.fillStyle = "rgba(125, 211, 252, 0.38)";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, e.r + 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    });

    // Massive Boss
    if (boss) {
      ctx.save();
      ctx.translate(boss.x, boss.y);
      ctx.strokeStyle = boss.color;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, boss.r + 12 + Math.sin(runTime * 8) * 4, 0, Math.PI * 2); ctx.stroke();
      const bsp = SPRITES.get(`boss_${boss.id}`);
      if (bsp) {
        if (boss.hitFlash > 0) ctx.filter = "brightness(2.2)";
        ctx.drawImage(bsp, -bsp.width / 2, -bsp.height / 2);
      }
      ctx.restore();
    }

    // Remote Co-op Teammates
    mp.peers.forEach((pr) => {
      const wId = (DATA.WEAPONS[pr.weaponIdx || 0] || DATA.WEAPONS[0]).id;
      drawHero(pr.x, pr.y, pr.charId, pr.skinId, wId, pr.facing, pr.grounded, pr.moving, 0, pr.downed, pr.name, false);
    });

    // Local Player
    if (player) {
      drawHero(player.x, player.y, player.charId, player.skinId, getWeapon().id, player.facing, player.grounded, Math.abs(player.vx) > 10, player.recoil, player.downed, player.name, true);
    }

    // Muzzle Flashes
    muzzleFlashes.forEach((mf) => {
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(mf.x, mf.y, mf.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = mf.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    });

    // Whip Arcs
    whipArcs.forEach((w) => {
      ctx.save();
      ctx.strokeStyle = w.color;
      ctx.lineWidth = 5;
      ctx.globalAlpha = w.life / w.maxLife;
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.quadraticCurveTo(w.x + w.dir * w.reach * 0.55, w.y - 34, w.x + w.dir * w.reach, w.y + 8);
      ctx.stroke();
      ctx.restore();
    });

    // Tsunami Chaos Wave
    if (tsunamiWave) {
      const grad = ctx.createLinearGradient(tsunamiWave.x - 140, 0, tsunamiWave.x + 30, 0);
      grad.addColorStop(0, "rgba(0, 140, 255, 0)");
      grad.addColorStop(0.65, "rgba(0, 220, 255, 0.78)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0.95)");
      ctx.fillStyle = grad;
      ctx.fillRect(tsunamiWave.x - 140, 80, 175, GROUND_Y - 80);
    }

    // Bullets
    for (let i = 0; i < MAX_BULLETS; i++) {
      const b = bullets[i];
      if (!b.active) continue;
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.kind === "bubble") {
        ctx.fillStyle = b.color;
        ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 0, b.r * 0.45, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Floating Texts
    ctx.textAlign = "center";
    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = texts[i];
      if (!t.active) continue;
      ctx.globalAlpha = Math.min(1, (t.life / t.maxLife) * 1.4);
      ctx.font = `700 ${t.size}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#090714";
      ctx.fillText(t.text, t.x + 2, t.y + 2);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore(); // End Camera Transform

    // Screen-Space Co-op Combo Banner & Damage Flash
    if (comboBanner.timer > 0) {
      ctx.fillStyle = "rgba(10, 6, 24, 0.85)";
      ctx.fillRect(0, 86, VIEW_W, 44);
      ctx.font = `700 20px "Chakra Petch", sans-serif`;
      ctx.fillStyle = comboBanner.color;
      ctx.textAlign = "center";
      ctx.fillText(comboBanner.text, VIEW_W / 2, 115);
    }

    if (damageFlash > 0) {
      ctx.fillStyle = `rgba(255, 42, 85, ${damageFlash * 0.85})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    ctx.restore();
  }

  function drawHero(x, y, charId, skinId, weaponId, facing, grounded, moving, recoil, downed, name, isLocal) {
    ctx.save();
    ctx.translate(x, y);
    let pose = "idle";
    if (!grounded) pose = "jump";
    else if (recoil > 0.35) pose = "shoot";
    else if (moving) pose = Math.floor(runTime * 10) % 2 === 0 ? "run1" : "run2";

    const sp = SPRITES.getCharSprite(charId || "skinny", skinId || "default", pose);
    const wsp = SPRITES.get(`wpn_${weaponId || "bubble"}`);
    if (sp) {
      ctx.save();
      if (isLocal && player.invuln > 0 && Math.floor(runTime * 20) % 2 === 0) ctx.globalAlpha = 0.5;
      if (downed) ctx.rotate(Math.PI / 2);
      ctx.scale(facing || 1, 1);
      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.32)";
      ctx.fillRect(-14, sp.height / 2 - 4, 28, 6);
      ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
      if (wsp && !downed) {
        const kickX = -(recoil || 0) * 5;
        ctx.drawImage(wsp, 4 + kickX, -6);
      }
      ctx.restore();
    }
    ctx.font = `700 12px "Chakra Petch", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#14110f";
    ctx.fillText(downed ? `${name} [F: CỨU]` : name, 1, -35);
    ctx.fillStyle = downed ? "#ef4444" : (isLocal ? "#facc15" : "#38bdf8");
    ctx.fillText(downed ? `${name} [F: CỨU]` : name, 0, -36);
    ctx.restore();
  }

  // Fixed-cap 60FPS RAF Loop
  let lastTs = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Keyboard Listeners (A/D, W/Space, S, J, K, Q/E, F, ESC)
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (state === "playing" && player && !player.downed) {
      if ((e.code === "KeyW" || e.code === "Space" || e.code === "ArrowUp") && !e.repeat) {
        e.preventDefault();
        if (player.jumpsLeft > 0) {
          player.vy = -player.charDef.jumpPower;
          player.grounded = false;
          player.jumpsLeft--;
          AUDIO.jump();
        }
      } else if (e.code === "KeyK" && !e.repeat) {
        triggerSpecial(getWeapon().id, player.x, player.y, false);
      } else if ((e.code === "KeyQ" || e.code === "KeyE") && !e.repeat) {
        player.weaponIdx = (player.weaponIdx + (e.code === "KeyE" ? 1 : DATA.WEAPONS.length - 1)) % DATA.WEAPONS.length;
        spawnText(player.x, player.y - 36, `${getWeapon().icon} ${getWeapon().name}`, getWeapon().color, 14);
      } else if (e.code === "KeyF" && !e.repeat && mp.enabled) {
        mp.peers.forEach((pr) => {
          if (pr.downed && Math.hypot(pr.x - player.x, pr.y - player.y) < 90 && mp.send) {
            mp.send({ type: "revive_peer", targetId: pr.id });
            spawnText(pr.x, pr.y - 40, "REVIVED!! ❤️", "#22ff88", 16);
          }
        });
      }
    }
    if (e.code === "Escape") {
      if (state === "playing") { state = "paused"; if (callbacks.onPause) callbacks.onPause(true); }
      else if (state === "paused") { state = "playing"; if (callbacks.onPause) callbacks.onPause(false); }
    }
  });

  window.addEventListener("keyup", (e) => { keys[e.code] = false; });

  return {
    init(cbs) { callbacks = cbs || {}; },
    startRun,
    triggerSpecialBtn() { if (state === "playing" && player) triggerSpecial(getWeapon().id, player.x, player.y, false); },
    switchWeapon() { if (state === "playing" && player) player.weaponIdx = (player.weaponIdx + 1) % DATA.WEAPONS.length; },
    pause() { if (state === "playing") { state = "paused"; if (callbacks.onPause) callbacks.onPause(true); } },
    resume() { if (state === "paused") { state = "playing"; if (callbacks.onPause) callbacks.onPause(false); } },
    goMenu() { state = "menu"; AUDIO.startBgm("menu"); },
    setTouch(patch) { Object.assign(touchInput, patch); },
    // Network message handlers from net.js
    onPeerState(msg) { mp.peers.set(msg.id, msg); },
    onPeerShoot(msg) {
      if (state === "playing") fireWeapon(true, { x: msg.x, y: msg.y, facing: msg.facing, weaponIdx: msg.weaponIdx, weaponLevel: msg.weaponLevel || 1 });
    },
    onPeerSpecial(msg) {
      if (state === "playing") triggerSpecial(msg.weaponId, msg.x, msg.y, true);
    },
    onCoopCombo(msg) {
      if (state === "playing") triggerCoopCombo(msg.comboId);
    },
    onPeerRevived(msg) {
      if (player && msg.targetId === player.id) {
        player.downed = false;
        player.hp = Math.round(player.maxHp * 0.6);
        spawnText(player.x, player.y - 40, "ĐƯỢC CỨU SỐNG! ❤️", "#22ff88", 16);
      }
    },
    onWorldSync(snap) {
      if (!mp.isHost && snap) {
        enemies = (snap.enemies || []).map((e) => ({ ...e, hitFlash: 0 }));
        boss = snap.boss ? { ...snap.boss, hitFlash: 0 } : null;
      }
    },
    onPeerDamageEnemy(msg) {
      if (!mp.isHost) return;
      if (msg.isBoss && boss) hitBoss(msg.dmg);
      else {
        const e = enemies.find((x) => x.id === msg.enemyId);
        if (e) hitEnemy(e, msg.dmg, msg.kind, msg.dir);
      }
    },
    removePeer(id) { mp.peers.delete(id); }
  };
})();
