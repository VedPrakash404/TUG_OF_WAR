import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { io as createSocket } from "socket.io-client";

test("two players can create, join, ready, and resolve a question", async (context) => {
  const server = spawn(process.execPath, ["server/src/server.js"], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: "3100" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  context.after(() => server.kill("SIGTERM"));

  await waitForServer(server);

  const playerOne = createSocket("http://localhost:3100", {
    transports: ["websocket"],
    reconnection: false
  });
  const playerTwo = createSocket("http://localhost:3100", {
    transports: ["websocket"],
    reconnection: false
  });
  context.after(() => {
    playerOne.disconnect();
    playerTwo.disconnect();
  });

  await Promise.all([waitForConnect(playerOne), waitForConnect(playerTwo)]);

  const roomCreated = waitForEvent(playerOne, "room_created");
  playerOne.emit("create_room", { name: "Ada" });
  const { roomId } = await roomCreated;

  const roomJoined = waitForEvent(playerTwo, "room_joined");
  playerTwo.emit("join_room", { roomId, name: "Grace" });
  await roomJoined;

  const playerOneGame = waitForEvent(playerOne, "game_start");
  const playerTwoGame = waitForEvent(playerTwo, "game_start");
  const playerOneQuestion = waitForEvent(playerOne, "new_question");
  const playerTwoQuestion = waitForEvent(playerTwo, "new_question");
  playerOne.emit("player_ready", { roomId });
  playerTwo.emit("player_ready", { roomId });

  await Promise.all([playerOneGame, playerTwoGame]);
  const [questionOne, questionTwo] = await Promise.all([playerOneQuestion, playerTwoQuestion]);
  assert.equal(questionOne.questionId, questionTwo.questionId);

  const playerOneResult = waitForEvent(playerOne, "answer_result");
  const playerTwoResult = waitForEvent(playerTwo, "answer_result");
  const pullUpdate = waitForEvent(playerOne, "pull_update");
  playerOne.emit("submit_answer", {
    roomId,
    questionId: questionOne.questionId,
    answer: questionOne.left + questionOne.right
  });

  const [resultOne, resultTwo, pull] = await Promise.all([
    playerOneResult,
    playerTwoResult,
    pullUpdate
  ]);
  assert.equal(resultOne.correct, true);
  assert.equal(resultTwo.correct, true);
  assert.equal(pull.position, -10);
});

function waitForServer(server) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Server did not start")), 5000);
    server.stdout.on("data", (chunk) => {
      if (chunk.toString().includes("listening")) {
        clearTimeout(timeout);
        resolve();
      }
    });
    server.once("exit", (code) => {
      clearTimeout(timeout);
      reject(new Error(`Server exited early with code ${code}`));
    });
  });
}

function waitForConnect(socket) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Socket did not connect")), 5000);
    socket.once("connect", () => {
      clearTimeout(timeout);
      resolve();
    });
  });
}

function waitForEvent(socket, event) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Timed out waiting for ${event}`)), 5000);
    socket.once(event, (payload) => {
      clearTimeout(timeout);
      resolve(payload);
    });
  });
}
