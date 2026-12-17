// NYE_BigCountdown.jsx
// Builds a full-frame "wallpaper" style countdown in After Effects.
// Run via: File > Scripts > Run Script File...
//
// One giant number fills the screen and rolls up like an odometer on every tick,
// with a hard poster-style shadow. Behind it, a tilted pattern of the same number
// (outlined, small, repeated) drifts slowly across a gradient background.
// At zero it rolls to the year.
//
// Creates a 70-second comp called "Big Countdown" (60s countdown + 10s on the year).
// It matches the size and frame rate of the open comp, if there is one, and
// the number always fits the width, so it also works for vertical/phone formats.
//
// Adjust it with the controls on the "Big Control" layer.
//
// MIT License - see LICENSE in the repo root

(function () {
    var DUR = 70;   // comp length in seconds

    app.beginUndoGroup("Build Big Countdown");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Big Countdown", W, H, 1, DUR, FPS);
    comp.motionBlur = true;

    // After Effects allows font sizes up to 1296 px; anything bigger is made up with layer scale.
    var NUM_FONT = Math.min(1296, Math.round(H * 1.1)); // giant number: digits fill ~80% of the height
    var NUM_MULT = (H * 1.1) / NUM_FONT;
    var PAT_FONT = Math.min(1296, Math.round(H * 0.11)); // pattern numbers
    var PAT_LEAD = Math.round(PAT_FONT * 1.2);

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Big Control";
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

    addSlider("Start Number", 60);
    addSlider("Year", 2027);
    addColor("Number Color", [1.00, 1.00, 1.00]);   // white
    addColor("Final Color", [1.00, 0.30, 0.25]);    // used for the last seconds
    addColor("Shadow Color", [1.00, 0.72, 0.15]);   // gold
    addColor("Pattern Color", [1.00, 0.82, 0.25]);  // gold
    addColor("Background Top", [0.03, 0.04, 0.14]); // deep navy
    addColor("Background Bottom", [0.18, 0.05, 0.24]); // deep purple
    addSlider("Number Size", 100);     // % (auto-shrinks to fit the width)
    addSlider("Shadow Depth", Math.round(H * 0.025)); // px
    addSlider("Roll Time", 0.35);      // seconds for each number change
    addSlider("Warning Time", 10);     // switch to Final Color this many seconds before zero
    addSlider("Pattern Opacity", 14);  // %
    addSlider("Pattern Flash", 18);    // extra % opacity on each tick
    addSlider("Pattern Angle", -15);   // degrees
    addSlider("Pattern Scale", 100);   // %
    addSlider("Pattern Speed", 40);    // px per second

    var CTRL = 'thisComp.layer("Big Control")';

    // Shared expression header: current count, previous count, roll progress
    var countExpr = [
        'var C = ' + CTRL + ';',
        'var start = Math.round(C.effect("Start Number")("Slider"));',
        'var year = Math.round(C.effect("Year")("Slider"));',
        'var i = Math.floor(time);',
        'var n = Math.max(0, start - i);',
        'var prev = Math.max(0, start - i + 1);',
        'function label(x) { return x == 0 ? String(year) : String(x); }',
        'var R = Math.max(0.01, C.effect("Roll Time")("Slider"));',
        'var t = time - i;',
        'var changed = (i == 0) || (prev != n);',
        'var u = (changed && t < R) ? t / R : 1;',
        'var e = 1 - Math.pow(1 - u, 4);'
    ].join('\n');

    // Center anchor point on the text, whatever its size
    var anchorExpr =
        'var r = sourceRectAtTime(time, false);\n' +
        '[r.left + r.width / 2, r.top + r.height / 2];';

    // Number Size, shrunk if needed so the number fits the comp width
    var fitScaleExpr = [
        'var size = ' + CTRL + '.effect("Number Size")("Slider") * ' + NUM_MULT + ';',
        'var r = sourceRectAtTime(time, false);',
        'var maxW = thisComp.width * 0.92;',
        'var s = size;',
        'if (r.width > 0 && r.width * s / 100 > maxW) s = maxW / r.width * 100;',
        '[s, s];'
    ].join('\n');

    // Number color, switching to Final Color for the last seconds (back to normal for the year)
    var numberColorExpr = [
        'var C = ' + CTRL + ';',
        'var start = Math.round(C.effect("Start Number")("Slider"));',
        'var w = C.effect("Warning Time")("Slider");',
        'var a = C.effect("Number Color")("Color");',
        'var b = C.effect("Final Color")("Color");',
        'time >= start ? a : linear(time, start - w, start - w + 0.3, a, b);'
    ].join('\n');

    function styleText(layer, size, fill, stroke) {
        var prop = layer.property("Source Text");
        var td = prop.value;
        td.resetCharStyle();
        td.fontSize = size;
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        try { td.font = "Arial-BoldMT"; } catch (e) {}
        td.applyFill = fill;
        if (fill) td.fillColor = [1, 1, 1];
        td.applyStroke = !!stroke;
        if (stroke) {
            td.strokeColor = [1, 1, 1];
            td.strokeWidth = stroke;
        }
        prop.setValue(td);
    }

    function addFill(layer, colorExpr) {
        var f = layer.property("ADBE Effect Parade").addProperty("ADBE Fill");
        f.property("ADBE Fill-0002").expression = colorExpr; // Color
    }

    function addHardShadow(layer) {
        var ds = layer.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
        ds.property("ADBE Drop Shadow-0001").expression = CTRL + '.effect("Shadow Color")("Color");';
        ds.property("ADBE Drop Shadow-0002").setValue(255);  // opacity 100%
        ds.property("ADBE Drop Shadow-0003").setValue(135);  // down-right
        ds.property("ADBE Drop Shadow-0004").expression = CTRL + '.effect("Shadow Depth")("Slider");';
        ds.property("ADBE Drop Shadow-0005").setValue(0);    // hard edge
    }

    // ---------- Background ----------
    var bg = comp.layers.addSolid([0, 0, 0], "Background", W, H, 1);
    var ramp = bg.property("ADBE Effect Parade").addProperty("ADBE Ramp");
    ramp.property("ADBE Ramp-0001").setValue([W / 2, 0]);
    ramp.property("ADBE Ramp-0002").expression = CTRL + '.effect("Background Top")("Color");';
    ramp.property("ADBE Ramp-0003").setValue([W / 2, H]);
    ramp.property("ADBE Ramp-0004").expression = CTRL + '.effect("Background Bottom")("Color");';

    // ---------- Pattern (tilted grid of outlined numbers, drifting) ----------
    var pat = comp.layers.addText("60");
    pat.name = "Pattern";
    styleText(pat, PAT_FONT, false, Math.max(1, Math.round(H * 0.0025)));
    try {
        var ptd = pat.property("Source Text").value;
        ptd.autoLeading = false;
        ptd.leading = PAT_LEAD;
        pat.property("Source Text").setValue(ptd);
    } catch (e) {}

    pat.property("Source Text").expression = countExpr + '\n' + [
        'var s = label(n);',
        'var gap = "   ";',
        'var line = "";',
        'for (var c = 0; c < 24; c++) line += s + gap;',
        // shift every other row by about half a cell for a brick layout
        'var half = ""; for (var k = 0; k < Math.round(s.length + 1.5); k++) half += " ";',
        'var rows = [];',
        'for (var r = 0; r < 26; r++) rows.push((r % 2 ? half : "") + line);',
        'rows.join("\\r");'
    ].join('\n');

    // Drift along the rows' own vertical axis; wraps every two rows so it's seamless
    pat.property("Anchor Point").expression = [
        'var lead = ' + PAT_LEAD + ';',
        'try { var st = text.sourceText.style; lead = st.autoLeading ? st.fontSize * 1.2 : st.leading; } catch (err) {}',
        'var r = sourceRectAtTime(time, false);',
        'var speed = ' + CTRL + '.effect("Pattern Speed")("Slider");',
        'var d = (time * speed) % (2 * lead);',
        '[r.left + r.width / 2, r.top + r.height / 2 + d];'
    ].join('\n');
    pat.property("Position").setValue([W / 2, H / 2]);
    pat.property("Rotation").expression = CTRL + '.effect("Pattern Angle")("Slider");';
    pat.property("Scale").expression =
        'var s = ' + CTRL + '.effect("Pattern Scale")("Slider");\n[s, s];';
    pat.property("Opacity").expression = countExpr + '\n' + [
        'var base = C.effect("Pattern Opacity")("Slider");',
        'var flash = (changed && time < start + 1) ? C.effect("Pattern Flash")("Slider") * Math.exp(-t * 5) : 0;',
        'Math.min(100, base + flash);'
    ].join('\n');
    addFill(pat, CTRL + '.effect("Pattern Color")("Color");');

    // ---------- Vignette ----------
    var vig = comp.layers.addSolid([0, 0, 0], "Vignette", W, H, 1);
    var mask = vig.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
    var k = 0.5523;
    var rx = W * 0.62, ry = H * 0.62, cx = W / 2, cy = H / 2;
    var shp = new Shape();
    shp.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
    shp.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
    shp.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]];
    shp.closed = true;
    mask.property("ADBE Mask Shape").setValue(shp);
    mask.inverted = true;
    mask.property("ADBE Mask Feather").setValue([H * 0.45, H * 0.45]);
    vig.property("Opacity").setValue(55);

    // ---------- Outgoing number (rolls up and away) ----------
    var out = comp.layers.addText("61");
    out.name = "Number Out";
    styleText(out, NUM_FONT, true, 0);
    out.property("Source Text").expression = countExpr + '\nlabel(prev);';
    out.property("Anchor Point").expression = anchorExpr;
    out.property("Scale").expression = fitScaleExpr;
    out.property("Position").expression = countExpr + '\n' +
        '[thisComp.width / 2, thisComp.height / 2 - thisComp.height * e];';
    out.property("Opacity").expression = countExpr + '\n' +
        '(i >= 1 && changed && u < 1) ? 100 : 0;';
    addFill(out, numberColorExpr);
    addHardShadow(out);
    out.motionBlur = true;

    // ---------- Current number (rolls up into place) ----------
    var num = comp.layers.addText("60");
    num.name = "Number";
    styleText(num, NUM_FONT, true, 0);
    num.property("Source Text").expression = countExpr + '\nlabel(n);';
    num.property("Anchor Point").expression = anchorExpr;
    num.property("Scale").expression = fitScaleExpr;
    num.property("Position").expression = countExpr + '\n' +
        '[thisComp.width / 2, thisComp.height / 2 + thisComp.height * (1 - e)];';
    addFill(num, numberColorExpr);
    addHardShadow(num);
    num.motionBlur = true;

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Big Countdown comp created!\n\n" +
        "Select 'Big Control' to change colors, sizes, timing and the pattern.\n" +
        "Restyle the font on the 'Number', 'Number Out' and 'Pattern' layers.");
})();
