export class ScoringEngine {
  constructor({ pullDistance = 10, winningPosition = 100 } = {}) {
    this.pullDistance = pullDistance;
    this.winningPosition = winningPosition;
  }

  applyWinner(position, playerIndex) {
    const direction = playerIndex === 0 ? -1 : 1;
    const nextPosition = position + direction * this.pullDistance;
    const winner = nextPosition <= -this.winningPosition
      ? 0
      : nextPosition >= this.winningPosition
        ? 1
        : null;
    return { position: nextPosition, winner };
  }
}
