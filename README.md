# Femme Pet

A desktop pet for Linux, macOS and Windows, based on Femme Soule from *Drunken Goddess Reflux*.

> **Unofficial fan work.** Not affiliated with Alliance Arts Inc. or WHO YOU.
> The drawing, animations and effects were made for this project; apart from the intro song (see Music) no game files are included.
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
| Right click → Show me… | Strikes a pose: finger guns, mad laugh, flop on the floor, pink blob and more |
| Right click → Music, or drop a song on her | Finds the beat and dances to it |

Every drink makes her sway and hiccup more, and her antics wilder. Too many end in a reflux, in one of three styles.
Ignore her for a few minutes and she gets jealous; later she falls asleep.

## Music

*Music → Drunken Goddess Reflux - Intro* plays the game's intro with a full stage show around her: spotlights,
an equaliser, slamming words and flying glasses, timed to the song. The song is also recognised when you add your own copy.
*Stage effects* turns the show on for every song, or off. Clicks go through it.

> `src/renderer/music/intro.mp3` belongs to its publisher and is here for private use only.
> Delete it before making this repository or the packages public; the app works without it.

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
- `src/renderer/stage.js`, `scenes.js`, `recognise.js`: the stage show, its order, and recognising the intro
- `src/renderer/lines.js`: everything she says
