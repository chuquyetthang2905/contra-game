/* ============================================================
   PIXEL MAYHEM – ARCADE UI, CUSTOMIZATION & CO-OP LOBBY
   ============================================================ */

(() => {
  const DATA = window.PM_DATA;
  const SPRITES = window.PMSprites;
  const AUDIO = window.PMAudio;
  const NET = window.PMNet;
  const ENGINE = window.PMEngine;

  const STORAGE_KEY = "pm_profile_v1";
  let profile = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"name":"","charId":"skinny","skinId":"default","weaponId":"bubble","worldId":"egypt"}');
  let isReady = false;
  let lastRunMode = "campaign";
  let lastRunMp = false;

  function saveProfile() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    updateSummary();
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  const hud = document.getElementById("hud");
  const mainMenu = document.getElementById("mainMenu");
  const heroModal = document.getElementById("heroModal");
  const worldModal = document.getElementById("worldModal");
  const coopModal = document.getElementById("coopModal");
  const scoreModal = document.getElementById("scoreModal");
  const settingsModal = document.getElementById("settingsModal");
  const pauseModal = document.getElementById("pauseModal");
  const resultModal = document.getElementById("resultModal");

  const modals = [mainMenu, heroModal, worldModal, coopModal, scoreModal, settingsModal, pauseModal, resultModal];
  function showOnly(panel) {
    modals.forEach((m) => m.classList.add("hidden"));
    if (panel) panel.classList.remove("hidden");
  }

  const nameInput = document.getElementById("playerNameInput");
  nameInput.value = profile.name || "";
  nameInput.addEventListener("input", () => {
    profile.name = nameInput.value.trim().slice(0, 16);
    saveProfile();
  });

  function updateSummary() {
    const ch = DATA.CHARACTERS.find((c) => c.id === profile.charId) || DATA.CHARACTERS[0];
    const wp = DATA.WEAPONS.find((w) => w.id === profile.weaponId) || DATA.WEAPONS[0];
    const wd = DATA.WORLDS.find((w) => w.id === profile.worldId) || DATA.WORLDS[0];
    document.getElementById("loadoutSummary").textContent = `${ch.name} • ${wp.icon} ${wp.name} • ${wd.shortName}`;
  }

  // Render Hero, Skin & Weapon Grids
  function renderHeroAndWeapon() {
    const hg = document.getElementById("heroGrid");
    hg.innerHTML = "";
    DATA.CHARACTERS.forEach((c) => {
      const sel = c.id === profile.charId;
      const card = document.createElement("div");
      card.className = `card ${sel ? "selected" : ""}`;
      card.innerHTML = `
        <img class="pixel-img" src="${SPRITES.getCharDataURL(c.id, sel ? profile.skinId : "default", "idle")}" alt="${c.name}" />
        <h4>${c.name}</h4>
        <p>${c.tagline}</p>
        <div class="stats">HP ${c.hp} • ARM ${c.armor} • SPD ${c.speed} ${c.maxJumps > 1 ? "• 2x JUMP" : ""}</div>
      `;
      card.addEventListener("click", () => {
        profile.charId = c.id;
        profile.skinId = "default";
        saveProfile();
        renderHeroAndWeapon();
      });
      hg.appendChild(card);
    });

    const curChar = DATA.CHARACTERS.find((c) => c.id === profile.charId) || DATA.CHARACTERS[0];
    const sr = document.getElementById("skinRow");
    sr.innerHTML = "";
    curChar.skins.forEach((sk) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `skin-btn ${sk.id === profile.skinId ? "active" : ""}`;
      btn.textContent = sk.name;
      btn.addEventListener("click", () => {
        profile.skinId = sk.id;
        saveProfile();
        renderHeroAndWeapon();
      });
      sr.appendChild(btn);
    });

    const wg = document.getElementById("weaponGrid");
    wg.innerHTML = "";
    DATA.WEAPONS.forEach((w) => {
      const sel = w.id === profile.weaponId;
      const card = document.createElement("div");
      card.className = `card ${sel ? "selected" : ""}`;
      card.innerHTML = `
        <img class="pixel-img wpn-card-img" src="${SPRITES.getWeaponDataURL(w.id, true)}" alt="${w.name}" />
        <h4>${w.name}</h4>
        <p>${w.category}</p>
        <div class="stats">SPECIAL: ${w.specialName}</div>
        <p style="margin-top:4px">${w.specialDesc}</p>
      `;
      card.addEventListener("click", () => {
        profile.weaponId = w.id;
        saveProfile();
        renderHeroAndWeapon();
      });
      wg.appendChild(card);
    });
  }

  // Render 4 Worlds
  function renderWorlds() {
    const wg = document.getElementById("worldGrid");
    wg.innerHTML = "";
    DATA.WORLDS.forEach((w) => {
      const sel = w.id === profile.worldId;
      const card = document.createElement("div");
      card.className = `card ${sel ? "selected" : ""}`;
      card.style.borderColor = sel ? "#22ff88" : w.boss.color;
      card.innerHTML = `
        <img class="pixel-img" src="${SPRITES.getDataURL(`boss_${w.boss.id}`)}" alt="${w.boss.name}" />
        <h4>${w.name}</h4>
        <p>Hazards: ${w.hazardName}</p>
        <div class="stats">BOSS: ${w.boss.name} (HP ${w.boss.hp})</div>
        <p>${w.boss.desc}</p>
      `;
      card.addEventListener("click", () => {
        profile.worldId = w.id;
        saveProfile();
        renderWorlds();
      });
      wg.appendChild(card);
    });
  }

  // Lobby World Selector
  const lobbyWorldSel = document.getElementById("lobbyWorldSelect");
  const lobbyModeSel = document.getElementById("lobbyModeSelect");
  DATA.WORLDS.forEach((w) => {
    const o = document.createElement("option");
    o.value = w.id;
    o.textContent = w.name;
    lobbyWorldSel.appendChild(o);
  });
  lobbyWorldSel.addEventListener("change", () => NET.updateProfile({ worldId: lobbyWorldSel.value }));
  lobbyModeSel.addEventListener("change", () => NET.updateProfile({ mode: lobbyModeSel.value }));

  function renderLobby(room, myId) {
    document.getElementById("coopEntryBox").classList.add("hidden");
    document.getElementById("coopRoomBox").classList.remove("hidden");
    document.getElementById("lobbyRoomCode").textContent = room.code;
    lobbyWorldSel.value = room.worldId;
    lobbyModeSel.value = room.mode;

    const isHost = room.hostId === myId;
    lobbyWorldSel.disabled = !isHost;
    lobbyModeSel.disabled = !isHost;
    document.getElementById("btnHostStart").classList.toggle("hidden", !isHost);

    const grid = document.getElementById("lobbyPlayersGrid");
    grid.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      const p = room.players[i];
      const div = document.createElement("div");
      div.className = `card ${p && p.ready ? "selected" : ""}`;
      if (p) {
        const wp = DATA.WEAPONS.find((w) => w.id === p.weaponId) || DATA.WEAPONS[0];
        div.innerHTML = `
          <img class="pixel-img" src="${SPRITES.getCharDataURL(p.charId, p.skinId || "default", "idle")}" alt="${p.name}" />
          <h4>${p.name} ${p.id === room.hostId ? "👑" : ""}</h4>
          <p>${wp.icon} ${wp.name}</p>
          <div class="stats" style="color:${p.ready ? "#22ff88" : "#ffe600"}">${p.ready ? "✔ READY" : "WAITING..."}</div>
        `;
      } else {
        div.innerHTML = `<div style="padding:28px 0;color:#64748b">OPEN SLOT #${i + 1}</div>`;
      }
      grid.appendChild(div);
    }
  }

  // Start Solo Run
  function startSolo(gameMode) {
    lastRunMode = gameMode;
    lastRunMp = false;
    showOnly(null);
    hud.classList.remove("hidden");
    ENGINE.startRun({
      charId: profile.charId,
      skinId: profile.skinId,
      weaponId: profile.weaponId,
      worldId: profile.worldId,
      mode: gameMode,
      playerName: profile.name || "Hero",
      isMultiplayer: false
    });
  }

  // Menu Button Wiring
  document.getElementById("btnPlayCampaign").addEventListener("click", () => startSolo("campaign"));
  document.getElementById("btnPlaySurvival").addEventListener("click", () => startSolo("survival"));
  document.getElementById("btnSelectHero").addEventListener("click", () => { renderHeroAndWeapon(); showOnly(heroModal); });
  document.getElementById("btnSelectWorld").addEventListener("click", () => { renderWorlds(); showOnly(worldModal); });
  document.getElementById("btnOnlineCoop").addEventListener("click", () => {
    NET.connect();
    document.getElementById("coopEntryBox").classList.remove("hidden");
    document.getElementById("coopRoomBox").classList.add("hidden");
    showOnly(coopModal);
  });
  document.getElementById("btnSettings").addEventListener("click", () => showOnly(settingsModal));
  document.getElementById("btnScores").addEventListener("click", async () => {
    showOnly(scoreModal);
    const list = document.getElementById("scoreList");
    list.innerHTML = `<p style="color:#94a3b8">Đang tải bảng xếp hạng...</p>`;
    try {
      const r = await fetch("/api/scores", { cache: "no-store" });
      const d = await r.json();
      if (!d.scores?.length) { list.innerHTML = `<p style="color:#94a3b8">Chưa có kỷ lục nào!</p>`; return; }
      list.innerHTML = d.scores.map((s, i) => `
        <div class="score-row">
          <span>#${i + 1} <b>${s.name}</b> • ${s.char} • ${s.world} (${s.mode})</span>
          <strong>${Number(s.score).toLocaleString()} PTS</strong>
        </div>
      `).join("");
    } catch {
      list.innerHTML = `<p style="color:#94a3b8">Chưa kết nối được server xếp hạng.</p>`;
    }
  });

  document.querySelectorAll("[data-close-menu]").forEach((b) => b.addEventListener("click", () => showOnly(mainMenu)));

  // Co-op Room Buttons
  document.getElementById("btnCreateRoom").addEventListener("click", () => {
    isReady = true;
    NET.createRoom({ name: profile.name || "Host", charId: profile.charId, skinId: profile.skinId, weaponId: profile.weaponId, worldId: profile.worldId, mode: "campaign" });
  });
  document.getElementById("btnJoinRoom").addEventListener("click", () => {
    const code = document.getElementById("roomCodeInput").value.trim().toUpperCase();
    if (!code) return;
    isReady = false;
    NET.joinRoom({ code, name: profile.name || "Player", charId: profile.charId, skinId: profile.skinId, weaponId: profile.weaponId });
  });
  document.getElementById("btnReadyToggle").addEventListener("click", () => {
    isReady = !isReady;
    NET.updateProfile({ ready: isReady, charId: profile.charId, skinId: profile.skinId, weaponId: profile.weaponId });
  });
  document.getElementById("btnHostStart").addEventListener("click", () => NET.startGame());
  document.getElementById("btnLeaveCoop").addEventListener("click", () => { NET.leaveRoom(); showOnly(mainMenu); });

  // Settings
  document.getElementById("optSfx").addEventListener("change", (e) => AUDIO.setSfx(e.target.checked));
  document.getElementById("optBgm").addEventListener("change", (e) => AUDIO.setBgm(e.target.checked));

  // Pause & Results
  document.getElementById("hudPauseBtn").addEventListener("click", () => ENGINE.pause());
  document.getElementById("btnResume").addEventListener("click", () => ENGINE.resume());
  document.getElementById("btnPauseMenu").addEventListener("click", () => { ENGINE.goMenu(); hud.classList.add("hidden"); showOnly(mainMenu); });
  document.getElementById("btnResMenu").addEventListener("click", () => { ENGINE.goMenu(); hud.classList.add("hidden"); showOnly(mainMenu); });
  document.getElementById("btnRetryStage").addEventListener("click", () => startSolo(lastRunMode));
  document.getElementById("btnNextWorld").addEventListener("click", () => {
    const idx = DATA.WORLDS.findIndex((w) => w.id === profile.worldId);
    profile.worldId = DATA.WORLDS[(idx + 1) % DATA.WORLDS.length].id;
    saveProfile();
    startSolo("campaign");
  });

  // Mobile Touch Controls
  function bindTouch(id, key) {
    const el = document.getElementById(id);
    el.addEventListener("touchstart", (e) => { e.preventDefault(); ENGINE.setTouch({ [key]: true }); }, { passive: false });
    el.addEventListener("touchend", (e) => { e.preventDefault(); ENGINE.setTouch({ [key]: false }); }, { passive: false });
  }
  bindTouch("btnLeft", "left");
  bindTouch("btnRight", "right");
  bindTouch("btnShoot", "shoot");
  document.getElementById("btnJump").addEventListener("touchstart", (e) => {
    e.preventDefault();
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space" }));
  }, { passive: false });
  document.getElementById("btnSpecial").addEventListener("touchstart", (e) => {
    e.preventDefault();
    ENGINE.triggerSpecialBtn();
  }, { passive: false });

  // Wire WebSocket Client Callbacks
  NET.init({
    onStatus(online) {
      const el = document.getElementById("coopConnectStatus");
      el.textContent = online ? "🟢 Đã kết nối Server Co-op WebSocket (Sẵn sàng 2–4 người)" : "🔴 Mất kết nối WebSocket (chỉ chơi được Offline)";
      el.style.color = online ? "#22ff88" : "#ff2a55";
    },
    onRoomUpdate(room, myId) { renderLobby(room, myId); },
    onError(msg) { alert(msg); },
    onGameStarted(msg, myId) {
      lastRunMode = msg.mode;
      lastRunMp = true;
      showOnly(null);
      hud.classList.remove("hidden");
      ENGINE.startRun({
        charId: profile.charId,
        skinId: profile.skinId,
        weaponId: profile.weaponId,
        worldId: msg.worldId,
        mode: msg.mode,
        playerName: profile.name || `P${myId}`,
        isMultiplayer: true,
        isHost: msg.room.hostId === myId,
        myId,
        netSend: NET.send
      });
    }
  });

  // Wire Engine Callbacks
  ENGINE.init({
    onHudUpdate(h) {
      document.getElementById("hudPortrait").src = SPRITES.getCharDataURL(h.charId, h.skinId, "idle");
      document.getElementById("hudHpTxt").textContent = `${h.hp}/${h.maxHp}`;
      document.getElementById("hudHpFill").style.width = `${Math.max(0, (h.hp / h.maxHp) * 100)}%`;
      document.getElementById("hudArmorTxt").textContent = h.armor;
      document.getElementById("hudArmorFill").style.width = `${h.maxArmor ? Math.max(0, (h.armor / h.maxArmor) * 100) : 0}%`;
      document.getElementById("hudEnergyTxt").textContent = h.energy >= 100 ? "READY!" : `${h.energy}%`;
      document.getElementById("hudEnergyFill").style.width = `${h.energy}%`;

      document.getElementById("hudWorld").textContent = h.mode === "survival" ? `WAVE ${h.wave}` : h.worldName;
      const wImg = document.getElementById("hudWeaponImg");
      if (wImg) wImg.src = SPRITES.getWeaponDataURL(h.weapon.id, true);
      document.getElementById("hudWeapon").textContent = `LV.${h.weaponLevel}`;
      const stFill = document.getElementById("hudStageFill");
      if (stFill) stFill.style.width = `${Math.round((h.progress || 0) * 100)}%`;
      document.getElementById("hudKills").textContent = h.kills;
      document.getElementById("hudScore").textContent = h.score.toLocaleString();

      const bossHud = document.getElementById("bossHud");
      if (h.boss) {
        bossHud.classList.remove("hidden");
        document.getElementById("bossHudName").textContent = h.boss.name;
        document.getElementById("bossHudHp").textContent = `${h.boss.hp}/${h.boss.maxHp}`;
        document.getElementById("bossHudFill").style.width = `${Math.max(0, (h.boss.hp / h.boss.maxHp) * 100)}%`;
      } else {
        bossHud.classList.add("hidden");
      }

      const teamHud = document.getElementById("teamHud");
      teamHud.innerHTML = (h.peers || []).map((p) =>
        `<span class="peer-chip">${p.name}: ${p.downed ? "💀" : `${p.hp}HP`}</span>`
      ).join("");
    },
    onPause(paused) {
      if (paused) pauseModal.classList.remove("hidden");
      else pauseModal.classList.add("hidden");
    },
    async onStageEnd(res) {
      document.getElementById("resTitle").textContent = res.victory ? "🏆 STAGE CLEARED!" : "💀 MISSION FAILED";
      document.getElementById("resSub").textContent = res.victory
        ? `Bạn đã hạ gục ${res.bossName}!`
        : "Hãy nâng cấp vũ khí hoặc rủ thêm đồng đội Co-op nhé!";
      document.getElementById("resScore").textContent = res.score.toLocaleString();
      document.getElementById("resTime").textContent = formatTime(res.time);
      document.getElementById("resKills").textContent = res.kills;
      document.getElementById("resDmg").textContent = Math.round(res.damageDealt).toLocaleString();
      document.getElementById("btnNextWorld").classList.toggle("hidden", !(res.victory && res.mode === "campaign"));
      resultModal.classList.remove("hidden");

      const ch = DATA.CHARACTERS.find((c) => c.id === profile.charId) || DATA.CHARACTERS[0];
      const wd = DATA.WORLDS.find((w) => w.id === res.worldId) || DATA.WORLDS[0];
      try {
        await fetch("/api/scores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: profile.name || "Hero",
            score: res.score,
            mode: res.mode,
            world: wd.shortName,
            char: ch.name,
            kills: res.kills,
            time: Math.round(res.time)
          })
        });
      } catch {}
    }
  });

  updateSummary();
})();
