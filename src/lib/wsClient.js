const WS_URL = `ws://${window.location.hostname || "localhost"}:8787`;

export function createWsClient({ onStateSync }) {
  let socket = null;
  let reconnectTimer = null;
  let closedByUser = false;
  let pendingState = null;

  function connect() {
    socket = new WebSocket(WS_URL);

    socket.addEventListener("open", () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (pendingState) {
        socket.send(JSON.stringify({ type: "STATE_SYNC", payload: pendingState }));
      }
    });

    socket.addEventListener("message", (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message?.type === "STATE_SYNC" && message.payload) {
          onStateSync?.(message.payload);
        }
      } catch {
        // ignore invalid payloads
      }
    });

    socket.addEventListener("close", () => {
      if (closedByUser) {
        return;
      }
      reconnectTimer = window.setTimeout(connect, 1200);
    });
  }

  function sendState(state) {
    pendingState = state;
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: "STATE_SYNC", payload: state }));
    }
  }

  function close() {
    closedByUser = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    socket?.close();
  }

  connect();
  return { sendState, close };
}
