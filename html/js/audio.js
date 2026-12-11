/* ============================================================
   PIXEL MAYHEM – ARCADE SFX & WORLD CHIPTUNE MUSIC ENGINE
   ============================================================ */

window.PMAudio = (() => {
  let ctx = null;
  let sfxOn = true;
  let bgmOn = true;
  let bgmTimer = null;
  let bgmStep = 0;
  let currentTrack = "menu";

  const TRACKS = {
    menu: [261, 329, 392, 523, 392, 329, 293, 349],
    egypt: [293, 311, 370, 392, 440, 392, 370, 311],
    lava: [220, 261, 311, 293, 220, 329, 311, 261],
    jungle: [261, 329, 392, 440, 523, 440, 392, 329],
    wasteland: [196, 233, 293, 349, 293, 261, 233, 196],
    boss: [164, 196, 233, 261, 311, 261, 233, 196]
  };

  function ensure() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = "square", vol = 0.055, slideTo = null) {
    if (!sfxOn) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(35, slideTo), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function startBgm(track = "menu") {
    currentTrack = TRACKS[track] ? track : "menu";
    if (!bgmOn) return;
    if (bgmTimer) clearInterval(bgmTimer);
    const c = ensure();
    if (!c) return;
    bgmTimer = setInterval(() => {
      if (!bgmOn || !ctx || ctx.state !== "running") return;
      const notes = TRACKS[currentTrack] || TRACKS.menu;
      const f = notes[bgmStep % notes.length];
      const now = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = currentTrack === "boss" ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.022, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.15);
      bgmStep++;
    }, currentTrack === "boss" ? 135 : 175);
  }

  function stopBgm() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  }

  return {
    setSfx(v) { sfxOn = !!v; },
    setBgm(v) { bgmOn = !!v; if (!bgmOn) stopBgm(); else startBgm(currentTrack); },
    startBgm,
    stopBgm,
    jump() { tone(320, 0.12, "square", 0.045, 620); },
    land() { tone(120, 0.08, "triangle", 0.05, 65); },
    bubble() { tone(520, 0.09, "sine", 0.055, 980); },
    whip() { tone(880, 0.11, "sawtooth", 0.06, 220); },
    water() { tone(440, 0.08, "triangle", 0.045, 290); },
    missile() { tone(260, 0.14, "sawtooth", 0.055, 640); },
    explode() { tone(150, 0.22, "sawtooth", 0.075, 42); },
    hit() { tone(210, 0.07, "square", 0.04, 110); },
    hurt() { tone(180, 0.2, "sawtooth", 0.075, 60); },
    pickup() {
      tone(660, 0.08, "triangle", 0.055);
      setTimeout(() => tone(990, 0.1, "triangle", 0.055), 60);
    },
    special() {
      [440, 660, 880, 1174].forEach((f, i) => setTimeout(() => tone(f, 0.12, "square", 0.055), i * 55));
    },
    coopCombo() {
      [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.14, "square", 0.065), i * 60));
    },
    victory() {
      [523, 659, 784, 1046, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.15, "triangle", 0.06), i * 95));
    }
  };
})();
