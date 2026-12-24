import { CONFIG } from "../config.js";

export class RoomManager {
  constructor({ roomIdLength = CONFIG.roomIdLength, idFactory } = {}) {
    this.rooms = new Map();
    this.roomIdLength = roomIdLength;
    this.idFactory = idFactory ?? (() => {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let id = "";
      for (let i = 0; i < this.roomIdLength; i += 1) {
        id += chars[Math.floor(Math.random() * chars.length)];
      }
      return id;
    });
  }

  createRoom(socketId, name) {
    let roomId;
    do {
      roomId = this.idFactory();
    } while (this.rooms.has(roomId));

    const room = {
      id: roomId,
      players: [{ socketId, name, ready: false }],
      state: "waiting",
      game: null
    };
    this.rooms.set(roomId, room);
    return room;
  }

  joinRoom(roomId, socketId, name) {
    const room = this.rooms.get(roomId);
    if (!room) return { error: "Room not found" };
    if (room.players.length >= CONFIG.maxPlayers) return { error: "Room is full" };
    if (room.players.some((player) => player.socketId === socketId)) {
      return { error: "This connection already joined the room" };
    }
    room.players.push({ socketId, name, ready: false });
    return { room };
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  getRoomForSocket(socketId) {
    for (const room of this.rooms.values()) {
      if (room.players.some((player) => player.socketId === socketId)) return room;
    }
    return null;
  }

  getPlayer(roomId, socketId) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    return room.players.find((player) => player.socketId === socketId) ?? null;
  }

  setReady(roomId, socketId) {
    const player = this.getPlayer(roomId, socketId);
    if (!player) return false;
    player.ready = true;
    return true;
  }

  allReady(roomId) {
    const room = this.rooms.get(roomId);
    return Boolean(room && room.players.length === CONFIG.maxPlayers && room.players.every((player) => player.ready));
  }

  resetForReplay(room) {
    room.state = "waiting";
    room.game = null;
    room.players.forEach((player) => {
      player.ready = false;
    });
  }

  removeRoom(roomId) {
    this.rooms.delete(roomId);
  }

  serialize(room) {
    return {
      roomId: room.id,
      state: room.state,
      players: room.players.map((player, index) => ({
        slot: index + 1,
        name: player.name,
        ready: player.ready,
        connected: true
      })),
      connectedPlayers: room.players.length
    };
  }
}
