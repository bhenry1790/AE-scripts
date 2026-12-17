// NYE_GlitterRain.jsx
// Builds a "gold glitter rain" comp in After Effects: tiny twinkling specks that
// fall slowly. Built to be light to render (2D shape layers, no motion blur).
// Run via: File > Scripts > Run Script File...
//
// Creates a 60-second comp called "Glitter Rain". The glitter fills the frame from
// the first frame and falls continuously, so it works as a background for the
// whole countdown.
//
// Adjust it with the controls on the "Glitter Control" layer.
//
// MIT License - see LICENSE in the repo root

(function () {
    var PIECES = 150;       // number of glitter specks
    var SPARKLE_SHARE = 0.3; // share of specks that are 4-point sparkles instead of dots
    var DUR = 60;           // comp length in seconds

    // Starting colors (RGB 0-1). Change these later with the Color 1-3 pickers.
    var START_COLORS = [
        [1.00, 0.92, 0.60],  // light gold
        [1.00, 0.78, 0.25],  // gold
        [0.85, 0.58, 0.15]   // deep gold
    ];

    app.beginUndoGroup("Build Glitter Rain");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Glitter Rain", W, H, 1, DUR, FPS);

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Glitter Control";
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
    addSlider("Fall Speed", 60);     // px per second
    addSlider("Drift", 20);          // side-to-side sway (px)
    addSlider("Size", 100);          // % size of all specks
    addSlider("Twinkle Speed", 1);   // twinkle rate multiplier
    addSlider("Min Opacity", 30);    // how dim specks get between twinkles
    addSlider("Seed", 1);            // change for a different random pattern

    var CTRL = 'thisComp.layer("Glitter Control")';

    // Shared header: this speck's random values (same for every property).
    var header = [
        'var c = ' + CTRL + ';',
        'var W = thisComp.width, H = thisComp.height;',
        'seedRandom(index + Math.round(c.effect("Seed")("Slider")) * 10000, true);',
        'var x0 = random(0, W), y0 = random(0, H + 40);',
        'var spMul = random(0.6, 1.4), swMul = random(0.4, 1);',
        'var f = random(0.3, 1.2), ph = random(0, 6.283);',
        'var tw = random(1, 4), tph = random(0, 6.283);',
        'var colN = Math.min(' + START_COLORS.length + ', Math.floor(random(1, ' + (START_COLORS.length + 1) + ')));'
    ].join('\n') + '\n';

    var positionExpr = header + [
        'var span = H + 40;',
        'var y = ((y0 + c.effect("Fall Speed")("Slider") * spMul * time) % span + span) % span - 20;',
        'var x = x0 + c.effect("Drift")("Slider") * swMul * Math.sin(time * f + ph);',
        '[x, y];'
    ].join('\n');

    var opacityExpr = header + [
        'var mn = c.effect("Min Opacity")("Slider");',
        'var s = Math.pow(Math.abs(Math.sin(time * tw * c.effect("Twinkle Speed")("Slider") + tph)), 6);',
        'mn + (100 - mn) * s;'
    ].join('\n');

    var colorExpr = header + 'c.effect("Color " + colN)("Color");';
    var scaleExpr = 'value * ' + CTRL + '.effect("Size")("Slider") / 100;';

    // ---------- Glitter specks ----------
    for (var i = 0; i < PIECES; i++) {
        var layer = comp.layers.addShape();
        layer.name = "Glitter " + (i + 1);

        var contents = layer.property("ADBE Root Vectors Group");
        var grp = contents.addProperty("ADBE Vector Group");
        var gc = grp.property("ADBE Vectors Group");

        if (Math.random() < SPARKLE_SHARE) {
            var star = gc.addProperty("ADBE Vector Shape - Star");
            star.property("ADBE Vector Star Type").setValue(1); // star
            star.property("ADBE Vector Star Points").setValue(4);
            star.property("ADBE Vector Star Outer Radius").setValue(8);
            star.property("ADBE Vector Star Inner Radius").setValue(2);
        } else {
            var ell = gc.addProperty("ADBE Vector Shape - Ellipse");
            ell.property("ADBE Vector Ellipse Size").setValue([5, 5]);
        }

        var fill = gc.addProperty("ADBE Vector Graphic - Fill");
        fill.property("ADBE Vector Fill Color").expression = colorExpr;

        var s = 50 + Math.random() * 100; // 50%-150% size variation
        var tr = layer.property("ADBE Transform Group");
        tr.property("ADBE Scale").setValue([s, s]);
        tr.property("ADBE Scale").expression = scaleExpr;
        tr.property("ADBE Rotate Z").setValue(Math.random() * 90);
        tr.property("ADBE Position").expression = positionExpr;
        tr.property("ADBE Opacity").expression = opacityExpr;
    }

    // ---------- Glow (one adjustment layer for all specks) ----------
    var adj = comp.layers.addSolid([1, 1, 1], "Glitter Glow", W, H, 1);
    adj.adjustmentLayer = true;
    try { adj.property("ADBE Effect Parade").addProperty("ADBE Glo2"); } catch (e) {}
    adj.moveToBeginning();

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Glitter Rain comp created!\n\n" +
        "Select 'Glitter Control' to change colors, speed, size and twinkle.\n" +
        "Turn off the 'Glitter Glow' layer for an even lighter preview.");
})();
