import assert from "node:assert/strict";
import { test } from "node:test";
import { parseMusicLink } from "../src/features/audio/music-link.ts";
import { PLAYLISTS } from "../src/features/audio/playlists.ts";

const ID = "37i9dQZF1DWZqd5JICZI0u";

test("acepta enlaces de Spotify", () => {
  const expected = { service: "Spotify", url: `https://open.spotify.com/playlist/${ID}` };
  for (const link of [
    `https://open.spotify.com/playlist/${ID}?si=abc`,
    `open.spotify.com/intl-es/playlist/${ID}`,
    `  https://open.spotify.com/embed/playlist/${ID} `,
    `spotify:playlist:${ID}`,
  ]) {
    assert.deepEqual(parseMusicLink(link), expected);
  }
  assert.equal(parseMusicLink("https://spotify.link/aBc1?x=1")?.url, "https://spotify.link/aBc1");
});

test("acepta enlaces de Apple Music", () => {
  assert.deepEqual(parseMusicLink("https://music.apple.com/sv/album/x/123?i=456&l=es"), {
    service: "Apple Music",
    url: "https://music.apple.com/sv/album/x/123?i=456",
  });
});

test("rechaza lo demás", () => {
  for (const link of [
    "",
    "hola",
    "javascript:alert(1)",
    "https://evil.com/open.spotify.com/playlist/1",
    "https://open.spotify.com.evil.com/playlist/1",
    "https://open.spotify.com/user/yo",
  ]) {
    assert.equal(parseMusicLink(link), null, link);
  }
});

test("las playlists sugeridas son enlaces válidos y no se repiten", () => {
  const urls = PLAYLISTS.flatMap(({ items }) =>
    items.map(({ path }) => `https://open.spotify.com/${path}`),
  );
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) assert.equal(parseMusicLink(url)?.url, url);
});
