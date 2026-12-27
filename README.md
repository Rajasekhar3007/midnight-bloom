# Midnight Bloom

**[Play Midnight Bloom](https://midnight-bloom.tripleturaco256.chatgpt.site)** · [How the solver works](docs/design.md) · [Test notes](docs/testing.md) · [Credits](#credits-and-references)

It’s 11:48 p.m. A white fox on a snowy rooftop has twelve wishes to deliver before midnight. Trace a single trail through the paper lanterns. Each solved trail launches fireworks in the order you chose, and the clock advances one minute.

[![Midnight Bloom title screen with a scarf-wearing fox watching the fireworks](docs/screenshots/title.jpg)](https://midnight-bloom.tripleturaco256.chatgpt.site)

A single-player New Year’s Eve puzzle game by [Thippireddy Raja Sekhar Reddy](https://github.com/Rajasekhar3007), created for the SRM University-AP Unstop Igniters Club Round 2 festival challenge.

## Play a round

1. Choose **Play game**. The gold ring marks your current lantern. In the first puzzle, tap the other amber lantern, then the blue star, then the blue flower.
2. Connect each lantern once. You can tap one at a time or drag through a sequence. Lines may cross. The lantern you touch determines the next match.
3. Save the **bell** for the last move when it appears. From wish seven onward, the match alternates between color and symbol. The prompt changes with each hop.
4. If you get stuck, tap a lit lantern to rewind, use **Undo**, or ask for a **Hint**. The hint finds a route that still works, backing up only as far as necessary.
5. Solve all twelve wishes to ring in the New Year. Open **Wish book** to replay a puzzle or choose **Paint the sky** at any point. Tap for a firework or draw a glowing message that dissolves into sparks.

The clock waits for you. A completed puzzle earns one star, a finish without hints earns two, and a finish without hints or rewinds earns three. Restart begins a fresh attempt. Replaying a wish never lowers its best score.

| Matching lanterns in A Quiet Snow | Drawing fireworks in Paint the sky |
| --- | --- |
| ![Five of nine lanterns linked in wish six](docs/screenshots/lanterns.jpg) | ![Four different colored fireworks above the festival bay](docs/screenshots/paint.jpg) |

## A New Year told through the rules

The setting is a fictional mountain town. Two real traditions shape the puzzles. The twelve midnight chimes of Spain’s New Year celebration inspired the twelve wishes, one for each month. The 108 strikes of Japan’s *Joya no Kane* inspired the total number of lanterns across all boards. The clock, the lantern count, and the fireworks all advance through play.

| Wishes | Lanterns per board | New challenge |
| --- | --- | --- |
| 1–2 | 4, 5 | Match the color **or** the symbol |
| 3–6 | 6, 7, 8, 9 | Reserve the bell for last |
| 7–12 | 9, 10, 11, 12, 13, 14 | Alternate the match type after every move |

Each wish has its own illustrated backdrop. The journey takes you from a lantern street and temple bell to a frozen lake, a bamboo path, a clock tower and a grove of plum blossoms. Unlocked scenes become thumbnails in the Wish book. The finale opens another view over a festival on the bay.

| The Little Bell | Midnight Bloom |
| --- | --- |
| ![Temple bell in wish three](docs/screenshots/bell.jpg) | ![Fourteen lanterns in the plum grove](docs/screenshots/bloom.jpg) |

The order of play doubles as the firework choreography. In the last puzzle there are 132 legal solutions. Different routes light up different parts of the sky first.

<details>
<summary>See the midnight finale</summary>

![Twelve unlocked landscapes in the Wish book](docs/screenshots/book.jpg)

![All twelve wishes completed with 36 stars](docs/screenshots/finale.jpg)

</details>

## Controls and accessibility

| Action | Pointer or touch | Keyboard |
| --- | --- | --- |
| Link a lantern | Tap or drag | Tab to focus, Enter or Space to select |
| Rewind | Tap a lit lantern or Undo | Z or Backspace |
| Restart this wish | Restart | R |
| Get a hint | Hint | H |
| Toggle sound | Speaker | M |
| Fullscreen where supported | Expand icon | F |
| Leave the puzzle | Home | Escape |

Each cap has one to four dots to distinguish amber, blue, rose and jade without relying on hue. Lantern buttons have descriptive labels. The game respects reduced-motion preferences. Freehand drawing uses a pointer or touch.

## Run locally

The public version needs only a modern browser with JavaScript enabled. To run a copy on your computer, install Git and Python 3, then run the following in a terminal.

```sh
git clone https://github.com/Rajasekhar3007/midnight-bloom.git
cd midnight-bloom
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

On Windows with the Python launcher, use `py -3 -m http.server 8080 --bind 127.0.0.1 --directory dist` for the last command. Open [localhost on port 8080](http://127.0.0.1:8080/). ES modules need an HTTP server. Opening the HTML file from disk may prevent the scripts from loading.

**Tests** require Node.js 20 or newer. From the repository root, run `node --test tests/puzzles.test.mjs`. No package installation, environment variables or API keys are required.

**Deployment** uses the contents of `dist/` as the static site root. There is no compilation step. Keep the folder layout intact and serve `.mjs` files as JavaScript.

## Architecture

The game runs entirely in the browser. HTML buttons and SVG artwork form the interactive board. A separate Canvas 2D layer handles snowfall, sparks, gravity and fading trails. The puzzle engine accepts an ordered list of lantern IDs and has no dependency on rendering or input. Web Audio creates short effects alongside a local MP3 soundtrack.

| Path | Responsibility |
| --- | --- |
| [dist/index.html](dist/index.html) · [dist/style.css](dist/style.css) | Game screens, responsive layout, native dialogs, focus and motion settings |
| [dist/src/game.mjs](dist/src/game.mjs) | Screen transitions, player input, trails, scoring, persistence and the midnight sequence |
| [dist/src/puzzles.mjs](dist/src/puzzles.mjs) | Twelve boards, move validation, backtracking solver and hints |
| [dist/src/scenery.mjs](dist/src/scenery.mjs) | Landscape selection, portrait focus, and gallery thumbnails |
| [dist/src/art.mjs](dist/src/art.mjs) | SVG lanterns, crests, icons and star awards |
| [dist/src/sky.mjs](dist/src/sky.mjs) · [dist/src/painting.mjs](dist/src/painting.mjs) | Particle simulation, freehand sampling and firework rendering |
| [dist/src/audio.mjs](dist/src/audio.mjs) | Music playback, mute control and synthesized sound effects |
| [dist/assets](dist/assets) | Local artwork, music, fonts and font licenses |
| [tests](tests) · [docs](docs) | Repeatable tests, design notes and screenshots |

Best star ratings and mute preference are stored under `midnight-bloom.v1` in the current browser’s local storage. The game works with temporary session progress if storage is blocked. Refreshing restarts an unfinished attempt. Progress does not sync across devices.

## Credits and references

- **Creator** — Thippireddy Raja Sekhar Reddy. Solo project with AI assistance for implementation, puzzle iteration, tests, and documentation using OpenAI ChatGPT and Codex.
- **Artwork and sound** — The title artwork, twelve settings and festival waterfront were generated for this game using OpenAI Image Generation. The instrumental track was generated with OpenAI Sound. ImageMagick and FFmpeg prepared the WebP and MP3 assets. Lanterns, UI icons and fireworks are drawn in code. The screenshots above were captured in Chromium.
- **Type** — [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) and [DM Sans](https://github.com/googlefonts/dm-fonts), distributed under their respective [Cormorant](dist/assets/fonts/cormorant-garamond-OFL.txt) and [DM Sans](dist/assets/fonts/dm-sans-OFL.txt) SIL Open Font Licenses.
- **Festival research** — [Japan National Tourism Organization on New Year’s Eve bells](https://www.japan.travel/en/my/solo-japan/fancy-an-imaginary-tour-on-this-new-years-eve-experience-the-jap/), [Spain’s official tourism portal on the twelve chimes](https://www.spain.info/en/calendar/new-years-eve/) and [City of Sydney’s New Year fireworks](https://www.sydneynewyearseve.com/fireworks). These informed the concept. No pictures or recordings were copied from these sites.

The game code and documentation are available under the [MIT License](LICENSE). The font files retain the licenses listed above.
