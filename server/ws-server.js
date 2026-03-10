import { WebSocketServer } from "ws";

const PORT = process.env.WS_PORT ? Number(process.env.WS_PORT) : 8787;
const wss = new WebSocketServer({ port: PORT });

let latestState = null;

function broadcast(message, skipClient = null) {
  const payload = JSON.stringify(message);
  for (const client of wss.clients) {
    if (client === skipClient) {
      continue;
    }
    if (client.readyState === client.OPEN) {
      client.send(payload);
    }
  }
}

wss.on("connection", (socket) => {
  if (latestState) {
    socket.send(JSON.stringify({ type: "STATE_SYNC", payload: latestState }));
  }

  socket.on("message", (rawData) => {
    let message;
    try {
      message = JSON.parse(rawData.toString());
    } catch {
      return;
    }

    if (!message || typeof message !== "object" || typeof message.type !== "string") {
      return;
    }

    if (message.type === "STATE_SYNC" && message.payload) {
      latestState = message.payload;
      broadcast({ type: "STATE_SYNC", payload: latestState }, socket);
      return;
    }

    if (message.type === "PING") {
      socket.send(JSON.stringify({ type: "PONG" }));
    }
  });
});

console.log(`Split-flap WebSocket server running on ws://localhost:${PORT}`);
