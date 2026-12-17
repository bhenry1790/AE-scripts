// NYE_TileCountdown.jsx
// Builds a full-frame tiled countdown in After Effects: no single "hero" number,
// just the current number repeated as a big grid that bleeds off every edge.
// Run via: File > Scripts > Run Script File...
//
// Look: rows of large numbers. Each number in the grid is randomly either
// solid or outlined, with a new random mix on every tick.
// Motion: on every tick the new grid pushes the old one off screen, and the
// direction changes each time: in from the right, then the top, the left,
// the bottom, and around again. At zero it slides in the year.
//
// Creates a 70-second comp called "Tile Countdown" (60s countdown + 10s on the year).
// It matches the size and frame rate of the open comp, if there is one.
//
// Adjust it with the controls on the "Tile Control" layer.
//
// MIT License - see LICENSE in the repo root

(function () {
    var DUR = 70;              // comp length in seconds
    var FONT = "Arial-BoldMT"; // PostScript name; a heavy face (e.g. "Arial-Black") looks best
    var ROWS = 9;              // rows in the grid (enough to cover the frame with room to spare)
    var COLS = 8;              // numbers per row

    app.beginUndoGroup("Build Tile Countdown");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Tile Countdown", W, H, 1, DUR, FPS);
    comp.motionBlur = true;

    // After Effects allows font sizes up to 1296 px; anything bigger is made up with layer scale.
    var WANT = H * 0.75;                       // digits about 54% of the frame height
    var TILE_FONT = Math.min(1296, Math.round(WANT));
    var MULT = WANT / TILE_FONT;
    var LEAD = Math.round(TILE_FONT * 0.8);    // tight rows, poster style
    var LINE = Math.max(2, Math.round(H * 0.004));

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Tile Control";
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

    addSlider("Start Number", 60);
    addSlider("Year", 2027);
    addColor("Background Color", [0.05, 0.05, 0.07]); // near-black
    addColor("Tile Color", [1.00, 0.80, 0.22]);       // gold
    addColor("Final Color", [1.00, 0.30, 0.25]);      // tile color for the last seconds
    addSlider("Warning Time", 10);   // switch to Final Color this many seconds before zero

    addSlider("Tile Size", 100);     // %
    addSlider("Line Width", LINE);   // px
    addSlider("Outline Share", 50);  // % of the numbers drawn as outlines (0 = all solid, 100 = all outlines)
    addSlider("Seed", 1);            // change for a different random mix
    addCheckbox("New Mix Each Tick", 1); // off = the same solid/outline pattern every second
    addCheckbox("Brick Offset", 1);  // on = every other row shifts half a step

    addSlider("Slide Time", 0.5);    // seconds for each push
    addSlider("Push Distance", 115); // % of the frame the grids travel (over 100 adds a gap)

    var CTRL = 'thisComp.layer("Tile Control")';

    // Shared expression header: count, direction for this tick, eased slide progress
    var countExpr = [
        'var C = ' + CTRL + ';',
        'var start = Math.round(C.effect("Start Number")("Slider"));',
        'var year = Math.round(C.effect("Year")("Slider"));',
        'var i = Math.floor(time);',
        'var n = Math.max(0, start - i);',
        'var prev = Math.max(0, start - i + 1);',
        'function label(x) { return x == 0 ? String(year) : String(x); }',
        'var sliding = (i <= start);',
        'var since = time - i;',
        // the direction the grid moves: in from right, top, left, bottom
        'var mv = [[-1, 0], [0, 1], [1, 0], [0, -1]][((i % 4) + 4) % 4];',
        'var D = (mv[0] != 0 ? thisComp.width : thisComp.height) * C.effect("Push Distance")("Slider") / 100;',
        'var R = Math.max(0.01, C.effect("Slide Time")("Slider"));',
        'var p = sliding ? Math.min(1, Math.max(0, since / R)) : 1;',
        'var e = 1 - Math.pow(1 - p, 4);'
    ].join('\n');

    // ---------- Background ----------
    var bg = comp.layers.addSolid([0.05, 0.05, 0.07], "Background", W, H, 1);
    var bgFill = bg.property("ADBE Effect Parade").addProperty("ADBE Fill");
    bgFill.property("ADBE Fill-0002").expression = CTRL + '.effect("Background Color")("Color");';

    // One grid. isOut: true for the outgoing grid that gets pushed away.
    function makeGrid(isOut) {
        var layer = comp.layers.addText("60");
        layer.name = isOut ? "Tiles Out" : "Tiles";

        // Every number has both a fill and an outline; an animator hides the fill on some.
        var prop = layer.property("Source Text");
        var td = prop.value;
        td.resetCharStyle();
        td.fontSize = TILE_FONT;
        try { td.font = FONT; } catch (e) {}
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        td.applyFill = true;
        td.fillColor = [1, 1, 1];
        td.applyStroke = true;
        td.strokeColor = [1, 1, 1];
        td.strokeWidth = Math.max(1, Math.round(LINE / MULT));
        try { td.strokeOverFill = true; } catch (e) {}
        try { td.autoLeading = false; td.leading = LEAD; } catch (e) {}
        prop.setValue(td);

        prop.expression = countExpr + '\n' + [
            'var s = label(' + (isOut ? 'prev' : 'n') + ');',
            'var brick = C.effect("Brick Offset")("Checkbox") == 1;',
            'var row = ""; for (var c = 0; c < ' + COLS + '; c++) row += s + " ";',
            'var half = ""; for (var h = 0; h < Math.round(s.length + 0.5); h++) half += " ";',
            'var lines = [];',
            'for (var r = 0; r < ' + ROWS + '; r++) lines.push(((brick && r % 2) ? half : "") + row);',
            'var str = lines.join("\\r");',
            'var out = str;',
            'try { out = text.sourceText.style.setStrokeWidth(C.effect("Line Width")("Slider") / ' + MULT + ').setText(str); } catch (err) {}',
            'out;'
        ].join('\n');

        // Random outlines: a Fill Opacity 0% animator, applied word by word (each number is a word)
        var animators = layer.property("ADBE Text Properties").property("ADBE Text Animators");
        var anim = animators.addProperty("ADBE Text Animator");
        anim.name = "Random Outlines";
        anim.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Opacity").setValue(0);
        var sel = anim.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        // Based On: Words (1 = Characters, 2 = Characters Excluding Spaces, 3 = Words, 4 = Lines)
        try { sel.property("ADBE Text Range Type2").setValue(3); }
        catch (e) { sel.property("Based On").setValue(3); }
        sel.property("ADBE Text Expressible Amount").expression = [
            'var C = ' + CTRL + ';',
            // the outgoing grid keeps the mix it had in the previous second
            'var tick = Math.floor(time)' + (isOut ? ' - 1' : '') + ';',
            'var start = Math.round(C.effect("Start Number")("Slider"));',
            'tick = Math.max(0, Math.min(tick, start));',
            'if (C.effect("New Mix Each Tick")("Checkbox") != 1) tick = 0;',
            'seedRandom(Math.round(C.effect("Seed")("Slider")) * 7919 + tick * 101 + textIndex, true);',
            'var v = random(100) < C.effect("Outline Share")("Slider") ? 100 : 0;',
            '[v, v, v];'
        ].join('\n');

        // Fixed anchor in the middle of the grid
        layer.property("Anchor Point").expression = [
            'var lead = ' + LEAD + ';',
            'try { var st = text.sourceText.style; if (!st.autoLeading) lead = st.leading; } catch (err) {}',
            '[0, (' + (ROWS - 1) + ' * lead) / 2 - ' + (0.36 * TILE_FONT) + '];'
        ].join('\n');

        layer.property("Scale").expression =
            'var s = ' + CTRL + '.effect("Tile Size")("Slider") * ' + MULT + ';\n[s, s];';

        // In: travels from -D to the center. Out: from the center to +D.
        layer.property("Position").expression = countExpr + '\n' + [
            'var base = [thisComp.width / 2, thisComp.height / 2];',
            isOut ?
            'base + [mv[0] * D * e, mv[1] * D * e];' :
            'base - [mv[0] * D * (1 - e), mv[1] * D * (1 - e)];'
        ].join('\n');

        if (isOut) {
            layer.property("Opacity").expression = countExpr + '\n' +
                '(i >= 1 && sliding && p < 1) ? 100 : 0;';
        }

        var f = layer.property("ADBE Effect Parade").addProperty("ADBE Fill");
        f.property("ADBE Fill-0002").expression = [
            'var C = ' + CTRL + ';',
            'var start = Math.round(C.effect("Start Number")("Slider"));',
            'var w = C.effect("Warning Time")("Slider");',
            'var a = C.effect("Tile Color")("Color");',
            'var b = C.effect("Final Color")("Color");',
            'time >= start ? a : linear(time, start - w, start - w + 0.3, a, b);'
        ].join('\n');

        layer.motionBlur = true;
        return layer;
    }

    makeGrid(true);   // outgoing grid (below)
    makeGrid(false);  // incoming grid (on top)

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Tile Countdown comp created!\n\n" +
        "Select 'Tile Control' to change colors, tile size, the outline mix and the slide.\n" +
        "For a heavier look, change FONT at the top of the script (e.g. \"Arial-Black\").");
})();
