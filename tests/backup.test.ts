import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeBackup, parseBackup, serializeBackup } from "../src/features/backup/backup-model.ts";
import { EMPTY_ROUTES } from "../src/features/routes/route-model.ts";

const entry = (id: string, passage: string) => ({
  id,
  passage,
  intention: "",
  commitment: "",
  date: "2026-12-30T21:00:00.000Z",
});
const now = new Date("2026-12-30T22:00:00.000Z");

test("una copia exportada se lee igual", () => {
  const data = { journal: [entry("a", "Salmo 23")], routes: EMPTY_ROUTES };
  assert.deepEqual(parseBackup(serializeBackup(data, now)), data);
});

test("rechaza archivos ajenos o dañados", () => {
  for (const text of ["", "no es json", "null", "[]", '{"a":1}']) {
    assert.equal(parseBackup(text), null);
  }
});

test("importar suma lo que falta y respeta lo que ya hay", () => {
  const current = { journal: [entry("a", "Salmo 23")], routes: EMPTY_ROUTES };
  const incoming = {
    journal: [entry("a", "otra cosa"), entry("b", "Juan 1, 1-18")],
    routes: EMPTY_ROUTES,
  };
  const { data, addedEntries } = mergeBackup(current, incoming);
  assert.equal(addedEntries, 1);
  assert.equal(data.journal.length, 2);
  assert.equal(data.journal.find(({ id }) => id === "a")?.passage, "Salmo 23");
});
