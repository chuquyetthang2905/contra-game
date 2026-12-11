/* ============================================================
   PIXEL MAYHEM – GAME CONFIG: 4 CHARACTERS, 4 WEAPONS, 4 WORLDS,
   7 ENEMY ARCHETYPES, 4 GIANT BOSSES & CO-OP COMBOS
   ============================================================ */

window.PM_DATA = {
  CHARACTERS: [
    {
      id: "skinny",
      name: "THE SKINNY GIANT",
      tagline: "Cao lêu nghêu • Nhảy siêu cao • Xử lý súng cực nhanh",
      hp: 85,
      armor: 15,
      speed: 285,
      jumpPower: 575,
      maxJumps: 1,
      fireRateMult: 0.85,
      critChance: 0.14,
      knockbackRes: 0.8,
      hitbox: { w: 24, h: 52 },
      color: "#00f5ff",
      skins: [
        { id: "default", name: "Street Lanky", body: "#38bdf8", pants: "#1e293b", hair: "#ff7a00", boots: "#ffe600" },
        { id: "neon", name: "Neon Stretch", body: "#ff2bd6", pants: "#0f172a", hair: "#00f5ff", boots: "#22ff88" },
        { id: "camo", name: "Jungle Tall", body: "#22c55e", pants: "#3f6212", hair: "#facc15", boots: "#f97316" }
      ]
    },
    {
      id: "belly",
      name: "BIG BELLY",
      tagline: "Bụng siêu bự • Máu trâu • Đáp đất rung chuyển màn hình",
      hp: 155,
      armor: 45,
      speed: 210,
      jumpPower: 485,
      maxJumps: 1,
      fireRateMult: 1.05,
      dmgMult: 1.18,
      critChance: 0.12,
      knockbackRes: 0.25,
      hitbox: { w: 38, h: 44 },
      color: "#ff7a00",
      skins: [
        { id: "default", name: "Heavy Boss", body: "#f97316", pants: "#334155", hair: "#78350f", boots: "#ef4444" },
        { id: "gold", name: "Golden Sumo", body: "#facc15", pants: "#7f1d1d", hair: "#1e293b", boots: "#ffe600" },
        { id: "cyber", name: "Mecha Belly", body: "#6366f1", pants: "#0f172a", hair: "#00f5ff", boots: "#ff2bd6" }
      ]
    },
    {
      id: "kid",
      name: "LITTLE TROUBLEMAKER",
      tagline: "Nhỏ con đầu to • Hitbox siêu nhỏ • Double Jump cực lẹ",
      hp: 80,
      armor: 15,
      speed: 310,
      jumpPower: 520,
      maxJumps: 2,
      fireRateMult: 0.9,
      critChance: 0.16,
      knockbackRes: 0.9,
      hitbox: { w: 22, h: 32 },
      color: "#ffe600",
      skins: [
        { id: "default", name: "Street Punk", body: "#facc15", pants: "#2563eb", hair: "#ef4444", boots: "#ffffff" },
        { id: "ninja", name: "Mini Ninja", body: "#1e1b4b", pants: "#0f172a", hair: "#22ff88", boots: "#ff2a55" },
        { id: "candy", name: "Bubble Kid", body: "#f472b6", pants: "#7c3aed", hair: "#00f5ff", boots: "#ffe600" }
      ]
    },
    {
      id: "badass",
      name: "MISS BADASS",
      tagline: "Ngầu lòi chuẩn xác • Tỷ lệ Chí Mạng cực cao • Cân bằng toàn diện",
      hp: 115,
      armor: 30,
      speed: 265,
      jumpPower: 530,
      maxJumps: 1,
      fireRateMult: 0.92,
      dmgMult: 1.08,
      critChance: 0.32,
      knockbackRes: 0.65,
      hitbox: { w: 24, h: 44 },
      color: "#ff2bd6",
      skins: [
        { id: "default", name: "Tactical Diva", body: "#ec4899", pants: "#18181b", hair: "#a855f7", boots: "#00f5ff" },
        { id: "crimson", name: "Crimson Viper", body: "#ef4444", pants: "#111827", hair: "#ffe600", boots: "#ffffff" },
        { id: "frost", name: "Frost Queen", body: "#38bdf8", pants: "#1e3a8a", hair: "#f8fafc", boots: "#c084fc" }
      ]
    }
  ],

  WEAPONS: [
    {
      id: "bubble",
      name: "BUBBLE BLASTER",
      category: "Crowd Control / Debuff",
      icon: "🫧",
      color: "#7dd3fc",
      damage: 19,
      fireRate: 0.24,
      speed: 370,
      specialName: "BUBBLE APOCALYPSE",
      specialDesc: "Bắn hàng chục bong bóng khổng lồ bẫy kẻ địch rồi kích nổ dây chuyền rực rỡ!"
    },
    {
      id: "whip",
      name: "CRAZY WHIP",
      category: "Combo / Stun / Multi-target",
      icon: "⚡",
      color: "#f472b6",
      damage: 28,
      fireRate: 0.30,
      range: 145,
      specialName: "WHIP STORM",
      specialDesc: "Triệu hồi bão roi ma thuật quất liên hoàn đa hướng, làm kẻ địch xoay mòng mòng!"
    },
    {
      id: "water",
      name: "SUPER WATER GUN",
      category: "Area Damage / Knockback",
      icon: "🌊",
      color: "#00f5ff",
      damage: 21,
      fireRate: 0.19,
      speed: 520,
      specialName: "TSUNAMI CHAOS",
      specialDesc: "Triệu hồi cơn sóng thần khổng lồ cuốn phăng mọi kẻ địch & đạn trên màn hình!"
    },
    {
      id: "missile",
      name: "MINI MISSILE LAUNCHER",
      category: "Explosive / Homing Burst",
      icon: "🚀",
      color: "#ff7a00",
      damage: 32,
      fireRate: 0.42,
      speed: 410,
      specialName: "BIG BOSS ROCKET",
      specialDesc: "Phóng tên lửa khổng lồ bay lạng lách tự tìm Boss & phát nổ chấn động!"
    }
  ],

  COOP_COMBOS: {
    bubble_missile: { name: "🫧🚀 BUBBLE MISSILE NOVA!", color: "#ffe600", desc: "Tên lửa nhốt trong bong bóng khổng lồ rồi nổ đồng loạt!" },
    water_whip: { name: "🌊⚡ TSUNAMI WHIP VORTEX!", color: "#00f5ff", desc: "Sóng thần đẩy kẻ địch vào cơn bão roi ma thuật!" },
    bubble_water: { name: "🫧🌊 HYDRO BUBBLE SPLASH!", color: "#7dd3fc", desc: "Bong bóng nước khổng lồ nhấn chìm toàn chiến trường!" },
    missile_whip: { name: "🚀⚡ GUIDED WHIP BARRAGE!", color: "#ff2bd6", desc: "Roi ma thuật bẻ lái tên lửa truy sát toàn bộ kẻ địch!" },
    quad_ultimate: { name: "🌈💥 4-PLAYER PIXEL MAYHEM ULTIMATE!!", color: "#ffe600", desc: "CẢ 4 CHIẾN BINH HỢP LỰC QUÉT SẠCH CHIẾN TRƯỜNG!" },
    team_combo: { name: "✨💥 CO-OP TEAM COMBO!", color: "#22ff88", desc: "Kỹ năng đồng đội kết hợp gây sát thương cực đại!" }
  },

  WORLDS: [
    {
      id: "egypt",
      index: 1,
      name: "WORLD 01 – ANCIENT EGYPT",
      shortName: "Ancient Egypt",
      theme: "egypt",
      skyTop: "#1f1235",
      skyBot: "#d97706",
      farColor: "#92400e",
      midColor: "#b45309",
      groundTop: "#f59e0b",
      groundBody: "#78350f",
      hazardName: "Spikes & Sandstorm",
      hazardType: "spikes",
      stageLen: 3000,
      enemyPool: ["soldier", "melee", "drone", "sniper", "exploder"],
      boss: {
        id: "pharaoh",
        name: "THE PHARAOH DESTROYER",
        title: "Cỗ Máy Pharaoh Cổ Đại",
        hp: 1150,
        color: "#facc15",
        accent: "#00f5ff",
        desc: "Tia năng lượng khổng lồ, triệu hồi xác ướp & chấn động mặt đất!"
      }
    },
    {
      id: "lava",
      index: 2,
      name: "WORLD 02 – LAVA INFERNO",
      shortName: "Lava Inferno",
      theme: "lava",
      skyTop: "#18050a",
      skyBot: "#991b1b",
      farColor: "#450a0a",
      midColor: "#7f1d1d",
      groundTop: "#f97316",
      groundBody: "#291414",
      hazardName: "Molten Lava Pits",
      hazardType: "lava",
      stageLen: 3200,
      enemyPool: ["soldier", "melee", "drone", "heavy", "exploder", "spawner"],
      boss: {
        id: "inferno",
        name: "THE INFERNO TITAN",
        title: "Quái Vật Dung Nham Khổng Lồ",
        hp: 1500,
        color: "#ff5500",
        accent: "#ffe600",
        desc: "Sóng dung nham, mưa cầu lửa, cú đấm rực cháy & gọi quái lửa!"
      }
    },
    {
      id: "jungle",
      index: 3,
      name: "WORLD 03 – WILD JUNGLE",
      shortName: "Wild Jungle",
      theme: "jungle",
      skyTop: "#062c22",
      skyBot: "#15803d",
      farColor: "#064e3b",
      midColor: "#047857",
      groundTop: "#4ade80",
      groundBody: "#3f2e1d",
      hazardName: "Poison Plants & Swamps",
      hazardType: "poison",
      stageLen: 3300,
      enemyPool: ["melee", "drone", "sniper", "heavy", "exploder", "spawner"],
      boss: {
        id: "jungle_beast",
        name: "THE MUTANT JUNGLE BEAST",
        title: "Quái Thú Rừng Rậm Đột Biến",
        hp: 1850,
        color: "#22ff88",
        accent: "#c084fc",
        desc: "Phun độc, triệu hồi bầy côn trùng, quật dây leo & hồi máu!"
      }
    },
    {
      id: "wasteland",
      index: 4,
      name: "WORLD 04 – DESERT WASTELAND",
      shortName: "Desert Wasteland",
      theme: "wasteland",
      skyTop: "#1e1b2e",
      skyBot: "#b45309",
      farColor: "#475569",
      midColor: "#334155",
      groundTop: "#fb923c",
      groundBody: "#3f3f46",
      hazardName: "Hidden Mines & Bunkers",
      hazardType: "mines",
      stageLen: 3500,
      enemyPool: ["soldier", "melee", "drone", "sniper", "heavy", "exploder", "spawner"],
      boss: {
        id: "warlord",
        name: "THE MECHA WARLORD",
        title: "Chiến Giáp Cơ Khí Tối Thượng",
        hp: 2300,
        color: "#ef4444",
        accent: "#00f5ff",
        desc: "Loạt tên lửa tầm nhiệt, tia laser quét toàn sân & đội drone chiến đấu!"
      }
    }
  ],

  ENEMY_ARCHETYPES: {
    soldier: { name: "Soldier", hp: 46, speed: 95, r: 16, score: 65, flying: false, color: "#f97316" },
    melee: { name: "Rusher", hp: 38, speed: 170, r: 15, score: 75, flying: false, color: "#ef4444" },
    drone: { name: "Flying Drone", hp: 34, speed: 130, r: 14, score: 85, flying: true, color: "#38bdf8" },
    sniper: { name: "Sniper", hp: 42, speed: 70, r: 15, score: 110, flying: false, color: "#c084fc" },
    heavy: { name: "Heavy Armor", hp: 115, speed: 68, r: 21, score: 160, flying: false, color: "#94a3b8" },
    exploder: { name: "Boom Bot", hp: 32, speed: 185, r: 15, score: 100, flying: false, color: "#ffe600" },
    spawner: { name: "Portal Spawner", hp: 120, speed: 0, r: 22, score: 190, flying: false, color: "#22ff88" }
  }
};
