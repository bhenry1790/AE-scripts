// NYE_OutlineCountdown.jsx
// Builds a modern, poster-style countdown in After Effects.
// Run via: File > Scripts > Run Script File...
//
// Look: a flat, bold background color. Behind everything, the current number
// is set enormous, bigger than the frame and cropped off the edges, as a stack
// of repeated outlines. In front, the number is set large with a stack of
// outlined "plates" behind it. On every tick both outline stacks fan out from
// the new number. Small editorial labels sit in the corners.
// At zero it shows the year.
//
// Creates a 70-second comp called "Outline Countdown" (60s countdown + 10s on the year).
// It matches the size and frame rate of the open comp, if there is one.
//
// Adjust it with the controls on the "Outline Control" layer.
// The colors update live in After Effects 2020 (17.0) or later.
//
// MIT License - see LICENSE in the repo root

(function () {
    var DUR = 70;              // comp length in seconds
    var FONT = "Arial-BoldMT"; // PostScript name; a heavy face (e.g. "Arial-Black") looks best
    var BG_ECHOES = 8;         // outlines in the big background stack
    var FG_ECHOES = 6;         // plates behind the front number

    app.beginUndoGroup("Build Outline Countdown");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Outline Countdown", W, H, 1, DUR, FPS);
    comp.motionBlur = true;

    // After Effects allows font sizes up to 1296 px; anything bigger is made up with layer scale.
    var MAX_FONT = 1296;
    function fontFor(px) { return Math.min(MAX_FONT, Math.round(px)); }
    var FG_FONT = fontFor(H * 0.9);      // digits about 65% of the frame height
    var BG_FONT = fontFor(H * 1.7);      // digits taller than the frame
    var FG_MULT = (H * 0.9) / FG_FONT;   // extra scale to reach the intended size
    var BG_MULT = (H * 1.7) / BG_FONT;
    var LABEL_FONT = Math.max(12, Math.round(H * 0.022));
    var MARGIN = Math.round(H * 0.05);

    // Default palette (all editable on the control layer)
    var COL = {
        bg:     [0.98, 0.29, 0.16],  // red-orange
        ink:    [0.07, 0.07, 0.07],  // near-black lines and labels
        number: [1.00, 0.95, 0.86],  // cream
        plate:  [0.98, 0.29, 0.16],  // plates match the background by default
        warn:   [1.00, 0.85, 0.20],  // number color for the last seconds
        bgLine: [0.07, 0.07, 0.07]
    };

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Outline Control";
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
    function addPoint(name, value) {
        var p = fx.addProperty("ADBE Point Control");
        p.name = name;
        p.property(1).setValue(value);
    }

    addSlider("Start Number", 60);
    addSlider("Year", 2027);
    addColor("Background Color", COL.bg);
    addColor("Ink Color", COL.ink);
    addColor("Number Color", COL.number);
    addColor("Final Color", COL.warn);
    addColor("Plate Color", COL.plate);
    addColor("Background Line Color", COL.bgLine);
    addSlider("Warning Time", 10);     // switch to Final Color this many seconds before zero

    addPoint("Number Position", [W * 0.36, H * 0.52]);
    addSlider("Number Size", 100);     // % (auto-shrinks to fit 70% of the width)
    addSlider("Line Width", Math.max(2, Math.round(H * 0.004)));
    addSlider("Plate Step", Math.round(H * 0.012));   // px between plates
    addSlider("Plate Angle", 135);     // degrees: 0 = right, 90 = down
    addSlider("Pop", 8);               // % the number pops on each tick

    addPoint("Background Position", [W * 0.70, H * 0.50]);
    addSlider("Background Size", 100); // % (no fitting: it's meant to bleed off the edges)
    addSlider("Background Step", Math.round(H * 0.03)); // px between outlines
    addSlider("Background Angle", -60); // degrees
    addSlider("Background Opacity", 55);
    addSlider("Background Fade", 70);  // % the farthest outlines fade out
    addSlider("Background Zoom", 5);   // % slow push-in between ticks

    addSlider("Unfold Time", 0.45);    // seconds for a stack to fan out
    addSlider("Stagger", 0.03);        // seconds between each outline starting

    var CTRL = 'thisComp.layer("Outline Control")';

    // Shared expression header: current count and time since the number last changed
    var countExpr = [
        'var C = ' + CTRL + ';',
        'var start = Math.round(C.effect("Start Number")("Slider"));',
        'var year = Math.round(C.effect("Year")("Slider"));',
        'var i = Math.floor(time);',
        'var n = Math.max(0, start - i);',
        'function label(x) { return x == 0 ? String(year) : String(x); }',
        'function rgb(name) { var c = C.effect(name)("Color"); return [c[0], c[1], c[2]]; }',
        'var since = (i <= start) ? time - i : time - start;'
    ].join('\n');

    // How far echo k has fanned out (0..1), eased
    function unfoldExpr(k) {
        return [
            'var R = Math.max(0.01, C.effect("Unfold Time")("Slider"));',
            'var stg = C.effect("Stagger")("Slider");',
            'var p = Math.min(1, Math.max(0, (since - ' + k + ' * stg) / R));',
            'var e = 1 - Math.pow(1 - p, 3);'
        ].join('\n');
    }

    var anchorExpr =
        'var r = sourceRectAtTime(time, false);\n' +
        '[r.left + r.width / 2, r.top + r.height / 2];';

    // Sets the text and its colors. Falls back to plain text on versions without text style expressions.
    // lineScale: the layer's extra scale, so outlines keep the same width on screen
    function sourceExpr(fillExpr, strokeExpr, lineScale) {
        var chain = fillExpr ?
            '.setApplyFill(true).setFillColor(' + fillExpr + ')' :
            '.setApplyFill(false)';
        chain += '.setApplyStroke(true).setStrokeColor(' + strokeExpr + ')' +
                 '.setStrokeWidth(C.effect("Line Width")("Slider") / ' + (lineScale || 1) + ')';
        return countExpr + '\n' + [
            'var str = label(n);',
            'var out = str;',
            'try { out = text.sourceText.style' + chain + '.setText(str); } catch (err) {}',
            'out;'
        ].join('\n');
    }

    var numberFill = [
        '(function () {',
        '  var w = C.effect("Warning Time")("Slider");',
        '  return time >= start ? rgb("Number Color") :',
        '    linear(time, start - w, start - w + 0.3, rgb("Number Color"), rgb("Final Color"));',
        '})()'
    ].join('\n');

    function makeText(name, content, size, fill, stroke, just) {
        var layer = comp.layers.addText(content);
        layer.name = name;
        var prop = layer.property("Source Text");
        var td = prop.value;
        td.resetCharStyle();
        td.fontSize = size;
        try { td.font = FONT; } catch (e) {}
        td.justification = just || ParagraphJustification.CENTER_JUSTIFY;
        td.applyFill = !!fill;
        if (fill) td.fillColor = fill;
        td.applyStroke = !!stroke;
        if (stroke) {
            td.strokeColor = stroke;
            td.strokeWidth = Math.max(2, Math.round(H * 0.004));
            try { td.strokeOverFill = true; } catch (e) {}
        }
        prop.setValue(td);
        return layer;
    }

    // ---------- Background ----------
    var bg = comp.layers.addSolid(COL.bg, "Background", W, H, 1);
    var bgFill = bg.property("ADBE Effect Parade").addProperty("ADBE Fill");
    bgFill.property("ADBE Fill-0002").expression = CTRL + '.effect("Background Color")("Color");';

    // ---------- Giant background outlines (cropped by the frame) ----------
    // Added farthest first, so outline 0 (the "real" one) ends up on top.
    for (var b = BG_ECHOES - 1; b >= 0; b--) {
        var bl = makeText("BG Outline " + (b + 1), "60", BG_FONT, null, COL.bgLine);
        bl.property("Source Text").expression = sourceExpr(null, 'rgb("Background Line Color")', BG_MULT);
        bl.property("Anchor Point").expression = anchorExpr;
        bl.property("Scale").expression = countExpr + '\n' + [
            'var s = C.effect("Background Size")("Slider") * ' + BG_MULT + ';',
            'var z = C.effect("Background Zoom")("Slider");',
            's *= 1 + z / 100 * (1 - Math.exp(-since * 2.5));',
            '[s, s];'
        ].join('\n');
        bl.property("Position").expression = countExpr + '\n' + unfoldExpr(b) + '\n' + [
            'var a = degreesToRadians(C.effect("Background Angle")("Slider"));',
            'var d = C.effect("Background Step")("Slider") * ' + b + ' * e;',
            'C.effect("Background Position")("Point") + [Math.cos(a) * d, Math.sin(a) * d];'
        ].join('\n');
        bl.property("Opacity").expression = countExpr + '\n' + [
            'var o = C.effect("Background Opacity")("Slider");',
            'var f = C.effect("Background Fade")("Slider") / 100;',
            'o * (1 - f * ' + b + ' / ' + Math.max(1, BG_ECHOES - 1) + ');'
        ].join('\n');
    }

    // ---------- Front plates (stacked outlines behind the number) ----------
    for (var p = FG_ECHOES; p >= 1; p--) {
        var pl = makeText("Plate " + p, "60", FG_FONT, COL.plate, COL.ink);
        pl.property("Source Text").expression = sourceExpr('rgb("Plate Color")', 'rgb("Ink Color")', FG_MULT);
        pl.property("Anchor Point").expression = anchorExpr;
        pl.property("Scale").expression = 'thisComp.layer("Number").transform.scale;';
        pl.property("Position").expression = countExpr + '\n' + unfoldExpr(p) + '\n' + [
            'var a = degreesToRadians(C.effect("Plate Angle")("Slider"));',
            'var d = C.effect("Plate Step")("Slider") * ' + p + ' * e;',
            'thisComp.layer("Number").transform.position + [Math.cos(a) * d, Math.sin(a) * d];'
        ].join('\n');
    }

    // ---------- Front number ----------
    var num = makeText("Number", "60", FG_FONT, COL.number, COL.ink);
    num.property("Source Text").expression = sourceExpr(numberFill, 'rgb("Ink Color")', FG_MULT);
    num.property("Anchor Point").expression = anchorExpr;
    num.property("Position").expression = CTRL + '.effect("Number Position")("Point");';
    num.property("Scale").expression = countExpr + '\n' + [
        'var size = C.effect("Number Size")("Slider") * ' + FG_MULT + ';',
        'var r = sourceRectAtTime(time, false);',
        'var maxW = thisComp.width * 0.7;',
        'var s = size;',
        'if (r.width > 0 && r.width * s / 100 > maxW) s = maxW / r.width * 100;',
        's *= 1 + C.effect("Pop")("Slider") / 100 * Math.exp(-since * 9);',
        '[s, s];'
    ].join('\n');
    num.motionBlur = true;

    // ---------- Corner labels ----------
    function label(name, content, corner, srcExpr) {
        var right = (corner.charAt(1) == "R");
        var bottom = (corner.charAt(0) == "B");
        var l = makeText(name, content, LABEL_FONT, COL.ink, null,
            right ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY);
        try {
            var td = l.property("Source Text").value;
            td.tracking = 200;
            l.property("Source Text").setValue(td);
        } catch (e) {}
        if (srcExpr) l.property("Source Text").expression = srcExpr;
        l.property("Anchor Point").expression =
            'var r = sourceRectAtTime(time, false);\n' +
            '[' + (right ? 'r.left + r.width' : 'r.left') + ', ' +
            (bottom ? 'r.top + r.height' : 'r.top') + '];';
        l.property("Position").setValue([right ? W - MARGIN : MARGIN, bottom ? H - MARGIN : MARGIN]);
        var f = l.property("ADBE Effect Parade").addProperty("ADBE Fill");
        f.property("ADBE Fill-0002").expression = CTRL + '.effect("Ink Color")("Color");';
        return l;
    }

    function pad2(expr) { return '("0" + ' + expr + ').slice(-2)'; }

    label("Label Top Left", "NEW YEAR'S EVE", "TL", null);
    label("Label Top Right", "60 / 60", "TR",
        countExpr + '\nn == 0 ? "MIDNIGHT" : ' + pad2('n') + ' + " / " + ' + pad2('start') + ';');
    label("Label Bottom Left", "2026 \u2014 2027", "BL",
        countExpr + '\n(year - 1) + " \\u2014 " + year;');
    label("Label Bottom Right", "T-00:60", "BR",
        countExpr + '\n"T-" + ' + pad2('Math.floor(n / 60)') + ' + ":" + ' + pad2('n % 60') + ';');

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Outline Countdown comp created!\n\n" +
        "Select 'Outline Control' to change colors, positions, sizes and the outline stacks.\n" +
        "For a heavier look, change FONT at the top of the script (e.g. \"Arial-Black\").");
})();
