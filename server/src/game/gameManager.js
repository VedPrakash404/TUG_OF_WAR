import { CONFIG } from "../config.js";
import { QuestionGenerator } from "./questionGenerator.js";
import { ScoringEngine } from "./scoringEngine.js";

export class GameManager {
  constructor({ io, roomManager, questionGenerator, scoringEngine } = {}) {
    this.io = io;
    this.roomManager = roomManager;
    this.questionGenerator = questionGenerator ?? new QuestionGenerator();
    this.scoringEngine = scoringEngine ?? new ScoringEngine({
      pullDistance: CONFIG.pullDistance,
      winningPosition: CONFIG.winningPosition
    });
    this.timers = new Map();
  }

  start(room) {
    room.state = "playing";
    room.game = {
      position: 0,
      scores: [0, 0],
      round: 0,
      question: null,
      resolved: false,
      submittedAnswers: new Map()
    };
    this.io.to(room.id).emit("game_start", {
      roomId: room.id,
      players: room.players.map((player) => player.name),
      position: 0,
      scores: [0, 0]
    });
    this.nextQuestion(room);
  }

  nextQuestion(room) {
    if (room.state !== "playing") return;
    const question = this.questionGenerator.generate();
    const game = room.game;
    game.round += 1;
    game.question = question;
    game.resolved = false;
    game.submittedAnswers = new Map();
    game.deadline = Date.now() + CONFIG.questionTimeMs;

    this.io.to(room.id).emit("new_question", {
      roomId: room.id,
      questionId: question.id,
      left: question.left,
      right: question.right,
      round: game.round,
      timeLimitMs: CONFIG.questionTimeMs,
      deadline: game.deadline
    });

    const timer = setTimeout(() => this.#timeout(room.id, question.id), CONFIG.questionTimeMs);
    this.timers.set(room.id, timer);
  }

  submitAnswer(roomId, socketId, questionId, answer) {
    const room = this.roomManager.getRoom(roomId);
    if (!room || room.state !== "playing" || !room.game) return { error: "Match is not active" };
    const playerIndex = room.players.findIndex((player) => player.socketId === socketId);
    if (playerIndex < 0) return { error: "You are not in this room" };
    const game = room.game;
    if (!game.question || game.question.id !== questionId) return { error: "Question is no longer active" };
    if (game.resolved || Date.now() >= game.deadline) return { error: "Question has expired" };

    const key = String(playerIndex);
    const previous = game.submittedAnswers.get(key) ?? [];
    if (previous.includes(answer)) return { error: "Duplicate answer" };
    previous.push(answer);
    game.submittedAnswers.set(key, previous);

    if (answer !== game.question.answer) {
      this.io.to(socketId).emit("answer_result", {
        roomId,
        questionId,
        correct: false,
        accepted: true
      });
      return { accepted: true, correct: false };
    }

    game.resolved = true;
    this.#clearTimer(roomId);
    const scoring = this.scoringEngine.applyWinner(game.position, playerIndex);
    game.position = scoring.position;
    game.scores[playerIndex] += 1;

    this.io.to(room.id).emit("answer_result", {
      roomId,
      questionId,
      correct: true,
      accepted: true,
      winner: playerIndex + 1,
      winnerName: room.players[playerIndex].name
    });
    this.io.to(room.id).emit("pull_update", {
      roomId,
      position: game.position,
      scores: [...game.scores],
      winner: playerIndex + 1
    });
    this.io.to(room.id).emit("round_result", {
      roomId,
      questionId,
      winner: playerIndex + 1,
      winnerName: room.players[playerIndex].name,
      position: game.position,
      scores: [...game.scores]
    });

    if (scoring.winner !== null) {
      this.#finish(room, scoring.winner);
    } else {
      setTimeout(() => this.nextQuestion(room), 1200);
    }
    return { accepted: true, correct: true };
  }

  #timeout(roomId, questionId) {
    const room = this.roomManager.getRoom(roomId);
    if (!room || room.state !== "playing" || !room.game) return;
    if (room.game.question?.id !== questionId || room.game.resolved) return;
    room.game.resolved = true;
    this.timers.delete(roomId);
    this.io.to(roomId).emit("round_result", {
      roomId,
      questionId,
      winner: null,
      reason: "timeout",
      position: room.game.position,
      scores: [...room.game.scores]
    });
    setTimeout(() => this.nextQuestion(room), 1200);
  }

  #finish(room, winnerIndex) {
    room.state = "finished";
    const game = room.game;
    this.io.to(room.id).emit("game_over", {
      roomId: room.id,
      winner: winnerIndex + 1,
      winnerName: room.players[winnerIndex].name,
      scores: [...game.scores],
      position: game.position
    });
  }

  #clearTimer(roomId) {
    const timer = this.timers.get(roomId);
    if (timer) clearTimeout(timer);
    this.timers.delete(roomId);
  }

  stop(roomId) {
    this.#clearTimer(roomId);
  }
}
