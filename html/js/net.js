/* ============================================================
   PIXEL MAYHEM – NATIVE WEBSOCKET CO-OP CLIENT (2–4 PLAYERS)
   ============================================================ */

window.PMNet = (() => {
  let ws = null;
  let myId = null;
  let currentRoom = null;
  let handlers = {};

  function connect() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    try {
      ws = new WebSocket(`${proto}//${location.host}/ws`);
    } catch {
      return;
    }

    ws.addEventListener("open", () => {
      if (handlers.onStatus) handlers.onStatus(true);
    });

    ws.addEventListener("close", () => {
      if (handlers.onStatus) handlers.onStatus(false);
    });

    ws.addEventListener("message", (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }

      if (msg.type === "welcome") {
        myId = msg.clientId;
      } else if (msg.type === "room_joined" || msg.type === "room_update") {
        myId = msg.clientId || myId;
        currentRoom = msg.room;
        if (handlers.onRoomUpdate) handlers.onRoomUpdate(currentRoom, myId);
      } else if (msg.type === "game_started") {
        currentRoom = msg.room;
        if (handlers.onGameStarted) handlers.onGameStarted(msg, myId);
      } else if (msg.type === "error") {
        if (handlers.onError) handlers.onError(msg.message);
      } else if (msg.type === "peer_state") {
        window.PMEngine.onPeerState(msg);
      } else if (msg.type === "peer_shoot") {
        window.PMEngine.onPeerShoot(msg);
      } else if (msg.type === "peer_special") {
        window.PMEngine.onPeerSpecial(msg);
      } else if (msg.type === "coop_combo") {
        window.PMEngine.onCoopCombo(msg);
      } else if (msg.type === "peer_revived") {
        window.PMEngine.onPeerRevived(msg);
      } else if (msg.type === "world_sync") {
        window.PMEngine.onWorldSync(msg.snapshot);
      } else if (msg.type === "peer_damage_enemy") {
        window.PMEngine.onPeerDamageEnemy(msg);
      }
    });
  }

  function send(obj) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(obj));
    }
  }

  return {
    init(cbs) { handlers = cbs || {}; connect(); },
    connect,
    send,
    getMyId() { return myId; },
    getRoom() { return currentRoom; },
    isHost() { return !!(currentRoom && myId && currentRoom.hostId === myId); },
    createRoom(opts) { connect(); setTimeout(() => send({ type: "create_room", ...opts }), ws?.readyState === 1 ? 0 : 250); },
    joinRoom(opts) { connect(); setTimeout(() => send({ type: "join_room", ...opts }), ws?.readyState === 1 ? 0 : 250); },
    updateProfile(opts) { send({ type: "update_profile", ...opts }); },
    startGame() { send({ type: "start_game" }); },
    leaveRoom() { send({ type: "leave_room" }); currentRoom = null; }
  };
})();
