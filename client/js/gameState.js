export const gameState = {
  roomId: null,
  playerSlot: null,
  players: [],
  state: "menu",
  position: 0,
  scores: [0, 0],
  question: null,
  deadline: 0,
  round: 0,
  winner: null,
  winnerName: "",
  result: null
};

export function resetMatchState() {
  gameState.position = 0;
  gameState.scores = [0, 0];
  gameState.question = null;
  gameState.deadline = 0;
  gameState.round = 0;
  gameState.winner = null;
  gameState.winnerName = "";
  gameState.result = null;
}
