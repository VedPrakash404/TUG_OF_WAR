import test from "node:test";
import assert from "node:assert/strict";
import { RoomManager } from "../server/src/game/roomManager.js";

test("creates a room and accepts exactly two unique players", () => {
  const manager = new RoomManager({ idFactory: () => "ROOM01" });
  const room = manager.createRoom("socket-1", "Ada");
  const joined = manager.joinRoom("ROOM01", "socket-2", "Grace");

  assert.equal(room.id, "ROOM01");
  assert.equal(joined.room.players.length, 2);
  assert.deepEqual(manager.joinRoom("ROOM01", "socket-3", "Linus"), { error: "Room is full" });
});

test("rejects a socket that already occupies a slot", () => {
  const manager = new RoomManager({ idFactory: () => "ROOM02" });
  manager.createRoom("socket-1", "Ada");
  assert.deepEqual(manager.joinRoom("ROOM02", "socket-1", "Ada"), {
    error: "This connection already joined the room"
  });
});
