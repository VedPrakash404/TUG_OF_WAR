export const socket = window.io({
  transports: ["websocket", "polling"]
});

export function emit(event, payload = {}) {
  socket.emit(event, payload);
}
