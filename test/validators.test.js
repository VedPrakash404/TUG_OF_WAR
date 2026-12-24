import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAnswer } from "../server/src/utils/validators.js";

test("accepts integer answers and rejects non-integer numbers", () => {
  assert.equal(normalizeAnswer(42), 42);
  assert.equal(normalizeAnswer("42"), 42);
  assert.equal(normalizeAnswer(42.5), null);
  assert.equal(normalizeAnswer("42.5"), null);
});
