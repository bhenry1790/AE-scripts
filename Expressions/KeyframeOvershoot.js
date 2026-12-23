// Keyframe Overshoot
// Apply to: any keyframed property (Position, Scale, Rotation, Opacity...)
//
// When the layer arrives at a keyframe, it overshoots and settles back,
// like it's on a spring. The faster it was moving into the keyframe,
// the bigger the overshoot. Keyframes it arrives at slowly
// (eased, or holds) barely overshoot at all.

var amp   = 0.05;  // how far it overshoots; try 0.02 to 0.1
var freq  = 2.5;   // bounces per second
var decay = 6;     // how fast it settles; higher means it stops sooner

// Find the most recent keyframe we've passed
var n = 0;
if (numKeys > 0) {
  n = nearestKey(time).index;
  if (key(n).time > time) n--;
}

if (n > 0) {
  var t = time - key(n).time;
  // Speed just before the keyframe, i.e. how fast it arrived
  var v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
  value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t);
} else {
  value;
}
