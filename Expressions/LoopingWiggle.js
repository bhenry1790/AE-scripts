// Looping Wiggle
// Apply to: any property that can wiggle (Position, Rotation, Scale, Opacity...)
//
// A wiggle that repeats exactly every `loopTime` seconds, so it
// loops without a jump. Handy for comps that are meant to loop.
// Set loopTime to the length of your comp (or any part of it).

var freq     = 2;   // wiggles per second
var amp      = 50;  // how far it wiggles, in the property's units
var loopTime = 3;   // seconds before it repeats

// Work out where we are in the loop and blend two wiggles,
// one loopTime apart. At the start of the loop we see only the first,
// and by the end we see only the second, which matches the start.
var t  = time % loopTime;
var w1 = wiggle(freq, amp, 1, 0.5, t);
var w2 = wiggle(freq, amp, 1, 0.5, t - loopTime);

linear(t, 0, loopTime, w1, w2);
