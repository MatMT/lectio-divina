/** Música instrumental en Spotify. `path` es lo que sigue a open.spotify.com/. */
export type Playlist = { name: string; detail: string; path: string };

export const PLAYLISTS: { title: string; items: Playlist[] }[] = [
  {
    title: "Para orar",
    items: [
      {
        name: "Piano católico",
        detail: "Música Católica Instrumental, de Athenas",
        path: "playlist/5wSwjj17lONiMOgTdyVcD4",
      },
      {
        name: "Cantos católicos sin voz",
        detail: "Música Católica Instrumental, de Musical Songsdei",
        path: "playlist/4XcJyS1bC6zsG9SVHZnCSC",
      },
      {
        name: "Taizé sin voces",
        detail: "Taizé Instrumental 1",
        path: "album/752hgIqt8r0rD6UBkn3Xnx",
      },
      {
        name: "Meditación serena",
        detail: "Peaceful Meditation, de Spotify",
        path: "playlist/37i9dQZF1DWZqd5JICZI0u",
      },
    ],
  },
  {
    title: "Para dormir",
    items: [
      {
        name: "Piano tranquilo",
        detail: "Peaceful Piano, de Spotify",
        path: "playlist/37i9dQZF1DX4sWSpwq3LiO",
      },
      {
        name: "Guitarra suave",
        detail: "Peaceful Guitar, de Spotify",
        path: "playlist/37i9dQZF1DX0jgyAiPl8Af",
      },
      {
        name: "Para conciliar el sueño",
        detail: "Sleep, de Spotify",
        path: "playlist/37i9dQZF1DWZd79rJ6a7lp",
      },
      {
        name: "Sueño profundo",
        detail: "Deep Sleep, de Spotify",
        path: "playlist/37i9dQZF1DWYcDQ1hSjOpY",
      },
    ],
  },
];
