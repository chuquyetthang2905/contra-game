/* ============================================================
   PIXEL MAYHEM – 5-LAYER PIXEL ART PARALLAX ENVIRONMENT RENDERER
   Distinct Architectural, Natural & Atmospheric Layers for 4 Worlds
   ============================================================ */

window.PMWorlds = (() => {
  // Deterministic atmospheric particles (sand, embers, leaves/fireflies, dust)
  const ambients = Array.from({ length: 48 }, (_, i) => ({
    x: (i * 97) % 1040,
    y: (i * 61) % 500,
    s: 2 + (i % 3),
    spd: 24 + (i % 5) * 16,
    phase: i * 0.7
  }));

  function renderBackground(ctx, world, camX, time, VIEW_W, VIEW_H, GROUND_Y) {
    const theme = world.theme;

    // LAYER 1: Rich Atmospheric Sky + Celestial Feature (Sun / Volcanic Glow / Misty Canopy / Dust Sun)
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    if (theme === "egypt") {
      sky.addColorStop(0, "#1d3557");
      sky.addColorStop(0.45, "#e07a24");
      sky.addColorStop(1, "#fcd34d");
    } else if (theme === "lava") {
      sky.addColorStop(0, "#12060a");
      sky.addColorStop(0.5, "#6b1111");
      sky.addColorStop(1, "#ea580c");
    } else if (theme === "jungle") {
      sky.addColorStop(0, "#0c4a3e");
      sky.addColorStop(0.55, "#15803d");
      sky.addColorStop(1, "#bef264");
    } else {
      sky.addColorStop(0, "#3f2e26");
      sky.addColorStop(0.5, "#9a5b32");
      sky.addColorStop(1, "#f5c28b");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

    // Pixel Sun / Volcanic Moon / Sunbeams
    if (theme === "egypt") {
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(770, 56, 68, 68);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(782, 68, 44, 44);
    } else if (theme === "lava") {
      ctx.fillStyle = "rgba(255, 120, 0, 0.35)";
      ctx.fillRect(0, GROUND_Y - 120, VIEW_W, 120);
    } else if (theme === "jungle") {
      ctx.fillStyle = "rgba(254, 249, 195, 0.14)";
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(140 + i * 260, 0);
        ctx.lineTo(220 + i * 260, 0);
        ctx.lineTo(90 + i * 260, GROUND_Y);
        ctx.lineTo(10 + i * 260, GROUND_Y);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "#fde68a";
      ctx.globalAlpha = 0.6;
      ctx.fillRect(180, 72, 54, 54);
      ctx.globalAlpha = 1;
    }

    // LAYER 2: Far Parallax Landmarks (0.18x camera)
    const farOff = -(camX * 0.18) % 360;
    for (let x = farOff - 360; x < VIEW_W + 360; x += 360) {
      if (theme === "egypt") {
        // Stepped Great Pyramids with lit & shaded faces
        ctx.fillStyle = "#b45309";
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x + 150, 175); ctx.lineTo(x + 300, GROUND_Y); ctx.fill();
        ctx.fillStyle = "#d97706";
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x + 150, 175); ctx.lineTo(x + 150, GROUND_Y); ctx.fill();
        // Horizontal sandstone block stripes
        ctx.fillStyle = "rgba(120, 53, 15, 0.35)";
        for (let py = 215; py < GROUND_Y; py += 22) ctx.fillRect(x + 40, py, 220, 3);
      } else if (theme === "lava") {
        // Erupting Volcanoes with glowing magma craters
        ctx.fillStyle = "#2b0d0e";
        ctx.beginPath(); ctx.moveTo(x - 20, GROUND_Y); ctx.lineTo(x + 120, 165); ctx.lineTo(x + 185, 165); ctx.lineTo(x + 330, GROUND_Y); ctx.fill();
        ctx.fillStyle = "#ff5500";
        ctx.fillRect(x + 126, 165, 52, 12);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(x + 138, 165, 28, 6);
        // Magma veins running down volcano
        ctx.fillStyle = "#f97316";
        ctx.fillRect(x + 148, 177, 8, 90);
        ctx.fillRect(x + 156, 267, 8, 80);
      } else if (theme === "jungle") {
        // Misty Cliffs + Animated Pixel Waterfalls
        ctx.fillStyle = "#064e3b";
        ctx.fillRect(x + 20, 170, 260, GROUND_Y - 170);
        ctx.fillStyle = "#065f46";
        ctx.fillRect(x + 20, 170, 260, 22);
        // Animated waterfall strip
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(x + 115, 192, 42, GROUND_Y - 192);
        ctx.fillStyle = "#e0f2fe";
        const wf = Math.floor(time * 90) % 24;
        for (let wy = 192 + wf; wy < GROUND_Y; wy += 24) {
          ctx.fillRect(x + 120, wy, 10, 12);
          ctx.fillRect(x + 138, wy - 10, 10, 12);
        }
      } else {
        // Ruined Military Fortress & Cracked Skyscrapers
        ctx.fillStyle = "#4b3832";
        ctx.fillRect(x + 30, 210, 110, GROUND_Y - 210);
        ctx.fillRect(x + 170, 265, 130, GROUND_Y - 265);
        ctx.fillStyle = "#29201d";
        for (let wy = 230; wy < GROUND_Y - 40; wy += 28) {
          ctx.fillRect(x + 48, wy, 18, 14);
          ctx.fillRect(x + 86, wy, 18, 14);
        }
      }
    }

    // LAYER 3: Midground Scenery (0.45x camera)
    const midOff = -(camX * 0.45) % 280;
    for (let x = midOff - 280; x < VIEW_W + 280; x += 280) {
      if (theme === "egypt") {
        // Temple Obelisks & Palm Trees
        ctx.fillStyle = "#92400e";
        ctx.fillRect(x + 35, GROUND_Y - 145, 36, 145);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(x + 39, GROUND_Y - 145, 10, 145);
        // Palm tree
        ctx.fillStyle = "#78350f";
        ctx.fillRect(x + 185, GROUND_Y - 115, 14, 115);
        ctx.fillStyle = "#15803d";
        ctx.fillRect(x + 150, GROUND_Y - 128, 84, 16);
        ctx.fillRect(x + 166, GROUND_Y - 140, 52, 14);
      } else if (theme === "lava") {
        // Basalt Pillars & Glowing Lava Falls
        ctx.fillStyle = "#1f1012";
        ctx.fillRect(x + 40, GROUND_Y - 150, 52, 150);
        ctx.fillStyle = "#ea580c";
        ctx.fillRect(x + 60, GROUND_Y - 135, 12, 135);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(x + 64, GROUND_Y - 135, 4, 135);
      } else if (theme === "jungle") {
        // Giant Jungle Trees & Mayan Ruins
        ctx.fillStyle = "#3f2e1d";
        ctx.fillRect(x + 50, GROUND_Y - 170, 38, 170);
        ctx.fillStyle = "#166534";
        ctx.fillRect(x + 10, GROUND_Y - 210, 118, 52);
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(x + 24, GROUND_Y - 224, 90, 22);
      } else {
        // Wrecked Military Tanks & Radar Towers
        ctx.fillStyle = "#3f3f46";
        ctx.fillRect(x + 50, GROUND_Y - 48, 92, 34);
        ctx.fillRect(x + 76, GROUND_Y - 68, 44, 22);
        ctx.fillStyle = "#18181b";
        ctx.fillRect(x + 120, GROUND_Y - 60, 42, 8);
        ctx.fillRect(x + 44, GROUND_Y - 18, 104, 18);
      }
    }

    // LAYER 4: Atmospheric Particles (Sandstorm / Rising Embers / Jungle Spores / Dust)
    ambients.forEach((a) => {
      if (theme === "egypt" || theme === "wasteland") {
        const px = ((a.x - time * a.spd * 2.2) % VIEW_W + VIEW_W) % VIEW_W;
        const py = (a.y + Math.sin(time * 2 + a.phase) * 18 + GROUND_Y) % GROUND_Y;
        ctx.fillStyle = theme === "egypt" ? "rgba(254, 240, 138, 0.45)" : "rgba(245, 194, 139, 0.42)";
        ctx.fillRect(px, py, a.s * 3, a.s);
      } else if (theme === "lava") {
        const px = (a.x + Math.sin(time * 3 + a.phase) * 24 + VIEW_W) % VIEW_W;
        const py = ((a.y - time * a.spd) % GROUND_Y + GROUND_Y) % GROUND_Y;
        ctx.fillStyle = a.s > 3 ? "#facc15" : "#ff5500";
        ctx.fillRect(px, py, a.s, a.s);
      } else {
        const px = (a.x + Math.sin(time * 1.5 + a.phase) * 30 + VIEW_W) % VIEW_W;
        const py = (a.y + time * (a.spd * 0.45)) % GROUND_Y;
        ctx.fillStyle = a.s > 3 ? "#fef08a" : "#4ade80";
        ctx.fillRect(px, py, a.s + 1, a.s);
      }
    });
  }

  function renderTerrain(ctx, world, stageWidth, VIEW_H, GROUND_Y, time) {
    // Detailed Pixel Block Ground (Metal Slug tiled brickwork / obsidian / moss / asphalt)
    ctx.fillStyle = world.groundTop;
    ctx.fillRect(0, GROUND_Y, stageWidth, 14);
    ctx.fillStyle = "#14110f";
    ctx.fillRect(0, GROUND_Y, stageWidth, 3);
    ctx.fillRect(0, GROUND_Y + 13, stageWidth, 3);

    ctx.fillStyle = world.groundBody;
    ctx.fillRect(0, GROUND_Y + 16, stageWidth, VIEW_H - GROUND_Y);

    // Repeating pixel stone/metal block pattern
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    for (let x = 0; x < stageWidth; x += 48) {
      ctx.fillRect(x, GROUND_Y + 16, 3, VIEW_H - GROUND_Y);
      ctx.fillRect(x + 24, GROUND_Y + 42, 3, VIEW_H - GROUND_Y);
      ctx.fillRect(x, GROUND_Y + 42, 48, 3);
    }

    // Animated lava veins on Lava Inferno ground
    if (world.theme === "lava") {
      ctx.fillStyle = Math.floor(time * 4) % 2 === 0 ? "#ff5500" : "#facc15";
      for (let x = 20; x < stageWidth; x += 96) {
        ctx.fillRect(x, GROUND_Y + 26, 26, 5);
      }
    }
  }

  return { renderBackground, renderTerrain };
})();
