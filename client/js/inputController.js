import { emit } from "./socket.js";
import { gameState } from "./gameState.js";
import * as ui from "./uiManager.js";

export function setupInputs() {
  document.querySelector("#createRoomButton").addEventListener("click", () => {
    emit("create_room", { name: ui.getPlayerName() });
  });

  document.querySelector("#joinRoomButton").addEventListener("click", () => {
    emit("join_room", { roomId: ui.getRoomId(), name: ui.getPlayerName() });
  });

  document.querySelector("#readyButton").addEventListener("click", () => {
    emit("player_ready", { roomId: gameState.roomId });
  });

  document.querySelector("#answerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!gameState.question) return;
    emit("submit_answer", {
      roomId: gameState.roomId,
      questionId: gameState.question.questionId,
      answer: ui.getAnswer()
    });
  });

  document.querySelector("#leaveWaitingButton").addEventListener("click", () => {
    emit("leave_room");
    window.location.reload();
  });

  document.querySelector("#playAgainButton").addEventListener("click", () => {
    emit("play_again", { roomId: gameState.roomId });
  });

  document.querySelector("#mainMenuButton").addEventListener("click", () => {
    emit("leave_room");
    window.location.reload();
  });
}
