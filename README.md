<div align="center">

# Femme Pet

**A tipsy desktop companion for Linux, macOS and Windows,<br>based on Femme Soule from *Drunken Goddess Reflux*.**

[**Download**](../../releases/latest) · [**Watch the demo with sound**](docs/demo.mp4)

[![She is thrown around, makes faces and dances on her stage](docs/demo.gif)](docs/demo.mp4)

</div>

She lives on top of your windows: pick her up, throw her, pat her head, pour her drinks (too many, if you like)
and play her a song. Everything outside her outline stays clickable.

| Many moods | Her own stage show |
| --- | --- |
| ![Eight of her poses](docs/faces.jpg) | ![Dancing among spotlights, flying glasses and big words](docs/stage.jpg)<br>![The right-click menu](docs/menu.jpg) |

## Download

Get the file for your system from the [latest release](../../releases/latest):
`.dmg` for macOS, `.exe` for Windows (no installation), `.AppImage` for Linux.

The packages are not signed with a paid certificate, so the system may warn you at the first start:

- **macOS:** after the blocked start, System Settings → Privacy & Security → *Open Anyway*.
- **Windows:** in the SmartScreen window, *More info* → *Run anyway*.
- **Linux:** `chmod +x FemmePet-*.AppImage`, then run it. On Wayland it needs XWayland.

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

## Where things are

- `src/main.js`: window, menu, tray, settings, playlist
- `src/renderer/brain.js`: behaviour and physics
- `src/renderer/character.js`, `pose.js`, `dance.js`: drawing, poses, dance moves
- `src/renderer/beat.js`: finding the beat of a song
- `src/renderer/stage.js`, `scenes.js`, `recognise.js`: the stage show, its order, and recognising the intro
- `src/renderer/lines.js`: everything she says

To publish a release, raise the version in `package.json` and merge to `main`: the workflow builds the packages and attaches them.

## Credits

- Unofficial fan work, not affiliated with Alliance Arts Inc. or WHO YOU. Femme Soule and *Drunken Goddess Reflux* belong to them;
  see the [publisher's rules for fan works](https://alliance-arts.co.jp/en/news-detail/2794).
- The intro song (`src/renderer/music/intro.mp3`, also heard in the demo video) is the publisher's and is used with permission.
- Voice: **VOICEVOX:四国めたん**
- Drawing, animations, effects and the built-in song were made for this project.
