# Midnight Fortunes

**[Play the game](https://rajasekhar3007.github.io/midnight-bloom/)** · [Run locally](#run-locally) · [Architecture](#architecture) · [Verification](docs/testing.md) · [Credits](#credits-and-references)

A New Year’s Eve game by [Thippireddy Raja Sekhar Reddy](https://github.com/Rajasekhar3007) for the SRM University-AP Unstop Igniters Club Round 2 festival challenge.

[![Midnight Fortunes title screen. A white fox opens a glowing box under a full moon.](docs/screenshots/fortune-home.jpg)](https://rajasekhar3007.github.io/midnight-bloom/)

It is the last night of 2026. A fox guards a cabinet of 100 sealed boxes. Remember something you loved, name something you want to leave behind, then pick a direction for 2027. Can you solve the puzzle in your box before the clock runs out? If you do, you might get to rewrite a moment from last year.

The idea comes from *omikuji*, the paper fortunes visitors draw at Japanese shrines and temples. In this fictional festival, the player earns a draw through reasoning, chance decides the power, and the player decides how to use it. An unfavorable slip can be tied at the shrine to leave the bad luck behind.

## Play your draw

1. Select **Choose a box**. Pick one of the numbered drawers or let the fox pick. You can still change your mind at this point.
2. Choose a high point, a hardship and a hope for the new year. **Open box** starts your single two-minute draw. Leaving the page does not pause the clock.
3. Choose one of four answers by touch, mouse or keys **1–4**. A first mistake halves the remaining time. A second mistake or a timeout closes the box. Every result explains the answer.
4. If you succeed, reveal a fortune. The deck contains **95 distinct cards and five bad-luck slips**. Keep your card for later or use it once. A bad-luck slip grants no wish.
5. Apply your card to a fictional month or person and seal the story. A card can send you back to your birthday month, change a decision, let you give a wish away or release someone's influence. Save the illustrated card as a **960 × 1440 PNG**. Your personal note stays out of the image.

| Choose a drawer | Race the clock |
| --- | --- |
| ![The vault with box 23 selected](docs/screenshots/fortune-vault.jpg) | ![A timed question about the birthday paradox](docs/screenshots/fortune-quiz.jpg) |

![A Second Chance card called Red Wings and the memories chosen for this draw](docs/screenshots/fortune-card.jpg)

## Practice without spending your draw

Open **Practice quiz** at any time. Solve the 100 boxes in any order with 60 seconds per puzzle. Green drawers mark solved puzzles. **Next challenge** skips completed boxes while there are unsolved ones. Practice never grants an extra fortune. Use **M** for sound, **Esc** to step back and the top-right expand control for fullscreen where supported.

| Topic | Boxes | What you will encounter |
| --- | ---: | --- |
| Logic | 32 | Contradictory witnesses, parity, constrained crossings and deduction |
| Mathematics | 32 | Conditional probability, counting, geometry and relative speed |
| General knowledge | 20 | Space, time, festivals, physics and digital images |
| Current affairs | 16 | Dated 2025–26 events in science, sport and culture with sources after each answer |

The three shortcut buttons in practice open original wordings of an arithmetic problem, the birthday paradox and a Roman numeral question discussed in coverage of *Alice in Borderland* Season 3. The remaining questions draw on classic puzzles, science, traditions and news. The game uses its own setting, character, rules, illustrations and sound.

## What makes a draw personal

- **One rule, many endings.** The same challenge can lead to different fortunes for different players. Eleven families of powers guide how to change your story. A twelfth family holds the unlucky slips.
- **100 presentations.** Each box combines a landscape, an illustrated emblem, a color and a star pattern. A box-specific bell pitch and a variation on one of six recorded effects accompany the reveal. The 13 landscapes and 12 illustrations are reused in distinct pairings.
- **Local play.** No sign-in or backend is needed. One draw is remembered per browser profile on this site. Clearing site data or changing profiles allows a fresh draw. If storage is blocked, progress lasts only while the tab stays open. Different players can draw the same power. Each draw gets a random serial and its own constellation on the keepsake.
- **Private reflections.** The game stores choices, the deadline and the sealed note under `midnight.2027.draw` in local storage. Anyone using the same browser profile can read the story. Use **Erase private note** to remove the text and target while keeping the draw spent. Practice progress and the mute preference have separate keys. The game does not send your choices to a server.

## Lantern trail · A second way to celebrate

[Play Midnight Bloom](https://rajasekhar3007.github.io/midnight-bloom/lanterns.html) · [How the solver works](docs/design.md)

It’s 11:48 p.m. A white fox on a snowy rooftop has twelve wishes to deliver before midnight. Trace a single trail through the paper lanterns. Each solved trail launches fireworks in the order you chose, and the clock advances one minute.

### Play a round

1. Choose **Play game**. The gold ring marks your current lantern. In the first puzzle, tap the other amber lantern, then the blue star, then the blue flower.
2. Connect each lantern once. You can tap one at a time or drag through a sequence. Lines may cross. The lantern you touch determines the next match.
3. Save the **bell** for the last move when it appears. From wish seven onward, the match alternates between color and symbol. The prompt changes with each hop.
4. If you get stuck, tap a lit lantern to rewind, use **Undo**, or ask for a **Hint**. The hint finds a route that still works, backing up only as far as necessary.
5. Solve all twelve wishes to ring in the New Year. Open **Wish book** to replay a puzzle or choose **Paint the sky** at any point. Tap for a firework or draw a glowing message that dissolves into sparks.

The clock waits for you. A completed puzzle earns one star, a finish without hints earns two, and a finish without hints or rewinds earns three. Restart begins a fresh attempt. Replaying a wish never lowers its best score.

| Matching lanterns in A Quiet Snow | Drawing fireworks in Paint the sky |
| --- | --- |
| ![Five of nine lanterns linked in wish six](docs/screenshots/lanterns.jpg) | ![Four different colored fireworks above the festival bay](docs/screenshots/paint.jpg) |

### A New Year told through the rules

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

### Lantern controls and accessibility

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

**Tests** require Node.js 20 or newer. From the repository root, run `node --test tests/*.test.mjs`. No package installation, environment variables or API keys are required.

**Deployment** uses GitHub Pages. The `gh-pages` branch contains the published snapshot of `dist/` at its root. The source and documentation live on `main`. There is no compilation step. Keep the folder layout intact and serve `.mjs` files as JavaScript.

## Architecture

Both games run in the browser using HTML, CSS and native JavaScript ES modules. Midnight Fortunes loads a fixed permutation of 100 questions. Each new attempt shuffles the choices once and sets an absolute deadline. The rules check the deadline again when an answer arrives, even if the browser has suspended the animation loop. A successful annual draw progresses from `asking` to `won`, `revealed` and `sealed`. A timeout or second mistake is terminal. Practice uses the same judge without access to the reward path.

In the Lantern trail, HTML buttons and SVG artwork form the interactive board. A separate Canvas 2D layer handles snowfall, sparks, gravity and fading trails. The puzzle engine accepts an ordered list of lantern IDs and has no dependency on rendering or input. Web Audio creates short effects alongside a local MP3 soundtrack.

| Path | Responsibility |
| --- | --- |
| [dist/index.html](dist/index.html) · [dist/style.css](dist/style.css) | Game screens, responsive layout, native dialogs, focus and motion settings |
| [dist/fortune/main.mjs](dist/fortune/main.mjs) · [fortune.css](dist/fortune/fortune.css) | Vault, reflection, quiz, story, accessibility and saved draw |
| [dist/fortune/rules.mjs](dist/fortune/rules.mjs) | Question mapping, timers, state transitions and box themes |
| [dist/fortune/questions.mjs](dist/fortune/questions.mjs) · [deck.mjs](dist/fortune/deck.mjs) | Questions, answer explanations, source URLs and fortune text |
| [dist/fortune/sound.mjs](dist/fortune/sound.mjs) · [souvenir.mjs](dist/fortune/souvenir.mjs) | Reveal cues and local Canvas PNG export |
| [dist/lanterns.html](dist/lanterns.html) | Companion game entry point |
| [dist/src/game.mjs](dist/src/game.mjs) | Screen transitions, player input, trails, scoring, persistence and the midnight sequence |
| [dist/src/puzzles.mjs](dist/src/puzzles.mjs) | Twelve boards, move validation, backtracking solver and hints |
| [dist/src/scenery.mjs](dist/src/scenery.mjs) | Landscape selection, portrait focus, and gallery thumbnails |
| [dist/src/art.mjs](dist/src/art.mjs) | SVG lanterns, crests, icons and star awards |
| [dist/src/sky.mjs](dist/src/sky.mjs) · [dist/src/painting.mjs](dist/src/painting.mjs) | Particle simulation, freehand sampling and firework rendering |
| [dist/src/audio.mjs](dist/src/audio.mjs) | Music playback, mute control and synthesized sound effects |
| [dist/assets](dist/assets) | Local artwork, music, fonts and font licenses |
| [tests](tests) · [docs](docs) | Repeatable tests, design notes and screenshots |

In Lantern trail, best star ratings and mute preference are stored under `midnight-bloom.v1` in the current browser’s local storage. The game works with temporary session progress if storage is blocked. Refreshing restarts an unfinished attempt. Progress does not sync across devices.

## Credits and references

- **Creator** — Thippireddy Raja Sekhar Reddy. Solo project with AI assistance for implementation, puzzle iteration, tests, and documentation using OpenAI ChatGPT and Codex.
- **Artwork and sound** — The two title illustrations, card art, twelve settings and festival waterfront were generated for this game using OpenAI Image Generation. The instrumental track and the reveal effects were generated with OpenAI Sound. ImageMagick and FFmpeg prepared the WebP and MP3 assets. Lanterns, UI icons and fireworks are drawn in code. The screenshots above were captured in Chromium.
- **Type** — [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) and [DM Sans](https://github.com/googlefonts/dm-fonts), distributed under their respective [Cormorant](dist/assets/fonts/cormorant-garamond-OFL.txt) and [DM Sans](dist/assets/fonts/dm-sans-OFL.txt) SIL Open Font Licenses.
- **Puzzles and news** — [TheSmartLocal’s discussion of the Season 3 puzzles](https://thesmartlocal.com/read/alice-in-borderland-3-questions/) informed the three adaptations in boxes 15, 23 and 50. Links to the dated sources for the current affairs questions, including NASA, ISRO, the ICC and the UN, are in the [question bank](dist/fortune/questions.mjs) and in the result screens.
- **Festival research** — [Japan National Tourism Organization on omikuji](https://faq.japan-travel.jnto.go.jp/en/japan-magazine/2007_omikuji/) and the following New Year resources informed the design.
- **Bells and fireworks** — [Japan National Tourism Organization on New Year’s Eve bells](https://www.japan.travel/en/my/solo-japan/fancy-an-imaginary-tour-on-this-new-years-eve-experience-the-jap/), [Spain’s official tourism portal on the twelve chimes](https://www.spain.info/en/calendar/new-years-eve/) and [City of Sydney’s New Year fireworks](https://www.sydneynewyearseve.com/fireworks). These informed the concept. No pictures or recordings were copied from these sites.

The game code and documentation are available under the [MIT License](LICENSE). The font files retain the licenses listed above.
