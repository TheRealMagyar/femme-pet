# Femme Pet

A desktop pet for Linux, macOS and Windows, based on Femme Soule from *Drunken Goddess Reflux*.

> **Unofficial fan work.** Not affiliated with Alliance Arts Inc. or WHO YOU.
> The drawing, animations, effects and built-in song were made for this project; no game files are included.
> Publisher's rules for fan works: https://alliance-arts.co.jp/en/news-detail/2794
>
> Voice: **VOICEVOX:四国めたん**

## What she does

| You | She |
| --- | --- |
| Drag her | Dangles and flails; let go with a swing to throw her |
| Click or rub her head | Enjoys the headpat |
| Click her body | Gets poked |
| Double click her body | Has another one of her last drink |
| Right click → Pour a drink | A glass appears: drag it to her mouth. The next one pours itself |
| Right click → Shot rush | Five in a row |
| Right click → Music, or drop a song on her | Finds the beat and dances to it |

Every drink makes her sway and hiccup more. Too many end in a reflux.
Ignore her for a few minutes and she gets jealous; later she falls asleep.

## Music

Add your own audio files (mp3, m4a, flac, wav, ogg) from the Music menu. If you own the official soundtrack,
its songs work too. Files stay where they are and are only read from your disk.

## Running from source

Needs Node.js 22 or later.

```sh
npm install
npm start
```

`npm test` runs the tests, `npm run dist` packages the app for the current system into `dist/`.
The **Build** workflow on GitHub Actions packages all three systems.

The voice clips are not in the repository; the workflow generates them. To make them locally:

```sh
docker run --rm -p 50021:50021 voicevox/voicevox_engine:cpu-latest
node tools/voices.mjs
```

Without them she uses the Japanese voice of the operating system, if there is one.

## First start

The packages are not signed with a paid certificate, so the system may warn you:

- **macOS:** after the first blocked start, System Settings → Privacy & Security → *Open Anyway*.
- **Windows:** in the SmartScreen window, *More info* → *Run anyway*.
- **Linux:** `chmod +x FemmePet-*.AppImage`, then run it. On Wayland it needs XWayland.

## Where things are

- `src/main.js`: window, menu, tray, settings, playlist
- `src/renderer/brain.js`: behaviour and physics
- `src/renderer/character.js`, `pose.js`, `dance.js`: drawing, poses, dance moves
- `src/renderer/beat.js`: finding the beat of a song
- `src/renderer/lines.js`: everything she says
