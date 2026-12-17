// NYE_Confetti.jsx
// Builds a confetti burst comp in After Effects.
// Run via: File > Scripts > Run Script File...
//
// Creates a 10-second comp called "Confetti". Two confetti cannons fire from the
// bottom corners at 0s, followed by confetti raining down from above.
// Drop the comp into any other comp and slide it to wherever you want the burst.
//
// Adjust it with the controls on the "Confetti Control" layer, including
// six color pickers (Color 1-6) that set the confetti colors.
//
// MIT License - see LICENSE in the repo root

(function () {
    var PIECES = 200;   // number of confetti pieces (more = denser, slower to preview)
    var DUR = 10;       // comp length in seconds

    // Starting colors (RGB 0-1). Change these later with the Color 1-6 pickers.
    var START_COLORS = [
        [1.00, 0.82, 0.25],  // gold
        [0.80, 0.82, 0.86],  // silver
        [1.00, 1.00, 1.00],  // white
        [1.00, 0.40, 0.65],  // pink
        [0.30, 0.60, 1.00],  // blue
        [0.40, 0.95, 0.75]   // mint
    ];

    app.beginUndoGroup("Build Confetti");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Confetti", W, H, 1, DUR, FPS);
    comp.motionBlur = true;

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Confetti Control";
    var fx = ctrl.property("ADBE Effect Parade");

    for (var ci = 0; ci < START_COLORS.length; ci++) {
        var cc = fx.addProperty("ADBE Color Control");
        cc.name = "Color " + (ci + 1);
        var rgb = START_COLORS[ci];
        cc.property(1).setValue([rgb[0], rgb[1], rgb[2], 1]);
    }

    function addSlider(name, value) {
        var s = fx.addProperty("ADBE Slider Control");
        s.name = name;
        s.property(1).setValue(value);
    }
    addSlider("Power", 1800);     // launch speed (px/s)
    addSlider("Gravity", 300);    // pull downward
    addSlider("Drag", 1);         // air resistance multiplier (higher = floatier)
    addSlider("Flutter", 40);     // side-to-side sway (px)
    addSlider("Spin", 1);         // tumble speed multiplier
    addSlider("Rain Share", 35);  // % of pieces that rain from the top instead of the cannons

    var CTRL = 'thisComp.layer("Confetti Control")';

    // ---------- Expressions ----------
    // Each piece uses its layer index as a random seed, so every piece is unique
    // but stable from frame to frame.
    var positionExpr = [
        'var c = ' + CTRL + ';',
        'var t = time;',
        'var power = c.effect("Power")("Slider");',
        'var g = c.effect("Gravity")("Slider");',
        'var dragMul = c.effect("Drag")("Slider");',
        'var flutter = c.effect("Flutter")("Slider");',
        'var rainShare = c.effect("Rain Share")("Slider") / 100;',
        'var W = thisComp.width, H = thisComp.height;',
        'seedRandom(index, true);',
        'var isRain = random() < rainShare;',
        'var fromRight = random() < 0.5;',
        'var ang = degreesToRadians(random(50, 82));',
        'var sp = power * random(0.6, 1.2);',
        'var k = random(1.2, 2.0) * dragMul;',
        'var fFreq = random(2, 5), fPhase = random(0, 6.283);',
        'var rainX = random(0, W), rainY = random(60, 400), rainDelay = random(0.5, 4);',
        'var vt = g / k;', // terminal fall speed
        'var sway = flutter * Math.sin(t * fFreq + fPhase) * Math.min(t, 1);',
        'var x, y;',
        'if (isRain) {',
        '  x = rainX + sway;',
        '  y = -rainY + vt * (t - rainDelay);',
        '} else {',
        '  var x0 = fromRight ? W + 40 : -40;',
        '  var y0 = H + 40;',
        '  var vx = Math.cos(ang) * sp * (fromRight ? -1 : 1);',
        '  var vy = -Math.sin(ang) * sp;',
        '  var e = 1 - Math.exp(-k * t);',
        '  x = x0 + (vx / k) * e + sway;',
        '  y = y0 + ((vy - vt) / k) * e + vt * t;',
        '}',
        '[x, y, 0];'
    ].join('\n');

    function spinExpr(seedOffset, minRate, maxRate) {
        return [
            'var c = ' + CTRL + ';',
            'seedRandom(index + ' + seedOffset + ', true);',
            'var start = random(0, 360);',
            'var rate = random(' + minRate + ', ' + maxRate + ') * c.effect("Spin")("Slider");',
            'start + time * rate;'
        ].join('\n');
    }

    // Each piece picks one of the six colors at random
    var colorExpr = [
        'var c = ' + CTRL + ';',
        'seedRandom(index + 5000, true);',
        'var n = Math.min(' + START_COLORS.length + ', Math.floor(random(1, ' + (START_COLORS.length + 1) + ')));',
        'c.effect("Color " + n)("Color");'
    ].join('\n');

    // ---------- Confetti pieces ----------
    // All pieces share one white solid; a Fill effect gives each its color.
    var BASE_W = 24, BASE_H = 14;
    var tmp = comp.layers.addSolid([1, 1, 1], "Confetti Piece", BASE_W, BASE_H, 1);
    var src = tmp.source;
    tmp.remove();

    for (var i = 0; i < PIECES; i++) {
        var layer = comp.layers.add(src);
        layer.name = "Piece " + (i + 1);
        layer.threeDLayer = true;
        layer.motionBlur = true;

        var fill = layer.property("ADBE Effect Parade").addProperty("ADBE Fill");
        var fillColor = fill.property("ADBE Fill-0002");
        fillColor.expression = colorExpr;

        var s = 60 + Math.random() * 70; // 60%-130% size variation
        var tr = layer.property("ADBE Transform Group");
        tr.property("ADBE Scale").setValue([s, s * (0.7 + Math.random() * 0.6), 100]);
        tr.property("ADBE Position").expression = positionExpr;
        tr.property("ADBE Rotate X").expression = spinExpr(1000, 200, 720);
        tr.property("ADBE Rotate Y").expression = spinExpr(2000, -240, 240);
        tr.property("ADBE Rotate Z").expression = spinExpr(3000, -120, 120);
    }

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Confetti comp created!\n\n" +
        "Select 'Confetti Control' to change the 6 colors and other settings.\n" +
        "Drag the Confetti comp into your countdown and slide it to the moment you want the burst.");
})();
