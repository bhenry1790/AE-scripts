# AE-scripts

After Effects scripts and expressions.

## How to run a script

In After Effects: **File → Scripts → Run Script File…** and choose the `.jsx` file.

## Scripts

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

Tip: turn off the comp's motion blur switch while previewing, and turn it back on to render.

## License

[MIT](LICENSE)
