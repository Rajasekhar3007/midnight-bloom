# Designing the lantern trail

## A puzzle that becomes a performance

Each round starts with one burning lantern. The player chooses an order for all the others. A move adds a point to a luminous line and sounds a short chime. When the last lantern lights, the same ordered list drives the firework sequence. A player who makes a different choice sees a different show.

The clock starts at 23:48 and advances on completion, so there is room to plan. The early boards have one solution each. Echo rounds create more branches, but restrict which property can match at each step. The final board accepts 132 orders that start at the prescribed lamp and finish at the bell.

## The changing scenery

The first wish opens on the snow-covered town. Three WebP sprite sheets contain the next eleven settings and the festival bay. Each sheet has four scenes, so a single image request supplies the next group of backgrounds. The Wish book and the playing field both use the same scenery index. Smaller screens retain a chosen focal point and blend the landscape into a dark sky. The ambient particles include petals in the plum grove, thicker snowfall at the frozen lake, and wind across the bamboo path.

## Model and solver

A lantern has an ID, a color and a crest. The board stores screen coordinates separately from the rules. Portrait layouts transpose the two coordinates and recalculate the size from the closest pair of lanterns. Turning a phone does not change the legal moves.

For a normal wish, two lanterns are compatible when they share a color or crest. In echo rounds, the length of the current path and the board’s starting property determine which comparison is active. In either mode, previously visited lanterns are excluded and the bell stays unavailable until it is the only lantern left.

A legal hop can still lead to a dead end. The hint engine runs depth-first search from the player’s current trail. For each unsuccessful search state it remembers a visited bit mask and the last lamp ID. These determine all future choices, including echo parity. With at most 14 lanterns, the mask and a four-bit ID fit in one JavaScript integer.

If the trail has no complete continuation, the engine removes one step at a time and searches again. This preserves the longest solvable prefix. The player sees one suggested move instead of a full solution.

For a single search on a board of size *n*, at most *n* × 2ⁿ distinct endpoint and subset pairs can be explored. The actual boards are much smaller in practice. A hint has to search at most *n* prefixes. The tests enumerate all 1,590 unfinished legal paths across the twelve boards and check that a useful hint exists for every one.

## Rendering and interaction

- Native buttons provide focus, click, touch and keyboard input. Pointer capture keeps long drags on the board. The SVG path is reconstructed from the active buttons’ centers after a resize.
- Physics run in CSS pixels with a capped device pixel ratio. Exponential drag slows sparks while gravity bends the trails. The frame delta is clamped when the browser has been inactive.
- In Paint the sky, strokes are sampled at six-pixel intervals. Up to ten released strokes fade over four seconds. No drawing is uploaded.
- Audio starts on user interaction and pauses when the tab becomes hidden. A blocked audio device does not affect the puzzle rules.

## Extending a board

Edit the wish definition in [puzzles.mjs](../dist/src/puzzles.mjs). The first digit in each stamp selects a paper color and the second chooses a crest. IDs follow the order of stamps. Index zero starts lit. Boards with six or more lanterns use the last index as the bell. Each stamp needs one coordinate pair, expressed as a percentage of the field. Run the test suite and check both orientations after an edit.
