import { socket } from "./socket.js";
import { gameState, resetMatchState } from "./gameState.js";
import * as ui from "./uiManager.js";
import { setupInputs } from "./inputController.js";
import { GameRenderer } from "./gameRenderer.js";

const renderer = new GameRenderer(document.querySelector("#gameCanvas"));
let timerAnimation = null;

setupInputs();

socket.on("connect", () => {
  ui.showError("");
});

socket.on("room_created", ({ roomId }) => {
  gameState.roomId = roomId;
  gameState.playerSlot = 1;
  ui.showScreen("waiting");
});

socket.on("room_joined", ({ roomId }) => {
  gameState.roomId = roomId;
  gameState.playerSlot = 2;
  ui.showScreen("waiting");
});

socket.on("room_update", (room) => {
  room.playerSlot = gameState.playerSlot;
  gameState.players = room.players;
  gameState.state = room.state;
  ui.updateRoom(room);
  if (room.state === "waiting") {
    ui.showScreen("waiting");
  }
});

socket.on("room_error", ({ message }) => {
  ui.showError(message, gameState.state === "waiting" ? "waiting" : "menu");
});

socket.on("game_start", ({ players, position, scores }) => {
  resetMatchState();
  gameState.state = "playing";
  gameState.position = position;
  gameState.scores = scores;
  ui.setPlayers(players.map((name) => ({ name })));
  ui.setScores(scores);
  ui.showScreen("gameplay");
  renderer.setPosition(position);
  renderer.start();
});

socket.on("new_question", (question) => {
  gameState.question = question;
  gameState.deadline = question.deadline;
  gameState.round = question.round;
  ui.setQuestion(question);
  startTimer(question.deadline, question.timeLimitMs);
});

socket.on("answer_result", ({ correct, accepted, winnerName }) => {
  if (!accepted) return;
  if (correct) {
    ui.setAnswerFeedback(true, `${winnerName} answered first!`);
    ui.disableAnswer();
  } else {
    ui.setAnswerFeedback(false, "Not quite — try again.");
  }
});

socket.on("pull_update", ({ position, scores }) => {
  gameState.position = position;
  gameState.scores = scores;
  ui.setScores(scores);
  renderer.setPosition(position, true);
});

socket.on("round_result", ({ winner, winnerName, reason }) => {
  cancelAnimationFrame(timerAnimation);
  ui.disableAnswer();
  if (winner) {
    ui.showRoundNotification(`${winnerName} wins the round!`);
  } else if (reason === "timeout") {
    ui.showRoundNotification("Time! No pull this round.");
  }
});

socket.on("game_over", (gameOver) => {
  cancelAnimationFrame(timerAnimation);
  gameState.state = "finished";
  gameState.winner = gameOver.winner;
  gameState.winnerName = gameOver.winnerName;
  ui.showGameOver(gameOver);
});

socket.on("opponent_disconnected", ({ message }) => {
  ui.showError(message);
  ui.showScreen("menu");
});

function startTimer(deadline, timeLimitMs) {
  cancelAnimationFrame(timerAnimation);
  const tick = () => {
    const remaining = Math.max(0, deadline - Date.now());
    ui.updateTimer(remaining, timeLimitMs);
    if (remaining > 0) {
      timerAnimation = requestAnimationFrame(tick);
    }
  };
  tick();
}
