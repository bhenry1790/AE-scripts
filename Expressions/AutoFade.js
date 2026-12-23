// Auto Fade
// Apply to: Opacity
//
// Fades the layer in at its in-point and out at its out-point.
// Trim or move the layer and the fades follow it.
// The fade goes up to the Opacity value you set, so for a fade
// to 50% just set Opacity to 50.

var fadeIn  = 0.5;  // seconds; 0 turns the fade-in off
var fadeOut = 0.5;  // seconds; 0 turns the fade-out off

// The last frame you can see is one frame before outPoint
var lastFrame = outPoint - thisComp.frameDuration;
var dur = lastFrame - inPoint;

// On short layers, keep the two fades from overlapping
var fi = Math.min(fadeIn,  dur / 2);
var fo = Math.min(fadeOut, dur / 2);

var a = 1;
if (fi > 0) a = Math.min(a, ease(time, inPoint, inPoint + fi, 0, 1));
if (fo > 0) a = Math.min(a, ease(time, lastFrame - fo, lastFrame, 1, 0));

value * a;
