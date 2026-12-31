import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isTimeUp,
  remainingMs,
  sessionReducer,
  startSession,
} from "../src/features/session/session-machine.ts";

const MIN = 60_000;
const start = () => startSession([1, 2, 1, 2, 1], 0);

test("cuenta con la hora real", () => {
  const state = sessionReducer(start(), { type: "tick", now: 20_000 });
  assert.equal(state.step, 0);
  assert.equal(remainingMs(state), 40_000);
});

test("avanza al terminar el tiempo y conserva el sobrante", () => {
  const state = sessionReducer(start(), { type: "tick", now: MIN + 500 });
  assert.equal(state.step, 1);
  assert.equal(remainingMs(state), 2 * MIN - 500);
});

test("tras una suspensión larga cae en el paso correcto", () => {
  const state = sessionReducer(start(), { type: "tick", now: 4.5 * MIN });
  assert.equal(state.step, 3);
  assert.equal(remainingMs(state), 1.5 * MIN);
});

test("la pausa congela el tiempo", () => {
  let state = sessionReducer(start(), { type: "toggle", now: 10_000 });
  state = sessionReducer(state, { type: "tick", now: 5 * MIN });
  assert.equal(remainingMs(state), 50_000);
  state = sessionReducer(state, { type: "toggle", now: 5 * MIN });
  state = sessionReducer(state, { type: "tick", now: 5 * MIN + 10_000 });
  assert.equal(remainingMs(state), 40_000);
});

test("cambiar de paso en pausa mantiene la pausa", () => {
  let state = sessionReducer(start(), { type: "toggle", now: 10_000 });
  state = sessionReducer(state, { type: "go", step: 1, now: 12_000 });
  assert.equal(state.anchor, null);
  assert.equal(remainingMs(state), 2 * MIN);
});

test("Actio se detiene en cero y retroceder vuelve a correr", () => {
  let state = sessionReducer(start(), { type: "tick", now: 60 * MIN });
  assert.equal(state.step, 4);
  assert.equal(isTimeUp(state), true);
  assert.equal(sessionReducer(state, { type: "toggle", now: 61 * MIN }), state);
  state = sessionReducer(state, { type: "go", step: 3, now: 61 * MIN });
  assert.equal(isTimeUp(state), false);
  assert.equal(state.anchor, 61 * MIN);
});

test("ignora pasos fuera de rango", () => {
  const state = start();
  assert.equal(sessionReducer(state, { type: "go", step: -1, now: 1 }), state);
  assert.equal(sessionReducer(state, { type: "go", step: 5, now: 1 }), state);
});
