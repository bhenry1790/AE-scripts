# Expressions

Expressions you paste onto a layer property.

## How to apply an expression

1. Select the property, such as Opacity.
2. Alt-click (Windows) or Option-click (Mac) its stopwatch.
3. Paste in the contents of the `.js` file.

## Expressions

| Expression | Apply to | What it does |
|---|---|---|
| [AutoFade.js](AutoFade.js) | Opacity | Fades in at the layer's in-point and out at its out-point. Change `fadeIn` / `fadeOut` (in seconds) at the top. |
| [LoopingWiggle.js](LoopingWiggle.js) | Any wiggle-able property | A wiggle that repeats seamlessly every `loopTime` seconds. Set `freq`, `amp` and `loopTime` at the top. |
| [KeyframeOvershoot.js](KeyframeOvershoot.js) | Any keyframed property | Overshoots and springs back into place after each keyframe. Set `amp`, `freq` and `decay` at the top. |
