import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "socket.io";
import { RoomManager } from "./game/roomManager.js";
import { GameManager } from "./game/gameManager.js";
import { registerSocketHandlers } from "./socket/socketHandlers.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CORS_ORIGIN ?? "*" },
  transports: ["websocket", "polling"]
});

app.use(express.static(path.join(rootDir, "client")));
app.get("/health", (_request, response) => response.json({ status: "ok" }));

const roomManager = new RoomManager();
const gameManager = new GameManager({ io, roomManager });
registerSocketHandlers({ io, roomManager, gameManager });

const port = Number(process.env.PORT ?? 3000);
server.listen(port, () => {
  console.log(`Math Tug of War listening on http://localhost:${port}`);
});
