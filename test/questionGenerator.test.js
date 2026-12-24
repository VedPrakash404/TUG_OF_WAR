import test from "node:test";
import assert from "node:assert/strict";
import { QuestionGenerator } from "../server/src/game/questionGenerator.js";

test("generates positive addition questions with unique IDs", () => {
  let id = 0;
  const generator = new QuestionGenerator({
    min: 1,
    max: 100,
    random: () => 0,
    idFactory: () => `question-${++id}`
  });

  const question = generator.generate();
  assert.deepEqual(question, {
    id: "question-1",
    left: 1,
    right: 1,
    answer: 2
  });
});

test("does not repeat the exact same question consecutively", () => {
  const values = [0, 0, 0.5, 0.5];
  const generator = new QuestionGenerator({
    random: () => values.shift(),
    idFactory: () => "id"
  });

  const first = generator.generate();
  const second = generator.generate();
  assert.notDeepEqual([first.left, first.right], [second.left, second.right]);
});
