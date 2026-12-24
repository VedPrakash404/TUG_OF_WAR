import test from "node:test";
import assert from "node:assert/strict";
import { ScoringEngine } from "../server/src/game/scoringEngine.js";

test("applies directional pull and detects winning boundaries", () => {
  const engine = new ScoringEngine({ pullDistance: 10, winningPosition: 100 });
  assert.deepEqual(engine.applyWinner(0, 0), { position: -10, winner: null });
  assert.deepEqual(engine.applyWinner(90, 1), { position: 100, winner: 1 });
  assert.deepEqual(engine.applyWinner(-90, 0), { position: -100, winner: 0 });
});
