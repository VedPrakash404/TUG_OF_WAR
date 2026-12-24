const elements = {
  menu: document.querySelector("#menuScreen"),
  waiting: document.querySelector("#waitingScreen"),
  gameplay: document.querySelector("#gameplayScreen"),
  result: document.querySelector("#resultScreen"),
  menuError: document.querySelector("#menuError"),
  waitingError: document.querySelector("#waitingError"),
  waitingRoomId: document.querySelector("#waitingRoomId"),
  playerSlots: document.querySelector("#playerSlots"),
  readyButton: document.querySelector("#readyButton"),
  playerOneName: document.querySelector("#playerOneName"),
  playerTwoName: document.querySelector("#playerTwoName"),
  playerOneScore: document.querySelector("#playerOneScore"),
  playerTwoScore: document.querySelector("#playerTwoScore"),
  roundLabel: document.querySelector("#roundLabel"),
  questionText: document.querySelector("#questionText"),
  answerInput: document.querySelector("#answerInput"),
  timerBar: document.querySelector("#timerBar"),
  timerText: document.querySelector("#timerText"),
  answerFeedback: document.querySelector("#answerFeedback"),
  roundNotification: document.querySelector("#roundNotification"),
  resultTitle: document.querySelector("#resultTitle"),
  resultMessage: document.querySelector("#resultMessage"),
  finalScores: document.querySelector("#finalScores")
};

export function showScreen(screen) {
  [elements.menu, elements.waiting, elements.gameplay, elements.result].forEach((element) => {
    element.classList.toggle("active", element === elements[screen]);
  });
}

export function showError(message, target = "menu") {
  const element = target === "waiting" ? elements.waitingError : elements.menuError;
  element.textContent = message;
}

export function updateRoom(room) {
  elements.waitingRoomId.textContent = room.roomId;
  elements.playerSlots.replaceChildren();
  for (let index = 0; index < 2; index += 1) {
    const player = room.players[index];
    const slot = document.createElement("div");
    slot.className = `player-slot${player ? " filled" : ""}${player?.ready ? " ready" : ""}`;
    const label = document.createElement("span");
    label.className = "slot-label";
    label.textContent = `Player ${index + 1}`;
    const name = document.createElement("span");
    name.className = "slot-name";
    name.textContent = player?.name ?? "Waiting...";
    const status = document.createElement("span");
    status.textContent = player ? (player.ready ? "Ready" : "Not ready") : "Open slot";
    slot.append(label, name, status);
    elements.playerSlots.append(slot);
  }
  const ownPlayer = room.players.find((player) => player.slot === room.playerSlot);
  elements.readyButton.disabled = Boolean(ownPlayer?.ready);
  elements.readyButton.textContent = ownPlayer?.ready ? "Waiting for opponent" : "I'm ready";
}

export function setPlayers(players) {
  elements.playerOneName.textContent = players[0]?.name ?? "Player 1";
  elements.playerTwoName.textContent = players[1]?.name ?? "Player 2";
}

export function setScores(scores) {
  elements.playerOneScore.textContent = scores[0];
  elements.playerTwoScore.textContent = scores[1];
}

export function setQuestion(question) {
  elements.roundLabel.textContent = `Round ${question.round}`;
  elements.questionText.textContent = `${question.left} + ${question.right} = ?`;
  elements.answerInput.value = "";
  elements.answerInput.disabled = false;
  elements.answerFeedback.textContent = "";
  elements.answerFeedback.className = "feedback";
  elements.answerInput.focus();
}

export function updateTimer(remainingMs, timeLimitMs) {
  const ratio = Math.max(0, Math.min(1, remainingMs / timeLimitMs));
  elements.timerBar.style.transform = `scaleX(${ratio})`;
  elements.timerText.textContent = `${(remainingMs / 1000).toFixed(1)} seconds`;
}

export function setAnswerFeedback(correct, message) {
  elements.answerFeedback.textContent = message;
  elements.answerFeedback.className = `feedback ${correct ? "correct" : "incorrect"}`;
}

export function showRoundNotification(message) {
  elements.roundNotification.textContent = message;
  elements.roundNotification.classList.add("visible");
  setTimeout(() => elements.roundNotification.classList.remove("visible"), 900);
}

export function showGameOver(gameOver) {
  elements.resultTitle.textContent = `${gameOver.winnerName} wins!`;
  elements.resultMessage.textContent = `Player ${gameOver.winner} pulled the marker past the winning boundary.`;
  elements.finalScores.replaceChildren();
  gameOver.scores.forEach((score, index) => {
    const item = document.createElement("span");
    item.textContent = `Player ${index + 1}: ${score}`;
    elements.finalScores.append(item);
  });
  showScreen("result");
}

export function getPlayerName() {
  return document.querySelector("#playerName").value;
}

export function getRoomId() {
  return document.querySelector("#roomIdInput").value;
}

export function getAnswer() {
  return elements.answerInput.value;
}

export function clearAnswer() {
  elements.answerInput.value = "";
}

export function disableAnswer() {
  elements.answerInput.disabled = true;
}
