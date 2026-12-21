# NYE: New Year's Eve countdown pack

Fourteen After Effects scripts for a New Year's Eve countdown. Each one builds its own comp with a control layer, so you can mix and match them.

Run a script with **File → Scripts → Run Script File…** in After Effects. All scripts except NYE_Countdown match the size and frame rate of the comp that's open when you run them.

## Putting it together

1. Run **NYE_Countdown.jsx** first. It creates the main **NYE Countdown** comp.
2. With that comp open, run any of the other scripts. Each creates its own comp.
3. Drag the new comps into **NYE Countdown** and stack them like this (top to bottom):

| Layer | Starts at |
|---|---|
| Streamers | 60 s (midnight) |
| Confetti | 60 s (midnight) |
| Light Streaks (Add or Screen mode) | 0 s |
| Number / Words (from the countdown) | – |
| Progress Ring | 0 s |
| Confetti Pop (duplicate as needed) | wherever you want a pop |
| Glitter Rain | 0 s |
| Background (from the countdown) | – |

Tip: turn off the comp's motion blur switch while previewing, and turn it back on to render. For heavy comps like Confetti Pop, pre-render to ProRes 4444 with alpha and use the rendered file instead.

## Scripts

| Script | What it does | Length |
|---|---|---|
| [NYE_Countdown.jsx](#nye_countdownjsx) | 60 → 0 countdown with spelled-out words | 70 s |
| [NYE_Confetti.jsx](#nye_confettijsx) | Confetti cannons followed by confetti rain | 10 s |
| [NYE_ConfettiPop.jsx](#nye_confettipopjsx) | A single confetti burst behind the numbers | 4 s |
| [NYE_LightStreaks.jsx](#nye_lightstreaksjsx) | Glowing lines whip across the screen on every tick | 60 s |
| [NYE_GlitterRain.jsx](#nye_glitterrainjsx) | Slowly falling, twinkling gold glitter | 60 s |
| [NYE_Streamers.jsx](#nye_streamersjsx) | Curly ribbons that fall and unfurl | 12 s |
| [NYE_ProgressRing.jsx](#nye_progressringjsx) | A ring around the number that drains over 60 s | 60 s |
| [NYE_BigCountdown.jsx](#nye_bigcountdownjsx) | Standalone wallpaper-style countdown with giant rolling numbers | 70 s |
| [NYE_OutlineCountdown.jsx](#nye_outlinecountdownjsx) | Standalone poster-style countdown with giant, cropped, repeated outlines | 70 s |
| [NYE_TileCountdown.jsx](#nye_tilecountdownjsx) | Standalone full-frame grid of the number, randomly solid or outlined, that slides in from a new side each tick | 70 s |
| [NYE_RowCountdown.jsx](#nye_rowcountdownjsx) | Standalone rows of the number that move in alternating directions | 70 s |
| [NYE_WordCountdown.jsx](#nye_wordcountdownjsx) | Row Countdown with the numbers spelled out: SIXTY, FIFTY NINE… | 70 s |
| [NYE_MixedCountdown.jsx](#nye_mixedcountdownjsx) | Rows alternating digits and words: 59 above FIFTY NINE | 70 s |
| [NYE_Midnight.jsx](#nye_midnightjsx) | Final 10-second countdown: the "1" shatters and the shards fly into the year | 17 s |

### NYE_Countdown.jsx

Builds a 60-second New Year's Eve countdown comp (1920×1080, 30 fps, 70 s).

- Shows the number with its spelled-out word below it: **60 / SIXTY!**, **59 / FIFTY NINE!** … **1 / ONE!**
- Both pop on every tick.
- At zero it switches to **2027 / HAPPY NEW YEAR!**
- The **Countdown Control** layer has sliders for **Start Number** and **Pop Amount**.
- The text is driven by expressions, so you can restyle the font, color and size freely.

### NYE_Confetti.jsx

Builds a 10-second **Confetti** comp that bursts at 0 s. Drop it into any comp and slide it to where you want the burst.

- Two cannons fire from the bottom corners, followed by confetti raining from the top.
- Pieces tumble in 3D, flutter as they fall, and use motion blur.
- The **Confetti Control** layer has:
  - **Color 1–6**: the confetti colors
  - **Power**, **Gravity**, **Drag**, **Flutter**, **Spin**, **Rain Share**
- Change `PIECES` (count) or `DUR` (length) at the top of the script.

### NYE_ConfettiPop.jsx

Builds a 4-second **Confetti Pop** comp: a single burst at 0 s, meant to sit behind the countdown numbers. Duplicate it as often as you like.

- Confetti explodes outward in all directions from the **Burst Point**, slows, drifts down and fades out.
- The **Pop Control** layer has:
  - **Color 1–6**: the confetti colors
  - **Burst Point**: where the pop happens (defaults to the center of the frame)
  - **Power**, **Gravity**, **Drag**, **Flutter**, **Spin**
  - **Fade Start**, **Fade Duration**: when and how quickly the pieces disappear
  - **Seed**: a different random pattern
- Duplicating the layer gives an identical pop. For a different-looking pop, duplicate the comp in the Project panel and change its **Seed**, or flip/rotate the duplicated layer.

### NYE_LightStreaks.jsx

Builds a 60-second **Light Streaks** comp: glowing lines whip across the screen on every tick, starting at 0 s.

- The **Streak Control** layer has:
  - **Color 1–4**: the streak colors
  - **Interval**: seconds between ticks (default 1)
  - **Streaks Per Tick**: how many fire each tick (up to 6)
  - **Streak Time**, **Thickness**, **Angle Range**, **Seed**
- Tip: set the comp's layer to **Add** or **Screen** mode in your countdown for a brighter look.

### NYE_GlitterRain.jsx

Builds a 60-second **Glitter Rain** comp: tiny twinkling gold dots and sparkles that fall slowly and continuously. Built to be light to render (2D shapes, no motion blur), so it works as a background for the whole countdown.

- The **Glitter Control** layer has:
  - **Color 1–3**: the glitter colors (light, mid and deep gold)
  - **Fall Speed**, **Drift**, **Size**, **Twinkle Speed**, **Min Opacity**, **Seed**
- One **Glitter Glow** adjustment layer adds the glow. Turn it off for a faster preview.

### NYE_Streamers.jsx

Builds a 12-second **Streamers** comp: curly ribbons drop from above the frame at 0 s, twisting and unfurling as they fall.

- The **Streamer Control** layer has:
  - **Color 1–6**: the ribbon colors
  - **Fall Speed**, **Sway**
  - **Length**, **Curl Size**, **Curls**, **Twist Speed**, **Unfurl Time**, **Ribbon Width**
  - **Seed**
- Change `STREAMERS` (count) or `DUR` (length) at the top of the script.

### NYE_ProgressRing.jsx

Builds a 60-second **Progress Ring** comp: a ring around the countdown number that empties clockwise from 12 o'clock over 60 seconds, over a dim track ring. It's centered where `NYE_Countdown.jsx` puts the number.

- The **Ring Control** layer has:
  - **Ring Color**, **Final Color** (used for the last seconds), **Track Color**
  - **Center**, **Radius**, **Thickness**, **Track Opacity**
  - **Duration**: seconds to fully drain (default 60)
  - **Warning Time**: when to switch to Final Color (default the last 10 seconds)
  - **Tick Steps**: drain in one-second steps instead of smoothly
  - **Reverse**: drain counter-clockwise

### NYE_BigCountdown.jsx

Builds a 70-second **Big Countdown** comp: a full-screen, wallpaper-style countdown that works on its own instead of NYE_Countdown.

- One giant number fills the frame with a hard, offset poster shadow. On every tick it rolls up like an odometer: the old number slides up and out as the new one slides in.
- Behind it, a tilted brick pattern of the same number, outlined, slowly drifts over a gradient background with a soft vignette, and flashes on each tick.
- At zero it rolls to the **Year** (2027).
- The number always shrinks to fit the width, so the script also works in vertical or phone-size comps.
- The **Big Control** layer has:
  - **Start Number**, **Year**
  - **Number Color**, **Final Color** (used for the last seconds), **Shadow Color**, **Pattern Color**, **Background Top**, **Background Bottom**
  - **Number Size**, **Shadow Depth**, **Roll Time**, **Warning Time**
  - **Pattern Opacity**, **Pattern Flash**, **Pattern Angle**, **Pattern Scale**, **Pattern Speed**
- The text is driven by expressions, so you can change the font on the **Number**, **Number Out** and **Pattern** layers. Use the same font on Number and Number Out.

### NYE_OutlineCountdown.jsx

Builds a 70-second **Outline Countdown** comp: a modern, poster-style countdown that works on its own. It has a flat, bold color field, oversized type and repeated outlines.

- **Background:** the current number is set enormous, bigger than the frame and cropped by its edges, as a stack of repeated outlines that fade with distance. Between ticks it slowly pushes in.
- **Front:** the number is set large in a solid color with an ink outline, over a stack of outlined plates.
- On every tick, both stacks collapse onto the new number and fan back out, one outline after another.
- Small labels sit in the corners: **NEW YEAR'S EVE**, **42 / 60**, **2026 — 2027**, **T-00:42**.
- At zero it shows the **Year** (2027), and the top-right label reads **MIDNIGHT**.
- The **Outline Control** layer has:
  - **Start Number**, **Year**, **Warning Time**
  - **Background Color**, **Ink Color**, **Number Color**, **Final Color**, **Plate Color**, **Background Line Color**
  - **Number Position**, **Number Size**, **Line Width**, **Plate Step**, **Plate Angle**, **Pop**
  - **Background Position**, **Background Size**, **Background Step**, **Background Angle**, **Background Opacity**, **Background Fade**, **Background Zoom**
  - **Unfold Time**, **Stagger**
- Change `FONT`, `BG_ECHOES` (background outlines) or `FG_ECHOES` (plates) at the top of the script. A heavy font such as Arial Black suits the look best.
- Colors update live from the controls in After Effects 2020 (17.0) and later. In older versions, use the default colors or restyle the text layers by hand.

### NYE_TileCountdown.jsx

Builds a 70-second **Tile Countdown** comp: no single hero number, just the current number tiled across the whole frame in big rows that bleed off every edge. It works on its own.

- Each number in the grid is randomly solid or outlined, with a new random mix on every tick. Every other row shifts half a step like bricks.
- On every tick the new grid pushes the old one off screen, and the direction changes each time: **in from the right, then the top, the left, the bottom**, and around again.
- At zero the year slides in.
- The **Tile Control** layer has:
  - **Start Number**, **Year**, **Warning Time**
  - **Background Color**, **Tile Color**, **Final Color**
  - **Tile Size**, **Line Width**, **Brick Offset**
  - **Outline Share**: the percentage of numbers drawn as outlines (0 = all solid, 100 = all outlines)
  - **Seed**: a different random mix
  - **New Mix Each Tick**: turn off to keep the same pattern every second
  - **Slide Time**, **Push Distance** (over 100% leaves a gap between the grids)
- The random outlines come from the **Random Outlines** text animator on the **Tiles A**, **Tiles B**, **Tiles A Out** and **Tiles B Out** layers (the grids take turns, so change all four).
- Change `FONT`, `ROWS` or `COLS` at the top of the script. Add rows and columns if you set **Tile Size** well below 100%.

### NYE_RowCountdown.jsx

Builds a 70-second **Row Countdown** comp, a variation on NYE_TileCountdown. Rows of the current number fill the frame and move in alternating directions: **the top row moves right, the middle row left, the bottom row right**. It works on its own.

- Each number in a row is randomly solid or outlined, with a new random mix on every tick. Every other row is offset by half a number, like bricks.
- On every tick each row's new numbers push the old ones out along that row's direction, nose to tail, one row slightly after the next. They land in the brick pattern, and only then do the rows start drifting the same way, each at a clearly different speed.
- By default the rows take turns in a new random order on each tick, a clear step apart.
- At zero the year slides in.
- The **Row Control** layer has:
  - **Start Number**, **Year**, **Warning Time**
  - **Background Color**, **Tile Color**, **Final Color**
  - **Tile Size**, **Line Width**, **Outline Share**, **Seed**, **New Mix Each Tick**
  - **Flip Directions**: make the top row move left instead
  - **Slide Time**, **Push Gap**, **Drift Speed**
  - **Row Stagger**: seconds between each row's push (0 = all rows change together)
  - **Random Order**: rows push in a new random order each tick (off = top to bottom)
  - **Speed Jitter**: how much faster or slower each push can be (%, off by default)
  - **Drift Jitter**: how far apart the rows' drift speeds are (%; 40 = from 60% to 140% of **Drift Speed**)
  - **Timing Seed**: a different random order and timing
- Change `ROWS` at the top of the script for more or fewer rows (default 3). The text size follows the row height.

### NYE_WordCountdown.jsx

Builds a 70-second **Word Countdown** comp, a version of NYE_RowCountdown with the numbers spelled out: **SIXTY • SIXTY • SIXTY**, then **FIFTY NINE • FIFTY NINE**, and so on. It works on its own.

- Five rows fill the frame and move in alternating directions, with the same push, drift and random solid/outline words as Row Countdown.
- Every other row is offset by half a word, like bricks. Each push lands the words in that brick pattern, and only then do the rows start drifting, each at a clearly different speed (**Drift Jitter** sets how far apart the speeds are).
- At zero the rows alternate **HAPPY NEW YEAR** and the year.
- The **Word Control** layer has the same controls as Row Control. **Row Stagger** defaults to 0.05 s, so all five rows still change within 0.2 s of the tick.
- Change `ROWS` or `FINAL_WORDS` (the text shown at zero) at the top of the script.

### NYE_MixedCountdown.jsx

Builds a 70-second **Mixed Countdown** comp that combines Row Countdown and Word Countdown. Five rows alternate between digits and words: **59 • 59 • 59** on the top row, **FIFTY NINE • FIFTY NINE** below it, and so on, moving in alternating directions. It works on its own.

- It has the same push, drift, random row order, brick offset and random solid/outline numbers and words as Word Countdown.
- At zero the digit rows show the year and the word rows show **HAPPY NEW YEAR**.
- The **Mixed Control** layer has the same controls as Word Control, plus **Swap Rows**, which puts words on the top row instead of digits.
- Change `ROWS` or `FINAL_WORDS` at the top of the script.

### NYE_Midnight.jsx

Builds a **Midnight** comp with the last ten seconds and the midnight moment (about 17 s). It stands on its own, made to cut into an edit. There's no background: the comp is transparent, so it goes over any footage or background.

- **0–10 s:** a big hero number counts down from 10 to 1. Each tick slams in with a pop, an outline echo that blooms outward, a ring and a little shake, all building toward 1.
- **10 s, MIDNIGHT:** a flash and a shockwave go off, and the "1" bursts into about 160 sharp shards, some solid and some outlined. In one continuous motion they fly out fast, slow almost to a stop as if in "bullet time" (still drifting and turning), then accelerate back in along curved paths.
- **About 11.9 s:** the shards hit the year at full speed and vanish into it as it's revealed, with a second flash and shockwave. **HAPPY NEW YEAR** fades up underneath, and the year slowly pushes in.
- The start, midnight and the year reveal are marked on the **Midnight Control** layer.
- **Editable text:** the **Year** and **Happy New Year** layers are ordinary text layers, so type your own text and pick any font in the Character panel. The countdown number's font can be changed the same way.
- The **Midnight Control** layer has **Number Color**, **Year Color**, **Shard Color**, **Ring Color**, **Flash Color**, **Pop**, **Shake**, **Ring Opacity**, **Echo Opacity**, **Flash Opacity** (0 turns the flashes off) and **Push In**.
- The shards are keyframed on every frame (no expressions), so they render quickly, though the script itself can take a minute to run. They live in a precomp called **Midnight Shards**. The `BURST`, `HANG` and `INWARD` values set the burst, bullet-time and return timing. At the top of the script you can change `COUNT_FROM`, `SHARDS`, `OUTLINE_SHARE`, `SEED` (for a different explosion), `HOLD` (seconds on the year) and the timing values.

## License

[MIT](../LICENSE)
