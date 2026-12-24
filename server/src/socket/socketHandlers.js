import { CONFIG } from "../config.js";
import { normalizeAnswer, normalizeRoomId, sanitizeName, isValidQuestionId } from "../utils/validators.js";

export function registerSocketHandlers({ io, roomManager, gameManager }) {
  const answerWindows = new Map();
  const roomCreationWindows = new Map();

  io.on("connection", (socket) => {
    socket.on("create_room", ({ name } = {}) => {
      const cleanName = sanitizeName(name);
      if (!cleanName) return socket.emit("room_error", { message: "Enter a valid player name" });
      if (!isUnderRateLimit(roomCreationWindows, socket.id, CONFIG.maxRoomCreationsPerMinute, 60_000)) {
        return socket.emit("room_error", { message: "Too many room creation attempts" });
      }
      if (roomManager.getRoomForSocket(socket.id)) {
        return socket.emit("room_error", { message: "You already belong to a room" });
      }
      const room = roomManager.createRoom(socket.id, cleanName);
      socket.join(room.id);
      socket.emit("room_created", { roomId: room.id });
      io.to(room.id).emit("room_update", roomManager.serialize(room));
    });

    socket.on("join_room", ({ roomId, name } = {}) => {
      const cleanName = sanitizeName(name);
      const cleanRoomId = normalizeRoomId(roomId);
      if (!cleanName) return socket.emit("room_error", { message: "Enter a valid player name" });
      if (!cleanRoomId) return socket.emit("room_error", { message: "Enter a valid room ID" });
      if (roomManager.getRoomForSocket(socket.id)) {
        return socket.emit("room_error", { message: "You already belong to a room" });
      }
      const result = roomManager.joinRoom(cleanRoomId, socket.id, cleanName);
      if (result.error) return socket.emit("room_error", { message: result.error });
      socket.join(cleanRoomId);
      socket.emit("room_joined", { roomId: cleanRoomId });
      io.to(cleanRoomId).emit("room_update", roomManager.serialize(result.room));
    });

    socket.on("player_ready", ({ roomId } = {}) => {
      const cleanRoomId = normalizeRoomId(roomId);
      const room = roomManager.getRoom(cleanRoomId);
      if (!room || !roomManager.getPlayer(cleanRoomId, socket.id)) {
        return socket.emit("room_error", { message: "Invalid room" });
      }
      if (room.state !== "waiting") return socket.emit("room_error", { message: "Match has already started" });
      roomManager.setReady(cleanRoomId, socket.id);
      io.to(cleanRoomId).emit("room_update", roomManager.serialize(room));
      if (roomManager.allReady(cleanRoomId)) gameManager.start(room);
    });

    socket.on("submit_answer", ({ roomId, questionId, answer } = {}) => {
      const cleanRoomId = normalizeRoomId(roomId);
      const cleanAnswer = normalizeAnswer(answer);
      if (!isValidQuestionId(questionId) || cleanAnswer === null) {
        return socket.emit("room_error", { message: "Invalid answer" });
      }
      if (!isUnderRateLimit(answerWindows, socket.id, CONFIG.maxAnswerAttemptsPerSecond, 1_000)) {
        return socket.emit("room_error", { message: "Answer submission rate exceeded" });
      }
      const result = gameManager.submitAnswer(cleanRoomId, socket.id, questionId, cleanAnswer);
      if (result.error) socket.emit("room_error", { message: result.error });
    });

    socket.on("play_again", ({ roomId } = {}) => {
      const cleanRoomId = normalizeRoomId(roomId);
      const room = roomManager.getRoom(cleanRoomId);
      if (!room || !roomManager.getPlayer(cleanRoomId, socket.id) || room.state !== "finished") {
        return socket.emit("room_error", { message: "Replay is unavailable" });
      }
      roomManager.resetForReplay(room);
      io.to(cleanRoomId).emit("room_update", roomManager.serialize(room));
    });

    socket.on("leave_room", () => disconnectSocket(socket));

    socket.on("disconnect", () => disconnectSocket(socket));
  });

  function disconnectSocket(socket) {
    const room = roomManager.getRoomForSocket(socket.id);
    if (!room) return;
    gameManager.stop(room.id);
    const remaining = room.players.find((player) => player.socketId !== socket.id);
    roomManager.removeRoom(room.id);
    if (remaining) {
      io.to(remaining.socketId).emit("opponent_disconnected", {
        roomId: room.id,
        message: "Your opponent disconnected. The room has been closed."
      });
    }
  }
}

function isUnderRateLimit(windows, key, limit, windowMs) {
  const now = Date.now();
  const entries = (windows.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs);
  if (entries.length >= limit) {
    windows.set(key, entries);
    return false;
  }
  entries.push(now);
  windows.set(key, entries);
  return true;
}
