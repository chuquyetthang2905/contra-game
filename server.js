/* ============================================================
   PIXEL MAYHEM – ZERO-DEPENDENCY HTTP + RFC6455 WEBSOCKET SERVER
   Supports 2–4 Player Online Co-op Rooms + Survival Leaderboard
   ============================================================ */

const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 80);
const HTML_DIR = path.join(__dirname, "html");
const DATA_DIR = path.join(__dirname, "data");
const SCORES_FILE = path.join(DATA_DIR, "scores.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

// ---------------- Persistent Survival Leaderboard ----------------
function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(SCORES_FILE)) fs.writeFileSync(SCORES_FILE, "[]", "utf8");
}

function readScores() {
  ensureStore();
  try {
    const arr = JSON.parse(fs.readFileSync(SCORES_FILE, "utf8"));
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeScores(arr) {
  ensureStore();
  const tmp = SCORES_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(arr, null, 2), "utf8");
  fs.renameSync(tmp, SCORES_FILE);
}

function cleanStr(s, max = 18, fallback = "Player") {
  const out = String(s || "").replace(/[<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  return out || fallback;
}

// ---------------- Minimal RFC6455 WebSocket Helpers ----------------
function wsSend(socket, obj) {
  if (!socket || socket.destroyed || !socket.writable) return;
  const payload = Buffer.from(JSON.stringify(obj), "utf8");
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(len, 6);
  }
  try {
    socket.write(Buffer.concat([header, payload]));
  } catch {
    // Ignore broken pipe
  }
}

function attachWsDecoder(socket, onMessage, onClose) {
  let buf = Buffer.alloc(0);
  socket.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const opcode = buf[0] & 0x0f;
      const masked = (buf[1] & 0x80) !== 0;
      let payloadLen = buf[1] & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buf.length < 4) return;
        payloadLen = buf.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buf.length < 10) return;
        payloadLen = buf.readUInt32BE(6);
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (buf.length < offset + maskLen + payloadLen) return;

      const maskKey = masked ? buf.subarray(offset, offset + 4) : null;
      offset += maskLen;
      const data = Buffer.from(buf.subarray(offset, offset + payloadLen));
      buf = buf.subarray(offset + payloadLen);

      if (masked && maskKey) {
        for (let i = 0; i < data.length; i++) data[i] ^= maskKey[i & 3];
      }

      if (opcode === 0x08) {
        socket.end();
        return;
      }
      if (opcode === 0x09) {
        // Ping -> Pong
        try { socket.write(Buffer.from([0x8a, 0x00])); } catch {}
        continue;
      }
      if (opcode === 0x01) {
        try {
          onMessage(JSON.parse(data.toString("utf8")));
        } catch {}
      }
    }
  });
  socket.on("close", onClose);
  socket.on("error", onClose);
}

// ---------------- Online Co-op Rooms (2-4 Players) ----------------
const rooms = new Map();
let nextClientId = 1;

function makeRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let tries = 0; tries < 20; tries++) {
    let code = "";
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-4);
}

function serializeRoom(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    worldId: room.worldId,
    mode: room.mode,
    started: room.started,
    players: Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      charId: p.charId,
      skinId: p.skinId,
      weaponId: p.weaponId,
      ready: p.ready,
      hp: p.hp,
      maxHp: p.maxHp,
      downed: p.downed
    }))
  };
}

function broadcastRoom(room, msg, excludeId = null) {
  room.players.forEach((p) => {
    if (p.id !== excludeId) wsSend(p.socket, msg);
  });
}

function handleWsMessage(client, msg) {
  if (!msg || typeof msg.type !== "string") return;

  if (msg.type === "create_room") {
    leaveCurrentRoom(client);
    const code = makeRoomCode();
    const room = {
      code,
      hostId: client.id,
      worldId: msg.worldId || "egypt",
      mode: msg.mode || "campaign",
      started: false,
      players: new Map(),
      recentSpecials: []
    };
    client.name = cleanStr(msg.name, 16, `P${client.id}`);
    client.charId = msg.charId || "skinny";
    client.skinId = msg.skinId || "default";
    client.weaponId = msg.weaponId || "bubble";
    client.ready = true;
    client.roomCode = code;
    room.players.set(client.id, client);
    rooms.set(code, room);
    wsSend(client.socket, { type: "room_joined", clientId: client.id, room: serializeRoom(room) });
    return;
  }

  if (msg.type === "join_room") {
    const code = String(msg.code || "").toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return wsSend(client.socket, { type: "error", message: `Không tìm thấy phòng "${code}"!` });
    if (room.players.size >= 4) return wsSend(client.socket, { type: "error", message: "Phòng đã đủ 4 người chơi!" });

    leaveCurrentRoom(client);
    client.name = cleanStr(msg.name, 16, `P${client.id}`);
    client.charId = msg.charId || "belly";
    client.skinId = msg.skinId || "default";
    client.weaponId = msg.weaponId || "water";
    client.ready = false;
    client.roomCode = code;
    room.players.set(client.id, client);
    wsSend(client.socket, { type: "room_joined", clientId: client.id, room: serializeRoom(room) });
    broadcastRoom(room, { type: "room_update", room: serializeRoom(room) }, client.id);
    return;
  }

  const room = client.roomCode ? rooms.get(client.roomCode) : null;
  if (!room) return;

  if (msg.type === "update_profile") {
    if (msg.name) client.name = cleanStr(msg.name, 16, client.name);
    if (msg.charId) client.charId = msg.charId;
    if (msg.skinId) client.skinId = msg.skinId;
    if (msg.weaponId) client.weaponId = msg.weaponId;
    if (typeof msg.ready === "boolean") client.ready = msg.ready;
    if (client.id === room.hostId && msg.worldId) room.worldId = msg.worldId;
    if (client.id === room.hostId && msg.mode) room.mode = msg.mode;
    broadcastRoom(room, { type: "room_update", room: serializeRoom(room) });
    return;
  }

  if (msg.type === "start_game" && client.id === room.hostId) {
    room.started = true;
    room.recentSpecials = [];
    broadcastRoom(room, {
      type: "game_started",
      worldId: room.worldId,
      mode: room.mode,
      seed: Math.floor(Math.random() * 999999),
      room: serializeRoom(room)
    });
    return;
  }

  if (msg.type === "player_state") {
    client.hp = msg.hp;
    client.maxHp = msg.maxHp;
    client.downed = !!msg.downed;
    broadcastRoom(room, { type: "peer_state", id: client.id, ...msg }, client.id);
    return;
  }

  if (msg.type === "player_shoot") {
    broadcastRoom(room, { type: "peer_shoot", id: client.id, ...msg }, client.id);
    return;
  }

  if (msg.type === "player_special") {
    const now = Date.now();
    room.recentSpecials = room.recentSpecials.filter((s) => now - s.at < 2800 && s.id !== client.id);
    room.recentSpecials.push({ id: client.id, weaponId: msg.weaponId || client.weaponId, at: now });
    broadcastRoom(room, { type: "peer_special", id: client.id, weaponId: msg.weaponId || client.weaponId, x: msg.x, y: msg.y }, client.id);

    // Check Co-op Combo Ultimate! (2+ players activating specials within 2.8s)
    if (room.recentSpecials.length >= 2) {
      const weapons = room.recentSpecials.map((s) => s.weaponId);
      let comboId = "team_combo";
      if (room.recentSpecials.length >= 4) comboId = "quad_ultimate";
      else if (weapons.includes("bubble") && weapons.includes("missile")) comboId = "bubble_missile";
      else if (weapons.includes("water") && weapons.includes("whip")) comboId = "water_whip";
      else if (weapons.includes("bubble") && weapons.includes("water")) comboId = "bubble_water";
      else if (weapons.includes("missile") && weapons.includes("whip")) comboId = "missile_whip";
      room.recentSpecials = [];
      broadcastRoom(room, { type: "coop_combo", comboId, count: weapons.length });
    }
    return;
  }

  if (msg.type === "revive_peer") {
    broadcastRoom(room, { type: "peer_revived", targetId: msg.targetId, byId: client.id });
    return;
  }

  // Host-authoritative enemy/boss/world sync
  if (msg.type === "world_sync" && client.id === room.hostId) {
    broadcastRoom(room, { type: "world_sync", snapshot: msg.snapshot }, client.id);
    return;
  }

  if (msg.type === "damage_enemy") {
    // Forward client hit to host so boss/enemy HP stays authoritative without duplicate damage
    const host = room.players.get(room.hostId);
    if (host && host.id !== client.id) {
      wsSend(host.socket, { type: "peer_damage_enemy", fromId: client.id, ...msg });
    }
    return;
  }

  if (msg.type === "leave_room") {
    leaveCurrentRoom(client);
  }
}

function leaveCurrentRoom(client) {
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  client.roomCode = null;
  if (!room) return;
  room.players.delete(client.id);
  if (room.players.size === 0) {
    rooms.delete(room.code);
    return;
  }
  if (room.hostId === client.id) {
    room.hostId = room.players.keys().next().value;
  }
  broadcastRoom(room, { type: "room_update", room: serializeRoom(room) });
}

// ---------------- HTTP + Static + REST API ----------------
function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (urlObj.pathname === "/api/scores" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, scores: readScores().slice(0, 20) });
  }

  if (urlObj.pathname === "/api/scores" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => { body += c; if (body.length > 8192) req.destroy(); });
    req.on("end", () => {
      try {
        const input = JSON.parse(body || "{}");
        const name = cleanStr(input.name, 18, "Player");
        const score = Math.max(0, Math.min(99999999, Math.round(Number(input.score) || 0)));
        const list = readScores();
        const key = name.toLowerCase();
        const idx = list.findIndex((r) => r.name.toLowerCase() === key);
        const entry = {
          name,
          score,
          mode: cleanStr(input.mode, 14, "campaign"),
          world: cleanStr(input.world, 18, "Egypt"),
          char: cleanStr(input.char, 16, "Skinny Giant"),
          kills: Math.max(0, Math.round(Number(input.kills) || 0)),
          time: Math.max(0, Math.round(Number(input.time) || 0)),
          updatedAt: new Date().toISOString()
        };
        let isNewBest = false;
        if (idx >= 0) {
          if (score > list[idx].score) { list[idx] = entry; isNewBest = true; }
        } else {
          list.push(entry);
          isNewBest = true;
        }
        list.sort((a, b) => b.score - a.score);
        writeScores(list.slice(0, 50));
        const rank = list.findIndex((r) => r.name.toLowerCase() === key) + 1;
        return sendJson(res, 200, { ok: true, rank, isNewBest });
      } catch {
        return sendJson(res, 400, { ok: false, error: "Invalid JSON" });
      }
    });
    return;
  }

  // Serve static files from ./html
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (reqPath === "/") reqPath = "/index.html";
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
  const fullPath = path.join(HTML_DIR, safePath);
  if (!fullPath.startsWith(HTML_DIR)) { res.writeHead(403); return res.end("Forbidden"); }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      const fb = path.join(HTML_DIR, "index.html");
      fs.readFile(fb, (e2, content) => {
        if (e2) { res.writeHead(404); return res.end("Not found"); }
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(content);
      });
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(fullPath).pipe(res);
  });
});

server.on("upgrade", (req, socket) => {
  const key = req.headers["sec-websocket-key"];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash("sha1").update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
    "Upgrade: websocket\r\n" +
    "Connection: Upgrade\r\n" +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );

  const client = {
    id: nextClientId++,
    socket,
    name: "Player",
    charId: "skinny",
    skinId: "default",
    weaponId: "bubble",
    ready: false,
    roomCode: null,
    hp: 100,
    maxHp: 100,
    downed: false
  };

  wsSend(socket, { type: "welcome", clientId: client.id });
  attachWsDecoder(socket, (msg) => handleWsMessage(client, msg), () => leaveCurrentRoom(client));
});

ensureStore();
server.listen(PORT, "0.0.0.0", () => {
  console.log(`PIXEL MAYHEM HTTP + WebSocket Co-op Server running on port ${PORT}`);
});
