import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEmbedLink } from "../src/features/audio/embed-link.ts";

const ID = "37i9dQZF1DWZqd5JICZI0u";

test("acepta enlaces de Spotify", () => {
  const expected = { service: "spotify", uri: `spotify:playlist:${ID}` };
  for (const link of [
    `https://open.spotify.com/playlist/${ID}?si=abc`,
    `open.spotify.com/intl-es/playlist/${ID}`,
    `  https://open.spotify.com/embed/playlist/${ID} `,
    `spotify:playlist:${ID}`,
  ]) {
    assert.deepEqual(parseEmbedLink(link), expected);
  }
});

test("acepta enlaces de Apple Music", () => {
  assert.deepEqual(parseEmbedLink("https://music.apple.com/sv/album/x/123?i=456&l=es"), {
    service: "apple",
    url: "https://embed.music.apple.com/sv/album/x/123?theme=dark&i=456",
    height: 175,
  });
  assert.equal(parseEmbedLink("https://music.apple.com/us/playlist/a/pl.123")?.service, "apple");
});

test("rechaza lo demás", () => {
  for (const link of [
    "",
    "hola",
    "javascript:alert(1)",
    "https://spotify.link/abc",
    "https://evil.com/open.spotify.com/playlist/1",
    "https://open.spotify.com.evil.com/playlist/1",
    "https://open.spotify.com/user/yo",
  ]) {
    assert.equal(parseEmbedLink(link), null, link);
  }
});
