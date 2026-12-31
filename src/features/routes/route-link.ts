import { parseRoute, type ReadingRoute } from "./route-model.ts";

/**
 * Una ruta viaja completa dentro del enlace, después de «#»: esa parte no se
 * envía a ningún servidor. Las de la biblioteca viajan solo con su id.
 */

export type SharedRoute = { libraryId: string } | { route: ReadingRoute };

/** Con más texto, el QR queda tan denso que las cámaras no lo leen bien. */
export const MAX_QR_LINK = 1200;
const MAX_TOKEN = 60_000;
const MAX_BYTES = 300_000;
const MOMENTS = ["night", "morning", "any"] as const;

/** Contenido de la ruta sin su id; sirve también para saber si ya se tiene. */
export function routeContent({ name, description, moment, days }: ReadingRoute): string {
  return JSON.stringify([
    name,
    MOMENTS.indexOf(moment),
    description,
    days.map(({ passage, title, question }) =>
      question ? [passage, title, question] : title ? [passage, title] : [passage],
    ),
  ]);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/** Lee el flujo con un tope, para que un enlace malicioso no llene la memoria. */
async function readAll(stream: ReadableStream<Uint8Array>): Promise<Uint8Array<ArrayBuffer>> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = stream.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error("Ruta demasiado grande");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

export async function encodeRoute(route: ReadingRoute, inLibrary: boolean): Promise<string> {
  if (inLibrary) return `l.${route.id}`;
  const stream = new Blob([routeContent(route)])
    .stream()
    .pipeThrough(new CompressionStream("deflate-raw"));
  return `r.${toBase64Url(await readAll(stream))}`;
}

export function routeLink(base: string, token: string): string {
  return `${base}#ruta=${token}`;
}

/** Saca la ruta de un enlace, o de un texto que lo contenga. */
export function findToken(text: string): string | null {
  return /#ruta=([lr]\.[\w-]+)/.exec(text)?.[1] ?? null;
}

export async function decodeRoute(token: string, id: string): Promise<SharedRoute | null> {
  if (token.length > MAX_TOKEN) return null;
  if (token.startsWith("l.")) return { libraryId: token.slice(2) };
  try {
    const stream = new Blob([fromBase64Url(token.slice(2))])
      .stream()
      .pipeThrough(new DecompressionStream("deflate-raw"));
    const raw: unknown = JSON.parse(new TextDecoder().decode(await readAll(stream)));
    if (!Array.isArray(raw) || !Array.isArray(raw[3])) return null;
    const route = parseRoute({
      id,
      name: raw[0],
      moment: MOMENTS[raw[1] as number],
      description: raw[2],
      days: raw[3]
        .filter(Array.isArray)
        .map(([passage, title, question]) => ({ passage, title, question })),
    });
    return route && { route };
  } catch {
    return null;
  }
}
