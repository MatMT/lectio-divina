import assert from "node:assert/strict";
import { test } from "node:test";
import { distribute, totalMinutes } from "../src/features/setup/durations.ts";

test("el reparto siempre suma el total y ningún paso queda en cero", () => {
  for (let total = 10; total <= 120; total++) {
    const minutes = distribute(total);
    assert.equal(totalMinutes(minutes), total);
    assert.ok(minutes.every((value) => value >= 1));
  }
});
