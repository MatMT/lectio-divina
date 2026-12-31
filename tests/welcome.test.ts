import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { distribute, totalMinutes } from "../src/features/setup/durations.ts";
import {
  EXPERIENCES,
  GOALS,
  recommend,
  WELCOME_KEY,
  WELCOME_SCRIPT,
} from "../src/features/welcome/welcome-model.ts";

const library = JSON.parse(
  readFileSync(new URL("../src/features/routes/library.json", import.meta.url), "utf8"),
) as { id: string }[];

test("cada respuesta lleva a una ruta que existe, y todas las rutas se recomiendan", () => {
  const ids = new Set<string>();
  for (const { id: experience } of EXPERIENCES) {
    for (const { id: goal } of GOALS) {
      const { routeId, minutes } = recommend(experience, goal);
      ids.add(routeId);
      assert.equal(totalMinutes(distribute(minutes)), minutes);
    }
  }
  assert.deepEqual([...ids].sort(), library.map(({ id }) => id).sort());
});

test("quien empieza recibe menos minutos y nunca la ruta de 30 días", () => {
  assert.equal(recommend("first", "peace").minutes, 10);
  assert.equal(recommend("first", "jesus").routeId, "evangelio-de-juan");
  assert.equal(recommend("regular", "jesus").routeId, "sabiduria-y-evangelio");
});

function open(saved: Record<string, string>) {
  const dataset: Record<string, string> = {};
  const localStorage = Object.create({
    getItem: (key: string) => saved[key] ?? null,
    setItem: (key: string, value: string) => void (saved[key] = value),
  });
  Object.assign(localStorage, saved);
  let later = () => {};
  runInNewContext(WELCOME_SCRIPT, {
    localStorage,
    document: { documentElement: { dataset } },
    setTimeout: (callback: () => void) => void (later = callback),
  });
  const shown = dataset.welcome === "pending";
  later();
  assert.equal(dataset.welcome, undefined, "nunca se queda oculta");
  return { status: saved[WELCOME_KEY], shown };
}

test("la bienvenida sale al abrir por primera vez, no a quien ya usaba la app", () => {
  assert.deepEqual(open({}), { status: '"pending"', shown: true });
  assert.deepEqual(open({ "otra:clave": "1" }), { status: '"pending"', shown: true });
  assert.deepEqual(open({ "lectio:journal": "[]" }), { status: '"done"', shown: false });
  assert.deepEqual(open({ [WELCOME_KEY]: '"pending"', "lectio:routes": "{}" }).shown, true);
  assert.deepEqual(open({ [WELCOME_KEY]: '"done"' }).shown, false);
});
