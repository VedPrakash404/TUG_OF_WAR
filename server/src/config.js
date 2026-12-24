export const CONFIG = Object.freeze({
  questionTimeMs: Number(process.env.QUESTION_TIME_MS ?? 10_000),
  pullDistance: Number(process.env.PULL_DISTANCE ?? 10),
  winningPosition: Number(process.env.WINNING_POSITION ?? 100),
  roomIdLength: 6,
  maxPlayers: 2,
  maxAnswerAttemptsPerSecond: 10,
  maxRoomCreationsPerMinute: 5
});
