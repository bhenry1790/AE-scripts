// NYE_Streamers.jsx
// Builds a "streamers" comp in After Effects: curly ribbon strips that fall from
// above the frame, twisting and unfurling as they drop.
// Run via: File > Scripts > Run Script File...
//
// Creates a 12-second comp called "Streamers". The streamers drop at 0s (slightly
// staggered). Drop it into your countdown and slide it to where you want them.
//
// Adjust it with the controls on the "Streamer Control" layer, including six
// color pickers (Color 1-6) and a Seed slider for a different random pattern.
//
// MIT License - see LICENSE in the repo root

(function () {
    var STREAMERS = 30;  // number of streamers
    var DUR = 12;        // comp length in seconds (long enough for the slowest streamer to clear the frame)

    // Starting colors (RGB 0-1). Change these later with the Color 1-6 pickers.
    var START_COLORS = [
        [1.00, 0.82, 0.25],  // gold
        [0.80, 0.82, 0.86],  // silver
        [1.00, 1.00, 1.00],  // white
        [1.00, 0.40, 0.65],  // pink
        [0.30, 0.60, 1.00],  // blue
        [0.40, 0.95, 0.75]   // mint
    ];

    app.beginUndoGroup("Build Streamers");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Streamers", W, H, 1, DUR, FPS);

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Streamer Control";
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
    addSlider("Fall Speed", 250);    // px per second
    addSlider("Sway", 60);           // side-to-side drift (px)
    addSlider("Length", 600);        // ribbon length when fully unfurled (px)
    addSlider("Curl Size", 30);      // radius of the curls (px)
    addSlider("Curls", 5);           // number of curls along the ribbon
    addSlider("Twist Speed", 4);     // how fast the curls twist
    addSlider("Unfurl Time", 1.5);   // seconds to go from curled-up to full length
    addSlider("Ribbon Width", 8);    // ribbon thickness (px)
    addSlider("Seed", 1);            // change for a different random pattern

    var CTRL = 'thisComp.layer("Streamer Control")';

    // Shared header: this streamer's random values (same for every property).
    var header = [
        'var c = ' + CTRL + ';',
        'var W = thisComp.width, H = thisComp.height;',
        'seedRandom(index + Math.round(c.effect("Seed")("Slider")) * 10000, true);',
        'var x0 = random(0, W), yOff = random(0, 300), delay = random(0, 1.2);',
        'var lMul = random(0.7, 1.3), rMul = random(0.7, 1.3), turnMul = random(0.8, 1.2);',
        'var spinMul = random(0.6, 1.4) * (random() < 0.5 ? -1 : 1);',
        'var spMul = random(0.8, 1.2), f = random(0.6, 1.4), ph = random(0, 6.283);',
        'var colN = Math.min(' + START_COLORS.length + ', Math.floor(random(1, ' + (START_COLORS.length + 1) + ')));',
        'var t = Math.max(0, time - delay);'
    ].join('\n') + '\n';

    // The ribbon shape: a looping curl that twists over time and lengthens as it unfurls
    var pathExpr = header + [
        'var Lmax = c.effect("Length")("Slider") * lMul;',
        'var r = c.effect("Curl Size")("Slider") * rMul;',
        'var turns = c.effect("Curls")("Slider") * turnMul;',
        'var ut = Math.max(0.05, c.effect("Unfurl Time")("Slider"));',
        'var L = Lmax * ease(t, 0, ut, 0.1, 1);',
        'var K = turns * 2 * Math.PI / Math.max(1, Lmax);',
        'var spin = t * c.effect("Twist Speed")("Slider") * spinMul + ph;',
        'var vs = 0.5;',
        'var N = 48, h = L / (N - 1) / 3;',
        'var pts = [], inT = [], outT = [];',
        'for (var i = 0; i < N; i++) {',
        '  var s = L * i / (N - 1);',
        '  var th = K * s + spin;',
        '  pts.push([r * Math.sin(th), s * vs + r * Math.cos(th)]);',
        '  var dx = r * K * Math.cos(th), dy = vs - r * K * Math.sin(th);',
        '  outT.push([dx * h, dy * h]);',
        '  inT.push([-dx * h, -dy * h]);',
        '}',
        'createPath(pts, inT, outT, false);'
    ].join('\n');

    var positionExpr = header + [
        'var vt = c.effect("Fall Speed")("Slider") * spMul;',
        'var y0 = -c.effect("Length")("Slider") * 0.7 - 60 - yOff;',
        'var y = y0 + vt * (t - (1 - Math.exp(-3 * t)) / 3);',
        'var x = x0 + c.effect("Sway")("Slider") * Math.sin(t * f + ph) * Math.min(t, 1);',
        '[x, y];'
    ].join('\n');

    var rotationExpr = header + '15 * Math.sin(t * f * 0.8 + ph);';
    var colorExpr = header + 'c.effect("Color " + colN)("Color");';
    var widthExpr = CTRL + '.effect("Ribbon Width")("Slider");';

    // ---------- Streamers ----------
    for (var i = 0; i < STREAMERS; i++) {
        var layer = comp.layers.addShape();
        layer.name = "Streamer " + (i + 1);

        var contents = layer.property("ADBE Root Vectors Group");
        var grp = contents.addProperty("ADBE Vector Group");
        grp.name = "Ribbon";
        var gc = grp.property("ADBE Vectors Group");

        var pathProp = gc.addProperty("ADBE Vector Shape - Group");
        pathProp.property("ADBE Vector Shape").expression = pathExpr;

        var stroke = gc.addProperty("ADBE Vector Graphic - Stroke");
        stroke.property("ADBE Vector Stroke Line Cap").setValue(2); // round
        stroke.property("ADBE Vector Stroke Color").expression = colorExpr;
        stroke.property("ADBE Vector Stroke Width").expression = widthExpr;

        var tr = layer.property("ADBE Transform Group");
        tr.property("ADBE Position").expression = positionExpr;
        tr.property("ADBE Rotate Z").expression = rotationExpr;
    }

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Streamers comp created!\n\n" +
        "Select 'Streamer Control' to change colors, curls, speed and other settings.\n" +
        "Drag the comp into your countdown and slide it to where you want the drop.");
})();
