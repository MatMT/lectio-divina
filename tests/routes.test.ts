import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { mergeBackup, parseBackup, serializeBackup } from "../src/features/backup/backup-model.ts";
import {
  applyOrder,
  completeDay,
  EMPTY_ROUTES,
  moveDay,
  parsePassageList,
  parseRoute,
  parseRoutesState,
  upsertRoute,
  type ReadingRoute,
} from "../src/features/routes/route-model.ts";

const library = JSON.parse(
  readFileSync(new URL("../src/features/routes/library.json", import.meta.url), "utf8"),
) as ReadingRoute[];

const route = (id: string, count: number): ReadingRoute => ({
  id,
  name: id,
  description: "",
  moment: "night",
  days: Array.from({ length: count }, (_, i) => ({
    title: "",
    passage: `Juan ${i + 1}`,
    question: "",
  })),
});

const entry = (id: string, date: string) => ({
  id,
  date,
  passage: "",
  intention: "",
  commitment: id,
});

test("la biblioteca es válida y tiene las duraciones pedidas", () => {
  assert.deepEqual(
    library.map(({ days }) => days.length),
    [7, 7, 7, 7, 7, 7, 14, 30],
  );
  for (const item of library) {
    assert.deepEqual(parseRoute(item), item);
    for (const { title, passage, question } of item.days) {
      assert.ok(title && question);
      assert.match(passage, /^(\d )?\p{L}+ \d+(, \d+-\d+)?$/u);
    }
  }
});

test("limpia una lista pegada sin romper los libros con número", () => {
  const text =
    "1. Juan 3, 16\n\n- 1 Reyes 19, 9-16\r\nDía 3: Salmo 23\n  2 Corintios 12, 7-10 \nNoche 5 - Lucas 1\n10) Marcos 4";
  assert.deepEqual(parsePassageList(text), [
    "Juan 3, 16",
    "1 Reyes 19, 9-16",
    "Salmo 23",
    "2 Corintios 12, 7-10",
    "Lucas 1",
    "Marcos 4",
  ]);
});

test("completar avanza un día y el último cierra la ruta", () => {
  const item = route("a", 2);
  let state = completeDay({ ...EMPTY_ROUTES, activeId: "a" }, item, 0);
  assert.equal(state.progress.a.day, 1);
  assert.equal(state.activeId, "a");
  state = completeDay(state, item, 1);
  assert.equal(state.progress.a.day, 2);
  assert.equal(state.activeId, null);
});

test("acortar una ruta propia ajusta el progreso", () => {
  let state = upsertRoute({ ...EMPTY_ROUTES, activeId: "a" }, route("a", 5));
  state = completeDay(state, route("a", 5), 3);
  state = upsertRoute(state, route("a", 3));
  assert.equal(state.progress.a.day, 3);
  assert.equal(state.activeId, null);
  assert.equal(state.custom.length, 1);
});

test("reordenar la biblioteca guarda solo el orden y se puede deshacer", () => {
  const original = library[0];
  const passages = (item: ReadingRoute) => item.days.map(({ passage }) => passage);
  let state = moveDay(EMPTY_ROUTES, original, 0, 2);
  let shown = applyOrder(original, state.order[original.id]);
  assert.deepEqual(state.order[original.id], [1, 2, 0, 3, 4, 5, 6]);
  assert.equal(passages(shown)[2], passages(original)[0]);
  assert.deepEqual(parseRoutesState(JSON.parse(JSON.stringify(state))), state);
  state = moveDay(state, shown, 6, 0);
  shown = applyOrder(original, state.order[original.id]);
  assert.deepEqual([...passages(shown)].sort(), [...passages(original)].sort());
  state = moveDay(moveDay(state, shown, 0, 6), shown, 2, 0);
  assert.deepEqual(state.order, {});
});

test("reordenar una ruta propia conserva su avance", () => {
  const item = route("a", 4);
  const before = completeDay(upsertRoute(EMPTY_ROUTES, item), item, 0);
  const state = moveDay(before, item, 3, 1);
  assert.deepEqual(
    state.custom[0].days.map(({ passage }) => passage),
    ["Juan 1", "Juan 4", "Juan 2", "Juan 3"],
  );
  assert.equal(state.progress.a.day, 1);
  assert.deepEqual(state.order, {});
});

test("ignora un orden dañado o de otro largo", () => {
  const { order } = parseRoutesState({ order: { a: [0, 0], b: [2, 1], c: "x", d: [1, 0] } });
  assert.deepEqual(order, { d: [1, 0] });
  assert.equal(applyOrder(library[0], [1, 0]), library[0]);
});

test("importar no cambia el orden de una ruta ya empezada", () => {
  const item = route("a", 3);
  const mine = { journal: [], routes: completeDay(EMPTY_ROUTES, item, 0) };
  const order = { a: [2, 1, 0], b: [1, 0] };
  const theirs = { journal: [], routes: { ...EMPTY_ROUTES, order } };
  assert.deepEqual(mergeBackup(mine, theirs).data.routes.order, { b: [1, 0] });
});

test("la copia va y vuelve igual", () => {
  const item = route("a", 3);
  const data = {
    journal: [entry("x", "2026-12-30T04:00:00.000Z")],
    routes: completeDay(upsertRoute(EMPTY_ROUTES, item), item, 0),
  };
  assert.deepEqual(parseBackup(serializeBackup(data, new Date())), data);
});

test("importar suma sin reemplazar lo del dispositivo", () => {
  const shared = route("a", 9);
  const mine = {
    journal: [entry("x", "2026-12-30T04:00:00.000Z")],
    routes: completeDay(EMPTY_ROUTES, shared, 4),
  };
  const theirs = {
    journal: [
      { ...entry("x", "2026-12-30T04:00:00.000Z"), commitment: "viejo" },
      entry("y", "2026-12-31T04:00:00.000Z"),
    ],
    routes: completeDay(upsertRoute(EMPTY_ROUTES, route("b", 3)), shared, 1),
  };
  const { data, addedEntries, addedRoutes } = mergeBackup(mine, theirs);
  assert.deepEqual(
    data.journal.map(({ commitment }) => commitment),
    ["y", "x"],
  );
  assert.equal(data.routes.progress.a.day, 5);
  assert.deepEqual([addedEntries, addedRoutes], [1, 1]);
});

test("rechaza archivos ajenos y descarta datos dañados", () => {
  for (const text of ["no es json", "null", '{"app":"otra"}'])
    assert.equal(parseBackup(text), null);
  assert.deepEqual(parseBackup('{"app":"lectio-divina","journal":[{"id":1}],"routes":5}'), {
    journal: [],
    routes: EMPTY_ROUTES,
  });
  const state = parseRoutesState({
    custom: [{ id: "A b" }, { id: "ok", name: "x", days: [{}] }],
    progress: { ok: { day: -4 } },
  });
  assert.equal(state.custom.length, 1);
  assert.equal(state.progress.ok.day, 0);
});
