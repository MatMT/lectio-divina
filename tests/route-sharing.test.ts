import assert from "node:assert/strict";
import { test } from "node:test";
import library from "../src/features/routes/library.json" with { type: "json" };
import {
  decodeRoute,
  encodeRoute,
  findToken,
  MAX_QR_LINK,
  routeLink,
} from "../src/features/routes/route-link.ts";
import type { ReadingRoute } from "../src/features/routes/route-model.ts";
import { searchRoutes } from "../src/features/routes/route-search.ts";

const routes = library as ReadingRoute[];

test("una ruta propia llega entera por el link", async () => {
  for (const route of routes) {
    const link = routeLink("https://ejemplo.app/", await encodeRoute(route, false));
    const token = findToken(`Mira esta ruta: ${link} ¿te gusta?`);
    assert.ok(token);
    assert.deepEqual(await decodeRoute(token, route.id), { route });
  }
});

test("un mes de citas con título cabe en el QR", async () => {
  const month = routes.find(({ days }) => days.length === 30)!;
  const days = month.days.map((day) => ({ ...day, question: "" }));
  const link = routeLink("https://ejemplo.app/", await encodeRoute({ ...month, days }, false));
  assert.ok(link.length <= MAX_QR_LINK, String(link.length));
});

test("las de la biblioteca viajan solo con su id", async () => {
  const token = await encodeRoute(routes[0], true);
  assert.deepEqual(await decodeRoute(token, "x"), { libraryId: routes[0].id });
});

test("un link dañado no rompe nada", async () => {
  assert.equal(findToken("https://ejemplo.app/"), null);
  assert.equal(await decodeRoute("r.abc", "x"), null);
  const token = await encodeRoute(routes[0], false);
  assert.equal(await decodeRoute(token.slice(0, -20), "x"), null);
});

test("busca sin tildes por nombre, cita o título", () => {
  assert.equal(searchRoutes(routes, "  ").length, 0);
  assert.equal(searchRoutes(routes, "PROPOSITO")[0].route.id, "fortaleza");
  const [match] = searchRoutes(routes, "isaias 40");
  assert.match(match.route.days[match.day!].passage, /Isaías 40/);
  assert.equal(searchRoutes(routes, "zzz").length, 0);
});
