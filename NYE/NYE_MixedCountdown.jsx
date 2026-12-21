// NYE_MixedCountdown.jsx
// Builds a full-frame countdown in After Effects made of rows that alternate
// between the current number in digits ("59 \u2022 59 \u2022 59") and spelled out
// ("FIFTY NINE \u2022 FIFTY NINE"). The rows move in alternating directions: the
// top row moves right, the next left, and so on.
// A mix of NYE_RowCountdown.jsx and NYE_WordCountdown.jsx.
// Run via: File > Scripts > Run Script File...
//
// Look: the numbers and words repeat along each row, separated by bullets, and
// every other row is offset by half a step like bricks. Each one is randomly
// solid or outlined, with a new random mix on every tick.
// Motion: on every tick each row's new numbers or words push the old ones out
// along that row's direction, one row slightly after another, and land in the
// brick pattern. Once landed, the rows drift the same way, each at its own speed. By default the rows
// take turns in a new random order on each tick.
// At zero the digit rows show the year and the word rows show "HAPPY NEW YEAR".
//
// Creates a 70-second comp called "Mixed Countdown" (60s countdown + 10s on the year).
// It matches the size and frame rate of the open comp, if there is one.
//
// Adjust it with the controls on the "Mixed Control" layer.
//
// MIT License - see LICENSE in the repo root

(function () {
    var DUR = 70;              // comp length in seconds
    var FONT = "Arial-BoldMT"; // PostScript name; a heavy face (e.g. "Arial-Black") looks best
    var ROWS = 5;              // rows that fill the frame height (words are wide, so more and smaller rows)
    var FINAL_WORDS = "HAPPY NEW YEAR"; // shown on the word rows at zero (the digit rows show the year)

    app.beginUndoGroup("Build Mixed Countdown");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var comp = app.project.items.addComp("Mixed Countdown", W, H, 1, DUR, FPS);
    comp.motionBlur = true;

    // Row height is the frame divided by ROWS; digits fill about 90% of it.
    // After Effects allows font sizes up to 1296 px; anything bigger is made up with layer scale.
    var PITCH = H / ROWS;
    var WANT = PITCH / 0.8;
    var ROW_FONT = Math.min(1296, Math.round(WANT));
    var MULT = WANT / ROW_FONT;
    var LINE = Math.max(2, Math.round(H * 0.004));

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Mixed Control";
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

    addCheckbox("Swap Rows", 0);     // off = top row is digits; on = top row is words
    addCheckbox("Flip Directions", 0);  // off = top row moves right; on = top row moves left
    addSlider("Slide Time", 0.5);    // seconds for each push
    addSlider("Row Stagger", 0.05);  // seconds between each row starting its push (0 = all rows together)
    addCheckbox("Random Order", 1);  // on = the rows push in a new random order each tick
    addSlider("Push Gap", 0);        // extra px between the old and new numbers as they push through
    addSlider("Drift Speed", 60);    // px per second the rows move once they've landed
    addSlider("Speed Jitter", 0);    // % each push can be faster or slower (random each tick)
    addSlider("Drift Jitter", 40);   // % spread of the rows' drift speeds (40 = from 60% to 140% of Drift Speed)
    addSlider("Timing Seed", 1);     // change for a different random timing

    var CTRL = 'thisComp.layer("Mixed Control")';

    // Shared expression header for row r: count, direction, eased push progress, drift
    function rowExpr(r) {
        return [
            'var C = ' + CTRL + ';',
            'var start = Math.round(C.effect("Start Number")("Slider"));',
            'var year = Math.round(C.effect("Year")("Slider"));',
            'var i = Math.floor(time);',
            'var n = Math.max(0, start - i);',
            'var prev = Math.max(0, start - i + 1);',
            'var ones = ["ZERO","ONE","TWO","THREE","FOUR","FIVE","SIX","SEVEN","EIGHT","NINE",',
            '  "TEN","ELEVEN","TWELVE","THIRTEEN","FOURTEEN","FIFTEEN","SIXTEEN","SEVENTEEN","EIGHTEEN","NINETEEN"];',
            'var tens = ["","","TWENTY","THIRTY","FORTY","FIFTY","SIXTY","SEVENTY","EIGHTY","NINETY"];',
            // words in one number are joined with a no-break space so they stay together
            'function toWords(x) {',
            '  if (x < 20) return ones[x];',
            '  if (x < 100) { var o = x % 10; return tens[Math.floor(x / 10)] + (o ? "\\u00A0" + ones[o] : ""); }',
            '  return String(x);',
            '}',
            // odd rows are words, even rows are digits (or the other way round with Swap Rows)
            'var wordRow = (' + (r % 2 == 1 ? 'true' : 'false') + ') != (C.effect("Swap Rows")("Checkbox") == 1);',
            'function label(x) {',
            '  if (x == 0) return wordRow ? "' + FINAL_WORDS.replace(/ /g, '\\u00A0') + '" : String(year);',
            '  return wordRow ? toWords(x) : String(x);',
            '}',
            'var sliding = (i <= start);',
            'var since = sliding ? time - i : time - start;',
            // +1 = this row moves right, -1 = left
            'var dir = (' + (r % 2 == 0 ? 1 : -1) + ') * (C.effect("Flip Directions")("Checkbox") == 1 ? -1 : 1);',
            'var tseed = Math.round(C.effect("Timing Seed")("Slider")) * 7919;',
            // This row's push on tick t: [delay after the tick, push time]
            'function timing(t) {',
            '  var R = Math.max(0.01, C.effect("Slide Time")("Slider"));',
            // Which turn this row gets: top to bottom, or a new random order each tick
            '  var order = []; for (var q = 0; q < ' + ROWS + '; q++) order.push(q);',
            '  if (C.effect("Random Order")("Checkbox") == 1) {',
            '    seedRandom(tseed + t * 37, true);',
            '    for (var q2 = order.length - 1; q2 > 0; q2--) {',
            '      var j = Math.floor(random() * (q2 + 1)); var tmp = order[q2]; order[q2] = order[j]; order[j] = tmp;',
            '    }',
            '  }',
            '  var lag = C.effect("Row Stagger")("Slider") * order[' + r + '];',
            // Random push speed for this row on this tick (the same for its old and new numbers)
            '  seedRandom(tseed + ' + (r * 131) + ' + t * 37 + 17, true);',
            '  R *= Math.max(0.2, 1 + (random() * 2 - 1) * C.effect("Speed Jitter")("Slider") / 100);',
            '  R = Math.min(R, 0.95);',
            '  lag = Math.max(0, Math.min(lag, 0.97 - R));', // always finish before the next tick
            '  return [lag, R];',
            '}',
            'var ti = Math.min(i, start);',
            'var tm = timing(ti), lag = tm[0], R = tm[1];',
            'var landT = lag + R;',                       // when the new words land, after the tick
            'var tp = timing(ti - 1), landPrev = tp[0] + tp[1];',
            'var p = sliding ? Math.min(1, Math.max(0, (since - lag) / R)) : 1;',
            'var e = 1 - Math.pow(1 - p, 4);',
            // Each row keeps its own steady drift speed. The speeds are spread evenly across
            // the rows (in a shuffled order), so every row moves at a noticeably different rate.
            'seedRandom(tseed + 5003, true);',
            'var ranks = []; for (var q3 = 0; q3 < ' + ROWS + '; q3++) ranks.push(q3);',
            'for (var q4 = ranks.length - 1; q4 > 0; q4--) {',
            '  var j2 = Math.floor(random() * (q4 + 1)); var tmp2 = ranks[q4]; ranks[q4] = ranks[j2]; ranks[j2] = tmp2;',
            '}',
            'var spread = ' + (ROWS > 1 ? '(ranks[' + r + '] / ' + (ROWS - 1) + ') * 2 - 1' : '0') + ';',
            'var drift = C.effect("Drift Speed")("Slider") * Math.max(0, 1 + spread * C.effect("Drift Jitter")("Slider") / 100);'
        ].join('\n');
    }

    // ---------- Background ----------
    var bg = comp.layers.addSolid([0.05, 0.05, 0.07], "Background", W, H, 1);
    var bgFill = bg.property("ADBE Effect Parade").addProperty("ADBE Fill");
    bgFill.property("ADBE Fill-0002").expression = CTRL + '.effect("Background Color")("Color");';

    // One row is a pair of layers, A and B, that swap jobs on every tick: the one that slid
    // in keeps going and becomes the one pushed out, and the one that was pushed off screen
    // comes back in with the new number. So a visible layer never jumps, which would show
    // up as a one-frame motion-blur streak right on the tick.
    // r: row number from the top (0-based). slot: 0 = A (comes in on even ticks), 1 = B.
    var SLOT_NAMES = ["A", "B"];
    function roleExpr(slot) {
        // isIn: this layer brings in the current number; otherwise it's the outgoing one
        return 'var k = Math.max(0, Math.min(Math.floor(time), Math.round(' + CTRL +
            '.effect("Start Number")("Slider"))));\nvar isIn = (k % 2 == ' + slot + ');';
    }
    function makeRow(r, slot) {
        var layer = comp.layers.addText("60");
        layer.name = "Row " + (r + 1) + " " + SLOT_NAMES[slot];

        // Every number has both a fill and an outline; an animator hides the fill on some.
        var prop = layer.property("Source Text");
        var td = prop.value;
        td.resetCharStyle();
        td.fontSize = ROW_FONT;
        try { td.font = FONT; } catch (e) {}
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        td.applyFill = true;
        td.fillColor = [1, 1, 1];
        td.applyStroke = true;
        td.strokeColor = [1, 1, 1];
        td.strokeWidth = Math.max(1, Math.round(LINE / MULT));
        try { td.strokeOverFill = true; } catch (e) {}
        prop.setValue(td);

        prop.expression = rowExpr(r) + '\n' + roleExpr(slot) + '\n' + [
            'var s = label(isIn ? n : prev);',
            // Just enough numbers to cover the frame plus the drift (wider rows would push farther)
            'var sc = C.effect("Tile Size")("Slider") * ' + MULT + ' / 100;',
            'var span = (isIn && n == 0) ? Math.max(2, thisComp.duration - start + 1) : 2;',
            'var need = (thisComp.width * 1.5 + 2 * Math.abs(drift) * span) / Math.max(0.01, sc);',
            'var cell = (s.length * 0.75 + 1) * ' + ROW_FONT + ';',
            'var cols = Math.max(3, Math.ceil(need / cell));',
            // Bricks: the text is centered, so an odd count puts a word in the middle and an
            // even count puts a bullet there, shifting every other row by half a word
            'if (cols % 2 != ' + (r % 2 == 0 ? 1 : 0) + ') cols++;',
            'var str = ""; for (var c = 0; c < cols; c++) str += (c ? " \\u2022 " : "") + s;',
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
            roleExpr(slot),
            // the outgoing row keeps the mix it had in the previous second
            'var tick = Math.max(0, isIn ? k : k - 1);',
            'if (C.effect("New Mix Each Tick")("Checkbox") != 1) tick = 0;',
            'seedRandom(Math.round(C.effect("Seed")("Slider")) * 7919 + tick * 101 + ' + (r * 13) + ' + textIndex, true);',
            'var v = random(100) < C.effect("Outline Share")("Slider") ? 100 : 0;',
            '[v, v, v];'
        ].join('\n');

        // Anchor at the middle of the row: centered text, capitals sit about 0.36 em above the baseline
        layer.property("Anchor Point").setValue([0, -0.36 * ROW_FONT]);

        layer.property("Scale").expression =
            'var s = ' + CTRL + '.effect("Tile Size")("Slider") * ' + MULT + ';\n[s, s];';

        // Rows stay a fixed height apart, centered on the frame, whatever the Tile Size
        var rowY = '(thisComp.height / 2 + (' + r + ' - ' + ((ROWS - 1) / 2) + ') * ' + PITCH +
            ' * ' + CTRL + '.effect("Tile Size")("Slider") / 100)';

        // The old and new rows travel nose to tail, one space (plus Push Gap) apart.
        // In: enters from behind its direction and drifts on. Out: carries on from where it
        // was a second ago (as the In layer) and gets pushed off the far side.
        var nameA = "Row " + (r + 1) + " A", nameB = "Row " + (r + 1) + " B";
        var distExpr = [
            'var sc = C.effect("Tile Size")("Slider") * ' + MULT + ' / 100;',
            'var wA = thisComp.layer("' + nameA + '").sourceRectAtTime(time, false).width * sc;',
            'var wB = thisComp.layer("' + nameB + '").sourceRectAtTime(time, false).width * sc;',
            'var D = (wA + wB) / 2 + 0.9 * ' + ROW_FONT + ' * sc + C.effect("Push Gap")("Slider");'
        ].join('\n');
        // The new words land exactly centered (so the bricks line up), hold still, then drift.
        // "carry" is where the old words were: they keep drifting until the push starts.
        layer.property("Position").expression = rowExpr(r) + '\n' + roleExpr(slot) + '\n' + distExpr + '\n' + [
            'var after = drift * Math.max(0, since - landT);',
            'var carry = (i >= 1 ? drift * (1 - landPrev) : 0) + drift * Math.min(since, lag);',
            'var x = after + carry * (1 - e) + (isIn ? -D * (1 - e) : D * e);',
            '[thisComp.width / 2 + dir * x, ' + rowY + '];'
        ].join('\n');

        // Hidden whenever it's completely off screen, so the off-screen jump back to the
        // start never shows as a streak. The outgoing layer also stays hidden in the first
        // second (there's no previous number yet) and after zero.
        layer.property("Opacity").expression = rowExpr(r) + '\n' + roleExpr(slot) + '\n' + [
            'if (!isIn && (i < 1 || !sliding)) 0; else {',
            '  var rc = sourceRectAtTime(time, false);',
            '  var sx = scale[0] / 100;',
            '  var L = position[0] + (rc.left - anchorPoint[0]) * sx;',
            '  var Rt = L + rc.width * sx;',
            '  var pad = thisComp.width * 0.05;',
            '  (Rt < -pad || L > thisComp.width + pad) ? 0 : 100;',
            '}'
        ].join('\n');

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

    // Each row's A and B layers sit together; the two never overlap, so their order doesn't matter
    for (var r = ROWS - 1; r >= 0; r--) {
        makeRow(r, 1);
        makeRow(r, 0);
    }

    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Mixed Countdown comp created!\n\n" +
        "Select 'Mixed Control' to change colors, sizes, the outline mix and the motion.\n" +
        "Change ROWS at the top of the script for more or fewer rows.");
})();
