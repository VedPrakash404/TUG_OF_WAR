import { randomUUID } from "node:crypto";

export class QuestionGenerator {
  constructor({ min = 1, max = 100, random = Math.random, idFactory = randomUUID } = {}) {
    this.min = min;
    this.max = max;
    this.random = random;
    this.idFactory = idFactory;
    this.lastQuestion = null;
  }

  generate() {
    let left;
    let right;
    do {
      left = this.#randomInteger();
      right = this.#randomInteger();
    } while (this.lastQuestion && left === this.lastQuestion.left && right === this.lastQuestion.right);

    const question = {
      id: this.idFactory(),
      left,
      right,
      answer: left + right
    };
    this.lastQuestion = question;
    return question;
  }

  #randomInteger() {
    return Math.floor(this.random() * (this.max - this.min + 1)) + this.min;
  }
}
