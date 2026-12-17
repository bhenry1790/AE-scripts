// NYE_ProgressRing.jsx
// Builds a "progress ring" comp in After Effects: a circle around the countdown
// number that drains over 60 seconds, like a clock hand sweeping around.
// Run via: File > Scripts > Run Script File...
//
// Creates a 60-second comp called "Progress Ring". The ring starts full at 0s and
// empties clockwise from 12 o'clock, turning to the Final Color for the last
// 10 seconds. A dim track ring shows the full circle behind it.
// By default it's centered where NYE_Countdown.jsx puts the number.
//
// Adjust it with the controls on the "Ring Control" layer.
//
// MIT License - see LICENSE in the repo root

(function () {
    var DUR = 60;   // comp length in seconds

    app.beginUndoGroup("Build Progress Ring");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Progress Ring", W, H, 1, DUR, FPS);

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Ring Control";
    var fx = ctrl.property("ADBE Effect Parade");

    function addColor(name, rgb) {
        var cc = fx.addProperty("ADBE Color Control");
        cc.name = name;
        cc.property(1).setValue([rgb[0], rgb[1], rgb[2], 1]);
    }
    function addSlider(name, value) {
        var s = fx.addProperty("ADBE Slider Control");
        s.name = name;
        s.property(1).setValue(value);
    }
    function addCheckbox(name, value) {
        var cb = fx.addProperty("ADBE Checkbox Control");
        cb.name = name;
        cb.property(1).setValue(value);
    }

    addColor("Ring Color", [1.00, 0.82, 0.25]);   // gold
    addColor("Final Color", [1.00, 0.25, 0.20]);  // red, for the last seconds
    addColor("Track Color", [1.00, 1.00, 1.00]);  // white

    var center = fx.addProperty("ADBE Point Control");
    center.name = "Center";
    center.property(1).setValue([W / 2, H * 0.42]); // matches the countdown number

    addSlider("Duration", 60);        // seconds for the ring to fully drain
    addSlider("Radius", 300);         // px
    addSlider("Thickness", 14);       // ring width (px)
    addSlider("Track Opacity", 20);   // % opacity of the background track
    addSlider("Warning Time", 10);    // switch to Final Color this many seconds before the end
    addCheckbox("Tick Steps", 0);     // on = drains in one-second steps instead of smoothly
    addCheckbox("Reverse", 0);        // on = drains counter-clockwise

    var CTRL = 'thisComp.layer("Ring Control")';

    // A circle starting at 12 o'clock, clockwise (or counter-clockwise if Reverse is on)
    var circleExpr = [
        'var c = ' + CTRL + ';',
        'var r = c.effect("Radius")("Slider");',
        'var k = 0.5523 * r;',
        'var p, o, it;',
        'if (c.effect("Reverse")("Checkbox") == 1) {',
        '  p  = [[0, -r], [-r, 0], [0, r], [r, 0]];',
        '  o  = [[-k, 0], [0, k], [k, 0], [0, -k]];',
        '  it = [[k, 0], [0, -k], [-k, 0], [0, k]];',
        '} else {',
        '  p  = [[0, -r], [r, 0], [0, r], [-r, 0]];',
        '  o  = [[k, 0], [0, k], [-k, 0], [0, -k]];',
        '  it = [[-k, 0], [0, -k], [k, 0], [0, k]];',
        '}',
        'createPath(p, it, o, true);'
    ].join('\n');

    var centerExpr = CTRL + '.effect("Center")("Point");';
    var widthExpr = CTRL + '.effect("Thickness")("Slider");';

    function makeRing(name, colorExpr) {
        var layer = comp.layers.addShape();
        layer.name = name;
        var contents = layer.property("ADBE Root Vectors Group");
        var grp = contents.addProperty("ADBE Vector Group");
        grp.name = name;
        var gc = grp.property("ADBE Vectors Group");

        var pathProp = gc.addProperty("ADBE Vector Shape - Group");
        pathProp.property("ADBE Vector Shape").expression = circleExpr;

        var stroke = gc.addProperty("ADBE Vector Graphic - Stroke");
        stroke.property("ADBE Vector Stroke Line Cap").setValue(2); // round
        stroke.property("ADBE Vector Stroke Color").expression = colorExpr;
        stroke.property("ADBE Vector Stroke Width").expression = widthExpr;

        layer.property("ADBE Transform Group").property("ADBE Position").expression = centerExpr;
        return { layer: layer, group: gc };
    }

    // ---------- Track (dim full circle) ----------
    var track = makeRing("Track", CTRL + '.effect("Track Color")("Color");');
    track.layer.property("ADBE Transform Group").property("ADBE Opacity").expression =
        CTRL + '.effect("Track Opacity")("Slider");';

    // ---------- Ring (drains over time) ----------
    var ringColorExpr = [
        'var c = ' + CTRL + ';',
        'var d = Math.max(0.01, c.effect("Duration")("Slider"));',
        'var w = c.effect("Warning Time")("Slider");',
        'linear(time, d - w, d - w + 0.5, c.effect("Ring Color")("Color"), c.effect("Final Color")("Color"));'
    ].join('\n');
    var ring = makeRing("Ring", ringColorExpr);

    var trim = ring.group.addProperty("ADBE Vector Filter - Trim");
    trim.property("ADBE Vector Trim Start").expression = [
        'var c = ' + CTRL + ';',
        'var d = Math.max(0.01, c.effect("Duration")("Slider"));',
        'var tt = c.effect("Tick Steps")("Checkbox") == 1 ? Math.floor(time) : time;',
        'linear(tt, 0, d, 0, 100);'
    ].join('\n');

    try { ring.layer.property("ADBE Effect Parade").addProperty("ADBE Glo2"); } catch (e) {}

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Progress Ring comp created!\n\n" +
        "Select 'Ring Control' to change colors, size, position and timing.\n" +
        "Drag the comp into your countdown at 0s so it lines up with the numbers.");
})();
