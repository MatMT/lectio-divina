import assert from "node:assert/strict";
import { test } from "node:test";
import { pickQuestions, questionBank } from "../src/features/session/questions.ts";
import { STEPS } from "../src/features/session/steps.ts";

test("cada paso tiene variantes breves y distintas", () => {
  for (const rhythm of ["night", "day"] as const) {
    const bank = questionBank(rhythm);
    assert.equal(bank.length, STEPS.length);
    const all = bank.flat();
    assert.equal(new Set(all).size, all.length);
    for (const question of all) assert.ok(question.length <= 34, question);
  }
});

test("no repite ninguna pregunta de la oración anterior", () => {
  let previous: string[] = [];
  for (let i = 0; i < 300; i++) {
    const next = pickQuestions("night", previous);
    assert.equal(next.filter(Boolean).length, STEPS.length);
    assert.ok(next.every((question) => !previous.includes(question)));
    previous = next;
  }
});

test("Actio habla de hoy o de mañana según el ritmo", () => {
  assert.ok(questionBank("night")[4].every((question) => question.includes("mañana")));
  assert.ok(questionBank("day")[4].every((question) => question.includes("hoy")));
});
