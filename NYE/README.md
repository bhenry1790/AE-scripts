# NYE: New Year's Eve countdown pack

Seven After Effects scripts for a New Year's Eve countdown. Each one builds its own comp with a control layer, so you can mix and match them.

Run a script with **File → Scripts → Run Script File…** in After Effects. All scripts except the countdown match the size and frame rate of the comp that's open when you run them.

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

## License

[MIT](../LICENSE)
