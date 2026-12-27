# Verification notes

Run the suite from the project root with Node.js 20 or newer.

```sh
node --test tests/*.test.mjs
```

The 16 lantern tests cover board counts, one solvable route per wish, legal match transitions, the final bell constraint, star scoring and hint recovery from every reachable incomplete trail. They use the same puzzle module as the browser.

Ten additional tests use the production fortune rules. They check complete question coverage, source links for current affairs, featured answers, unique visual and audio pairings, deck contents, saved deadlines, penalties, terminal states, practice restrictions and single-use endings.

## Midnight Fortunes in Chromium

| Scenario | Observed result |
| --- | --- |
| Annual draw | Box 23 accepted three choices. Reloading and resuming preserved the deadline and answer order. |
| Correct answer | The birthday paradox explanation appeared before the reveal. The Red Wings card opened a month picker and private note. |
| Persistence | Reloading after sealing offered My story. Opening it restored the same card and ending. |
| Export | The 960 × 1440 PNG appeared in the preview without the private note. Chromium confirmed a download from the local file link. |
| Practice | A wrong answer disabled that option and halved the clock. A subsequent correct answer showed the solution. |
| Responsive layout | Desktop, 390 × 844 portrait and 844 × 390 landscape viewports were checked. |
| Companion | Lantern trail opened the original game. Fortunes returned to the saved story menu. |

## Lantern trail in Chromium

The following scenarios were exercised in Chromium during development.

| Scenario | Observed result |
| --- | --- |
| First wish | A wrong crest and color left the count unchanged. Dragging to the amber star advanced the count. |
| Rewind and retry | Undo removed a step. Restart cleared the attempt and allowed a three-star finish. |
| Dead end in The Little Bell | Hint backed up two moves and highlighted a viable next lantern. |
| Progress after reload | Completed wishes stayed unlocked. Continue opened the next unsolved puzzle. |
| Full campaign | Twelve completed stages reached 00:00, 108 lights and a maximum of 36 stars. |
| Wish book | Completed levels could be reopened and the finale could be replayed. |
| Paint the sky | A drag made a luminous line and a tap made a radial burst. Finish returned to the menu. |
| Responsive layout | The title and puzzle were inspected at 390 × 844, 320 × 520 and 844 × 390 CSS pixels in addition to desktop. |

These are browser viewport checks. They do not certify a particular physical phone or every browser engine.
