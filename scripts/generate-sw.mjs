// Se ejecuta después de `next build`: escribe out/sw.js con la lista exacta de
// archivos, para que la app abra completa sin conexión tras la primera visita.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const OUT = "out";

const entries = await readdir(OUT, { recursive: true, withFileTypes: true });
const files = entries
  .filter((entry) => entry.isFile())
  .map((entry) => relative(OUT, join(entry.parentPath, entry.name)).split(sep).join("/"))
  .filter(
    (file) =>
      file === "index.html" ||
      file === "manifest.webmanifest" ||
      file.startsWith("icons/") ||
      file.startsWith("_next/static/"),
  )
  .sort();

const hash = createHash("sha256");
for (const file of files) hash.update(file).update(await readFile(join(OUT, file)));

const version = `lectio-${hash.digest("hex").slice(0, 12)}`;
const urls = files.map((file) => (file === "index.html" ? "/" : `/${file}`));

await writeFile(
  join(OUT, "sw.js"),
  `const CACHE = ${JSON.stringify(version)};
const URLS = ${JSON.stringify(urls)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(URLS.map((url) => new Request(url, { cache: "reload" }))),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("lectio-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const key = request.mode === "navigate" && url.pathname === "/" ? "/" : request;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(key))
      .then((hit) => hit ?? fetch(request)),
  );
});
`,
);

console.log(`Sin conexión: ${urls.length} archivos (${version})`);
