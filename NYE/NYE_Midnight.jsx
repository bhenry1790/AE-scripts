// NYE_Midnight.jsx
// Builds the last ten seconds and the midnight moment in After Effects, made to cut
// into an edit. No background: the comp is transparent, so you can put it over anything.
// Run via: File > Scripts > Run Script File...
//
// 0s-10s  A big hero number counts down from 10 to 1. Each tick slams in with a pop,
//         an outline echo, a ring and a little shake that build toward 1.
// 10s     MIDNIGHT (marked): flash and shockwave, and the "1" bursts into sharp shards.
//         They fly out fast, then slow almost to a stop as if in "bullet time", never
//         quite stopping, and then accelerate back in, all in one continuous motion.
// ~11.7s  The shards shoot inward and vanish into the year as it is revealed, with a
//         second flash and shockwave. HAPPY NEW YEAR fades up underneath (also marked).
//
// The year and the HAPPY NEW YEAR line are ordinary text layers: type your own text
// and pick any font in the Character panel. The countdown number's font can be changed
// the same way (its text is set by an expression).
//
// Creates a comp called "Midnight" and a precomp called "Midnight Shards".
// It matches the size and frame rate of the open comp, if there is one.
// Adjust colors, pop, shake, rings and flashes with the controls on "Midnight Control".
//
// MIT License - see LICENSE in the repo root

(function () {
    var COUNT_FROM = 10;        // the countdown starts here; midnight is at COUNT_FROM seconds
    var YEAR = "2027";          // starting text of the Year layer (edit the layer afterwards)
    var SUBTITLE = "HAPPY NEW YEAR";
    var FONT = "Arial-BoldMT";  // starting font for all text (change it in the Character panel)
    var SHARDS = 160;
    var OUTLINE_SHARE = 0.35;   // share of shards drawn as outlines
    var SEED = 2027;            // change for a different explosion
    var HOLD = 5;               // seconds to hold on the year at the end

    // Timing after midnight (seconds)
    var BURST = 0.55;           // explosion: the shards lose almost all their speed in this time
    var HANG = 0.6;             // "bullet time": still drifting outward, very slowly
    var INWARD = 0.5;           // accelerating flight into the year (plus up to 0.3 stagger)

    app.beginUndoGroup("Build Midnight");

    if (!app.project) app.newProject();

    // Match size and frame rate of the open comp, if there is one
    var active = app.project.activeItem;
    var hasActive = (active instanceof CompItem);
    var W = hasActive ? active.width : 1920;
    var H = hasActive ? active.height : 1080;
    var FPS = hasActive ? active.frameRate : 30;

    var MID = COUNT_FROM;
    var REVEAL = MID + BURST + HANG + INWARD;   // first shards reach the year
    var DUR = REVEAL + 0.8 + HOLD;
    var cx = W / 2, cy = H / 2;

    // After Effects allows font sizes up to 1296 px; the rest is made up with layer scale.
    function fontFor(px) { return Math.min(1296, Math.round(px)); }
    var NUM_WANT = H * 0.75, NUM_FONT = fontFor(NUM_WANT), NUM_MULT = NUM_WANT / NUM_FONT;
    var YEAR_WANT = H * 0.42, YEAR_FONT = fontFor(YEAR_WANT), YEAR_MULT = YEAR_WANT / YEAR_FONT;
    var SUB_FONT = fontFor(H * 0.06);

    // ---------- Repeatable random numbers ----------
    var seed = SEED % 2147483646 + 1;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function rr(a, b) { return a + (b - a) * rnd(); }

    // ---------- Comps ----------
    var comp = app.project.items.addComp("Midnight", W, H, 1, DUR, FPS);
    comp.motionBlur = true;
    comp.bgColor = [0, 0, 0];
    var sc = app.project.items.addComp("Midnight Shards", W, H, 1, DUR, FPS);
    sc.motionBlur = true;

    // ---------- Keyframe helpers ----------
    function easeDims(prop) {
        var t = prop.propertyValueType;
        if (t == PropertyValueType.TwoD_SPATIAL || t == PropertyValueType.ThreeD_SPATIAL) return 1;
        var v = prop.value;
        return (v instanceof Array) ? v.length : 1;
    }
    function ease(prop, k, inInf, outInf) {
        var n = easeDims(prop), a = [], b = [];
        for (var q = 0; q < n; q++) {
            a.push(new KeyframeEase(0, inInf));
            b.push(new KeyframeEase(0, outInf));
        }
        prop.setTemporalEaseAtKey(k, a, b);
    }
    function hold(prop, k) {
        prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
    }

    // ---------- Shards ----------
    // Start: inside the "1". End: inside the year. Rough glyph sizes for Arial-like fonts.
    var oneHalfW = NUM_WANT * 0.14, oneHalfH = NUM_WANT * 0.36;
    var yearHalfW = YEAR.length * 0.556 * YEAR_WANT / 2 * 0.9, yearHalfH = YEAR_WANT * 0.36 * 0.9;

    for (var k = 0; k < SHARDS; k++) {
        var S = [cx + rr(-oneHalfW, oneHalfW), cy + rr(-oneHalfH, oneHalfH)];
        var T = [cx + rr(-yearHalfW, yearHalfW), cy + rr(-yearHalfH, yearHalfH)];

        // Fly outward: a random spot over the frame, pulled along the outward direction
        var ang = Math.atan2(S[1] - cy, S[0] - cx) + rr(-0.5, 0.5);
        var ux = Math.cos(ang), uy = Math.sin(ang), mx = W * 0.04, my = H * 0.06;
        var room = Math.min(
            ux > 0 ? (W - mx - S[0]) / ux : (ux < 0 ? (mx - S[0]) / ux : 1e9),
            uy > 0 ? (H - my - S[1]) / uy : (uy < 0 ? (my - S[1]) / uy : 1e9));
        room = Math.max(H * 0.1, room) * (rnd() < 0.15 ? rr(1.1, 1.5) : rr(0.6, 1.0));
        var spot = [rr(mx, W - mx), rr(my, H - my)];
        var P1 = [spot[0] * 0.6 + (S[0] + ux * room) * 0.4, spot[1] * 0.6 + (S[1] + uy * room) * 0.4];
        var D = Math.sqrt((P1[0] - S[0]) * (P1[0] - S[0]) + (P1[1] - S[1]) * (P1[1] - S[1]));
        var dx = (P1[0] - S[0]) / Math.max(1, D), dy = (P1[1] - S[1]) / Math.max(1, D);

        var tReturn = BURST + HANG + rr(-0.08, 0.08);     // seconds after midnight
        var tArrive = REVEAL + rr(0, 0.3);                 // comp time
        var ret = tArrive - MID - tReturn;

        var slow = H * rr(0.03, 0.08);         // bullet-time drift speed (px per second)
        var curve = D * rr(-0.25, 0.25);       // sideways swing on the way back
        var r0 = rr(0, 360), rBurst = rr(-540, 540), rSlow = rr(-40, 40), rBack = rr(-360, 360);
        var sBig = rr(70, 130);
        // A sharp, irregular triangle
        var size = H * rr(0.015, 0.05);
        var a0 = rr(0, Math.PI * 2), a1 = a0 + rr(1.7, 2.5), a2 = a1 + rr(1.7, 2.5);
        var shp = new Shape();
        shp.vertices = [
            [Math.cos(a0) * size * rr(0.8, 1.6), Math.sin(a0) * size * rr(0.8, 1.6)],
            [Math.cos(a1) * size * rr(0.4, 1.0), Math.sin(a1) * size * rr(0.4, 1.0)],
            [Math.cos(a2) * size * rr(0.4, 1.0), Math.sin(a2) * size * rr(0.4, 1.0)]
        ];
        shp.closed = true;

        var L = sc.layers.addShape();
        L.name = "Shard " + (k + 1);
        var grp = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var gc = grp.property("ADBE Vectors Group");
        gc.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(shp);
        if (rnd() < OUTLINE_SHARE) {
            var st = gc.addProperty("ADBE Vector Graphic - Stroke");
            st.property("ADBE Vector Stroke Color").setValue([1, 1, 1]);
            st.property("ADBE Vector Stroke Width").setValue(Math.max(2, Math.round(H * 0.003)));
            st.property("ADBE Vector Stroke Line Join").setValue(2);   // round
        } else {
            gc.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([1, 1, 1]);
        }

        // One continuous motion, keyframed on every frame:
        //   out: a fast burst that decays (exponential), plus a slow constant drift
        //   back: blends from that path to the year, starting at zero extra speed and
        //         accelerating (cubic), so there is never a stop or a jolt
        var tau = BURST / 4;
        var kT = [], kPos = [], kRot = [], kScale = [];
        var steps = Math.ceil((tArrive - MID) * FPS);
        for (var f = 0; f <= steps; f++) {
            var tt = Math.min(f / FPS, tArrive - MID);
            var burst = 1 - Math.exp(-tt / tau);
            var d = D * burst + slow * tt;
            var px = S[0] + dx * d, py = S[1] + dy * d;
            var angle = r0 + rBurst * burst + rSlow * tt;
            var scv = 40 + (sBig - 40) * (1 - Math.exp(-tt / 0.05));
            if (tt > tReturn) {
                var u = Math.min(1, (tt - tReturn) / ret);
                var e = u * u * u;
                var swing = Math.pow(Math.sin(Math.PI * u), 2) * curve;   // smooth sideways swing
                px = px + (T[0] - px) * e - dy * swing;
                py = py + (T[1] - py) * e + dx * swing;
                angle += rBack * e;
                scv = scv + (10 - scv) * u * u;
            }
            kT.push(MID + tt);
            kPos.push([px, py]);
            kRot.push(angle);
            kScale.push([scv, scv]);
            if (tt >= tArrive - MID) break;
        }
        var tr = L.property("ADBE Transform Group");
        tr.property("ADBE Position").setValuesAtTimes(kT, kPos);
        tr.property("ADBE Rotate Z").setValuesAtTimes(kT, kRot);
        tr.property("ADBE Scale").setValuesAtTimes(kT, kScale);

        var op = tr.property("ADBE Opacity");
        op.setValuesAtTimes([MID, tArrive - 0.08, tArrive], [100, 100, 0]);

        // Only on screen from midnight until it reaches the year
        L.inPoint = MID;
        L.outPoint = tArrive + 0.1;
        L.motionBlur = true;
    }
    var FLASH2 = REVEAL + 0.2;   // most shards are in

    // ---------- Main comp: controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Midnight Control";
    var fx = ctrl.property("ADBE Effect Parade");
    function addColor(name, rgb) {
        var c = fx.addProperty("ADBE Color Control");
        c.name = name;
        c.property(1).setValue([rgb[0], rgb[1], rgb[2], 1]);
    }
    function addSlider(name, value) {
        var sl = fx.addProperty("ADBE Slider Control");
        sl.name = name;
        sl.property(1).setValue(value);
    }
    addColor("Number Color", [1.00, 1.00, 1.00]);  // white
    addColor("Year Color", [1.00, 0.82, 0.30]);    // gold
    addColor("Shard Color", [1.00, 0.82, 0.30]);
    addColor("Ring Color", [1.00, 0.82, 0.30]);
    addColor("Flash Color", [1.00, 0.93, 0.75]);
    addSlider("Pop", 35);            // % each number slams in from
    addSlider("Shake", 30);          // px
    addSlider("Ring Opacity", 70);   // % for the tick rings
    addSlider("Echo Opacity", 60);   // % for the outline echo on each tick
    addSlider("Flash Opacity", 100); // % (0 turns the flashes off)
    addSlider("Push In", 4);         // % slow zoom on the year

    var mk = ctrl.property("ADBE Marker");
    mk.setValueAtTime(0, new MarkerValue(String(COUNT_FROM)));
    mk.setValueAtTime(MID, new MarkerValue("MIDNIGHT"));
    mk.setValueAtTime(FLASH2, new MarkerValue("YEAR"));

    var CTRL = 'thisComp.layer("Midnight Control")';

    // Shared expression snippet: current number, time into the tick, intensity
    var tickExpr = [
        'var C = ' + CTRL + ';',
        'var i = Math.floor(time);',
        'var n = Math.max(1, ' + COUNT_FROM + ' - i);',
        'var t = time - i;',
        // builds from 0.35 at the first number to 1 at "1"
        'var k = linear(n, ' + COUNT_FROM + ', 1, 0.35, 1);',
        'var counting = time < ' + MID + ';'
    ].join('\n');

    // ---------- Shake (the hero layers add this null's movement to their position) ----------
    var shake = comp.layers.addNull();
    shake.name = "Shake";
    shake.property("Position").setValue([cx, cy]);
    shake.property("Position").expression = tickExpr + '\n' + [
        'var a = C.effect("Shake")("Slider");',
        'function hit(t0, s) { return time < t0 ? 0 : s * Math.exp(-(time - t0) * 6); }',
        'var amp = (counting ? a * 0.4 * k * Math.exp(-t * 8) : 0) + hit(' + MID + ', a) + hit(' + FLASH2 + ', a * 0.6);',
        'wiggle(25, amp);'
    ].join('\n');

    function centerAnchor(layer) {
        layer.property("Anchor Point").expression =
            'var r = sourceRectAtTime(time, false);\n[r.left + r.width / 2, r.top + r.height / 2];';
    }
    function makeText(name, content, size, fill, stroke) {
        var l = comp.layers.addText(content);
        l.name = name;
        var p = l.property("Source Text");
        var td = p.value;
        td.resetCharStyle();
        td.fontSize = size;
        try { td.font = FONT; } catch (e) {}
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        td.applyFill = fill;
        if (fill) td.fillColor = [1, 1, 1];
        td.applyStroke = stroke > 0;
        if (stroke > 0) { td.strokeColor = [1, 1, 1]; td.strokeWidth = stroke; }
        p.setValue(td);
        return l;
    }
    function tint(layer, colorName) {
        var f = layer.property("ADBE Effect Parade").addProperty("ADBE Fill");
        f.property("ADBE Fill-0002").expression = CTRL + '.effect("' + colorName + '")("Color");';
    }
    function glow(layer) {
        try { layer.property("ADBE Effect Parade").addProperty("ADBE Glo2"); } catch (e) {}
    }

    // ---------- Tick ring ----------
    var ring = comp.layers.addShape();
    ring.name = "Tick Ring";
    var rg = ring.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    rg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([100, 100]);
    var rs = rg.addProperty("ADBE Vector Graphic - Stroke");
    rs.property("ADBE Vector Stroke Color").expression = CTRL + '.effect("Ring Color")("Color");';
    // the ring is scaled up a lot, so its stroke is kept thin in its own units
    rs.property("ADBE Vector Stroke Width").expression = tickExpr + '\n' +
        'var d = ' + (H * 0.55) + ' + ' + (H * 1.1) + ' * k * (1 - Math.pow(1 - t, 3));\n' +
        '(' + (H * 0.008) + ' * (1 - t) + 1) * 100 / d;';
    ring.property("Position").setValue([cx, cy]);
    ring.property("Scale").expression = tickExpr + '\n' + [
        'var d = ' + (H * 0.55) + ' + ' + (H * 1.1) + ' * k * (1 - Math.pow(1 - t, 3));',  // diameter in px
        '[d, d];'   // the ring is 100px, so scale % = diameter
    ].join('\n');
    ring.property("Opacity").expression = tickExpr + '\n' +
        'counting ? C.effect("Ring Opacity")("Slider") * k * Math.pow(1 - t, 2) : 0;';
    ring.motionBlur = true;

    // ---------- Number echo (an outline that blooms out on each tick) ----------
    var echo = makeText("Number Echo", String(COUNT_FROM), NUM_FONT, false, Math.max(2, Math.round(H * 0.004 / NUM_MULT)));
    var numTextExpr = tickExpr + '\ncounting ? String(n) : "";';
    echo.property("Source Text").expression = numTextExpr;
    centerAnchor(echo);
    echo.property("Position").setValue([cx, cy]);
    echo.property("Scale").expression = tickExpr + '\n' +
        'var s = ' + (NUM_MULT * 100) + ' * (1 + 0.6 * k * Math.sqrt(t));\n[s, s];';
    echo.property("Opacity").expression = tickExpr + '\n' +
        'counting ? C.effect("Echo Opacity")("Slider") * Math.pow(1 - t, 2) : 0;';
    tint(echo, "Number Color");

    // ---------- Hero number ----------
    var num = makeText("Number", String(COUNT_FROM), NUM_FONT, true, 0);
    num.property("Source Text").expression = numTextExpr;
    centerAnchor(num);
    num.property("Position").setValue([cx, cy]);
    num.property("Scale").expression = tickExpr + '\n' + [
        'var pop = C.effect("Pop")("Slider") * (0.5 + 0.5 * k);',
        'var s = ' + (NUM_MULT * 100) + ' * (1 + pop / 100 * Math.exp(-t * 14));',
        '[s, s];'
    ].join('\n');
    tint(num, "Number Color");
    glow(num);
    num.motionBlur = true;

    // ---------- Shards ----------
    var shards = comp.layers.add(sc);
    shards.name = "Shards";
    shards.motionBlur = true;
    tint(shards, "Shard Color");
    glow(shards);

    // ---------- Year ----------
    var year = makeText("Year", YEAR, YEAR_FONT, true, 0);
    centerAnchor(year);
    year.property("Position").setValue([cx, cy]);
    var yo = year.property("Opacity");
    yo.setValuesAtTimes([0, REVEAL + 0.05, REVEAL + 0.35], [0, 0, 100]);
    hold(yo, 1);
    var ys = year.property("Scale");
    var y0 = YEAR_MULT * 100;
    ys.setValuesAtTimes([REVEAL + 0.05, FLASH2 + 0.1, FLASH2 + 0.6],
        [[y0 * 0.7, y0 * 0.7], [y0 * 1.08, y0 * 1.08], [y0, y0]]);
    ease(ys, 1, 33, 10);
    ease(ys, 2, 50, 50);
    ease(ys, 3, 80, 33);
    ys.expression = [
        'var p = ' + CTRL + '.effect("Push In")("Slider");',
        'var u = Math.max(0, time - ' + (FLASH2 + 0.6) + ') / Math.max(0.1, thisComp.duration - ' + (FLASH2 + 0.6) + ');',
        'value * (1 + p / 100 * u);'
    ].join('\n');
    tint(year, "Year Color");
    glow(year);

    // ---------- Subtitle ----------
    var sub = makeText("Happy New Year", SUBTITLE, SUB_FONT, true, 0);
    try {
        var std = sub.property("Source Text").value;
        std.tracking = 300;
        sub.property("Source Text").setValue(std);
    } catch (e) {}
    centerAnchor(sub);
    var subY = cy + YEAR_WANT * 0.36 + H * 0.1;
    var sp = sub.property("Position");
    sp.setValuesAtTimes([FLASH2 + 0.35, FLASH2 + 1.0], [[cx, subY + H * 0.03], [cx, subY]]);
    ease(sp, 1, 33, 10);
    ease(sp, 2, 90, 33);
    var so = sub.property("Opacity");
    so.setValuesAtTimes([0, FLASH2 + 0.35, FLASH2 + 1.0], [0, 0, 100]);
    hold(so, 1);
    tint(sub, "Year Color");

    // ---------- Shockwaves ----------
    function shockwave(name, t0) {
        var sw = comp.layers.addShape();
        sw.name = name;
        var g = sw.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
        g.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([100, 100]);
        var str = g.addProperty("ADBE Vector Graphic - Stroke");
        str.property("ADBE Vector Stroke Color").expression = CTRL + '.effect("Ring Color")("Color");';
        str.property("ADBE Vector Stroke Width").setValue(1.5);   // grows with the ring's scale
        sw.property("Position").setValue([cx, cy]);
        var big = Math.sqrt(W * W + H * H) * 1.2;   // scale % that takes the 100px ring past the corners
        var s = sw.property("Scale");
        s.setValuesAtTimes([t0, t0 + 0.8], [[0, 0], [big, big]]);
        ease(s, 1, 33, 0.1);
        ease(s, 2, 60, 33);
        var o = sw.property("Opacity");
        o.setValuesAtTimes([0, t0, t0 + 0.8], [0, 100, 0]);
        hold(o, 1);
        sw.motionBlur = true;
        return sw;
    }
    var sw1 = shockwave("Shockwave Midnight", MID);
    var sw2 = shockwave("Shockwave Year", FLASH2);

    // ---------- Flash ----------
    var flash = comp.layers.addSolid([1, 1, 1], "Flash", W, H, 1);
    tint(flash, "Flash Color");
    flash.blendingMode = BlendingMode.ADD;
    var fo = flash.property("Opacity");
    fo.setValuesAtTimes([0, MID, MID + 0.4, FLASH2, FLASH2 + 0.45], [0, 85, 0, 50, 0]);
    hold(fo, 1);
    hold(fo, 3);
    fo.expression = 'value * ' + CTRL + '.effect("Flash Opacity")("Slider") / 100;';

    // Add the shake to the hero layers (on top of their own position or keyframes)
    var kids = [ring, echo, num, shards, year, sub, sw1, sw2];
    for (var q = 0; q < kids.length; q++) {
        kids[q].property("Position").expression =
            'value + thisComp.layer("Shake").transform.position - [' + cx + ', ' + cy + '];';
    }

    shake.moveToBeginning();
    ctrl.moveToBeginning();
    comp.openInViewer();

    app.endUndoGroup();

    alert("Midnight comp created!\n\n" +
        "The countdown runs from " + COUNT_FROM + ", midnight is at " + MID + "s and the year " +
        "lands at about " + (Math.round(FLASH2 * 10) / 10) + "s (all marked on 'Midnight Control').\n\n" +
        "Edit the 'Year' and 'Happy New Year' text layers directly, and pick any font in the Character panel.\n" +
        "Use 'Midnight Control' for colors, pop, shake, rings and flashes.");
})();
