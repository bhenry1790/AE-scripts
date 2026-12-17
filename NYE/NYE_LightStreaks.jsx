// NYE_LightStreaks.jsx
// Builds a "light streaks" comp in After Effects: glowing lines whip across the
// screen on every tick of the countdown.
// Run via: File > Scripts > Run Script File...
//
// Creates a 60-second comp called "Light Streaks". Every Interval (default 1s,
// starting at 0s) a few glowing streaks shoot across the frame at random heights
// and angles. Drop it into your countdown, lined up with the number changes.
//
// Adjust it with the controls on the "Streak Control" layer.
//
// MIT License - see LICENSE in the repo root

(function () {
    var STREAKS = 6;    // maximum streaks per tick ("Streaks Per Tick" can use up to this many)
    var DUR = 60;       // comp length in seconds

    // Starting colors (RGB 0-1). Change these later with the Color 1-4 pickers.
    var START_COLORS = [
        [1.00, 0.82, 0.25],  // gold
        [1.00, 1.00, 1.00],  // white
        [1.00, 0.40, 0.65],  // pink
        [0.30, 0.60, 1.00]   // blue
    ];

    app.beginUndoGroup("Build Light Streaks");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Light Streaks", W, H, 1, DUR, FPS);

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Streak Control";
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
    addSlider("Interval", 1);            // seconds between ticks
    addSlider("Streaks Per Tick", 3);    // how many streaks fire each tick (max STREAKS)
    addSlider("Streak Time", 0.4);       // seconds a streak takes to cross the screen
    addSlider("Thickness", 6);           // line width (px)
    addSlider("Angle Range", 25);        // max tilt from horizontal (degrees)
    addSlider("Seed", 1);                // change for a different random pattern

    var CTRL = 'thisComp.layer("Streak Control")';

    // Shared header: works out this streak's random values for the current tick.
    // Every property uses the same header so the values match.
    function header(idx) {
        return [
            'var c = ' + CTRL + ';',
            'var idx = ' + idx + ';',
            'var iv = Math.max(0.05, c.effect("Interval")("Slider"));',
            'var tick = Math.floor(time / iv);',
            'var lt = time - tick * iv;',
            'seedRandom(tick * 1000 + idx * 7 + Math.round(c.effect("Seed")("Slider")) * 100000, true);',
            'var delay = random(0, 0.12);',
            'var yPos = random(0.1, 0.9);',
            'var ang = random(-1, 1) * c.effect("Angle Range")("Slider");',
            'var flip = random() < 0.5;',
            'var colN = Math.min(' + START_COLORS.length + ', Math.floor(random(1, ' + (START_COLORS.length + 1) + ')));',
            'var wMul = random(0.6, 1.4);',
            'var dur = Math.max(0.05, c.effect("Streak Time")("Slider")) * random(0.8, 1.2);',
            'var p = clamp((lt - delay) / dur, 0, 1);',
            'var on = idx < Math.round(c.effect("Streaks Per Tick")("Slider"));'
        ].join('\n') + '\n';
    }

    // ---------- Streaks ----------
    var L = Math.sqrt(W * W + H * H) * 1.1; // long enough to cross the frame at any angle

    for (var i = 0; i < STREAKS; i++) {
        var layer = comp.layers.addShape();
        layer.name = "Streak " + (i + 1);

        var contents = layer.property("ADBE Root Vectors Group");
        var grp = contents.addProperty("ADBE Vector Group");
        grp.name = "Streak";
        var gc = grp.property("ADBE Vectors Group");

        var pathProp = gc.addProperty("ADBE Vector Shape - Group");
        var sh = new Shape();
        sh.vertices = [[-L / 2, 0], [L / 2, 0]];
        sh.inTangents = [[0, 0], [0, 0]];
        sh.outTangents = [[0, 0], [0, 0]];
        sh.closed = false;
        pathProp.property("ADBE Vector Shape").setValue(sh);

        var stroke = gc.addProperty("ADBE Vector Graphic - Stroke");
        stroke.property("ADBE Vector Stroke Line Cap").setValue(2); // round
        stroke.property("ADBE Vector Stroke Color").expression =
            header(i) + 'c.effect("Color " + colN)("Color");';
        stroke.property("ADBE Vector Stroke Width").expression =
            header(i) + 'c.effect("Thickness")("Slider") * wMul;';

        var trim = gc.addProperty("ADBE Vector Filter - Trim");
        trim.property("ADBE Vector Trim Start").expression = header(i) + 'ease(p, 0.35, 1, 0, 100);';
        trim.property("ADBE Vector Trim End").expression = header(i) + 'ease(p, 0, 0.65, 0, 100);';

        var tr = layer.property("ADBE Transform Group");
        tr.property("ADBE Position").expression =
            header(i) + '[thisComp.width / 2, thisComp.height * yPos];';
        tr.property("ADBE Rotate Z").expression = header(i) + 'ang + (flip ? 180 : 0);';
        tr.property("ADBE Opacity").expression = header(i) + 'on ? 100 : 0;';

        try { layer.property("ADBE Effect Parade").addProperty("ADBE Glo2"); } catch (e) {}
    }

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Light Streaks comp created!\n\n" +
        "Select 'Streak Control' to change colors, timing and other settings.\n" +
        "Tip: set the comp's layer to Add or Screen mode in your countdown for a brighter look.");
})();
