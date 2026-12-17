// NYE_ConfettiPop.jsx
// Builds a single confetti "pop" comp in After Effects, meant to sit behind the
// countdown numbers.
// Run via: File > Scripts > Run Script File...
//
// Creates a 4-second comp called "Confetti Pop". At 0s the confetti explodes outward
// in all directions from the Burst Point, slows down, drifts down and fades out.
// Drop it into your countdown below the number layers and duplicate it as needed.
//
// Adjust it with the controls on the "Pop Control" layer, including six color
// pickers (Color 1-6) and a Seed slider for a different random pattern.
//
// MIT License - see LICENSE in the repo root

(function () {
    var PIECES = 120;   // number of confetti pieces
    var DUR = 4;        // comp length in seconds

    // Starting colors (RGB 0-1). Change these later with the Color 1-6 pickers.
    var START_COLORS = [
        [1.00, 0.82, 0.25],  // gold
        [0.80, 0.82, 0.86],  // silver
        [1.00, 1.00, 1.00],  // white
        [1.00, 0.40, 0.65],  // pink
        [0.30, 0.60, 1.00],  // blue
        [0.40, 0.95, 0.75]   // mint
    ];

    app.beginUndoGroup("Build Confetti Pop");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Confetti Pop", W, H, 1, DUR, FPS);
    comp.motionBlur = true;

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Pop Control";
    var fx = ctrl.property("ADBE Effect Parade");

    for (var ci = 0; ci < START_COLORS.length; ci++) {
        var cc = fx.addProperty("ADBE Color Control");
        cc.name = "Color " + (ci + 1);
        var rgb = START_COLORS[ci];
        cc.property(1).setValue([rgb[0], rgb[1], rgb[2], 1]);
    }

    var bp = fx.addProperty("ADBE Point Control");
    bp.name = "Burst Point";
    bp.property(1).setValue([W / 2, H / 2]);

    function addSlider(name, value) {
        var s = fx.addProperty("ADBE Slider Control");
        s.name = name;
        s.property(1).setValue(value);
    }
    addSlider("Power", 1400);        // explosion speed (px/s)
    addSlider("Gravity", 400);       // pull downward
    addSlider("Drag", 1);            // air resistance multiplier (higher = smaller, floatier pop)
    addSlider("Flutter", 30);        // side-to-side sway (px)
    addSlider("Spin", 1);            // tumble speed multiplier
    addSlider("Fade Start", 2);      // seconds before pieces start fading out
    addSlider("Fade Duration", 1);   // seconds the fade takes
    addSlider("Seed", 1);            // change for a different random pattern

    var CTRL = 'thisComp.layer("Pop Control")';
    var SEED = 'Math.round(' + CTRL + '.effect("Seed")("Slider")) * 10000';

    // ---------- Expressions ----------
    // Each piece uses its layer index (plus Seed) as a random seed, so every piece
    // is unique but stable from frame to frame.
    var positionExpr = [
        'var c = ' + CTRL + ';',
        'var t = time;',
        'var p0 = c.effect("Burst Point")("Point");',
        'var power = c.effect("Power")("Slider");',
        'var g = c.effect("Gravity")("Slider");',
        'var dragMul = c.effect("Drag")("Slider");',
        'var flutter = c.effect("Flutter")("Slider");',
        'seedRandom(index + ' + SEED + ', true);',
        'var ang = random(0, 2 * Math.PI);',
        'var sp = power * Math.sqrt(random(0.05, 1));', // fills the burst instead of forming a ring
        'var k = random(2.0, 3.5) * dragMul;',
        'var fFreq = random(2, 5), fPhase = random(0, 6.283);',
        'var vt = g / k;', // terminal fall speed
        'var vx = Math.cos(ang) * sp;',
        'var vy = Math.sin(ang) * sp;',
        'var e = 1 - Math.exp(-k * t);',
        'var sway = flutter * Math.sin(t * fFreq + fPhase) * Math.min(t, 1);',
        'var x = p0[0] + (vx / k) * e + sway;',
        'var y = p0[1] + ((vy - vt) / k) * e + vt * t;',
        '[x, y, 0];'
    ].join('\n');

    function spinExpr(seedOffset, minRate, maxRate) {
        return [
            'var c = ' + CTRL + ';',
            'seedRandom(index + ' + seedOffset + ' + ' + SEED + ', true);',
            'var start = random(0, 360);',
            'var rate = random(' + minRate + ', ' + maxRate + ') * c.effect("Spin")("Slider");',
            'start + time * rate;'
        ].join('\n');
    }

    // Each piece picks one of the six colors at random
    var colorExpr = [
        'var c = ' + CTRL + ';',
        'seedRandom(index + 5000 + ' + SEED + ', true);',
        'var n = Math.min(' + START_COLORS.length + ', Math.floor(random(1, ' + (START_COLORS.length + 1) + ')));',
        'c.effect("Color " + n)("Color");'
    ].join('\n');

    // Fade out, slightly staggered per piece
    var opacityExpr = [
        'var c = ' + CTRL + ';',
        'seedRandom(index + 6000 + ' + SEED + ', true);',
        'var fs = c.effect("Fade Start")("Slider") + random(-0.4, 0.4);',
        'var fd = Math.max(0.01, c.effect("Fade Duration")("Slider"));',
        'linear(time, fs, fs + fd, 100, 0);'
    ].join('\n');

    // ---------- Confetti pieces ----------
    // All pieces share one white solid; a Fill effect gives each its color.
    var BASE_W = 24, BASE_H = 14;
    var tmp = comp.layers.addSolid([1, 1, 1], "Confetti Pop Piece", BASE_W, BASE_H, 1);
    var src = tmp.source;
    tmp.remove();

    for (var i = 0; i < PIECES; i++) {
        var layer = comp.layers.add(src);
        layer.name = "Piece " + (i + 1);
        layer.threeDLayer = true;
        layer.motionBlur = true;

        var fill = layer.property("ADBE Effect Parade").addProperty("ADBE Fill");
        fill.property("ADBE Fill-0002").expression = colorExpr;

        var s = 60 + Math.random() * 70; // 60%-130% size variation
        var tr = layer.property("ADBE Transform Group");
        tr.property("ADBE Scale").setValue([s, s * (0.7 + Math.random() * 0.6), 100]);
        tr.property("ADBE Position").expression = positionExpr;
        tr.property("ADBE Rotate X").expression = spinExpr(1000, 200, 720);
        tr.property("ADBE Rotate Y").expression = spinExpr(2000, -240, 240);
        tr.property("ADBE Rotate Z").expression = spinExpr(3000, -120, 120);
        tr.property("ADBE Opacity").expression = opacityExpr;
    }

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Confetti Pop comp created!\n\n" +
        "Select 'Pop Control' to change the colors, Burst Point and other settings.\n" +
        "Drag the comp into your countdown below the number layers, then duplicate it as needed.");
})();
