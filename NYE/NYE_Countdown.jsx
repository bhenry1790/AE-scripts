// NYE_Countdown.jsx
// Builds a 60-second New Year's Eve countdown comp in After Effects.
// Run via: File > Scripts > Run Script File...
// Each second shows the number ("60") and the words ("SIXTY!") with a pop animation.
// At zero it shows "2027" / "HAPPY NEW YEAR!".
//
// MIT License - see LICENSE in the repo root

(function () {
    app.beginUndoGroup("Build NYE Countdown");

    if (!app.project) app.newProject();

    var W = 1920, H = 1080, FPS = 30, DUR = 70; // 60s countdown + 10s celebration
    var comp = app.project.items.addComp("NYE Countdown", W, H, 1, DUR, FPS);

    // ---------- Background ----------
    var bg = comp.layers.addSolid([0.02, 0.02, 0.08], "Background", W, H, 1);

    // ---------- Controller ----------
    var ctrl = comp.layers.addNull();
    ctrl.name = "Countdown Control";
    var fx = ctrl.property("ADBE Effect Parade");
    var startSlider = fx.addProperty("ADBE Slider Control");
    startSlider.name = "Start Number";
    startSlider.property(1).setValue(60);
    var popSlider = fx.addProperty("ADBE Slider Control");
    popSlider.name = "Pop Amount";
    popSlider.property(1).setValue(30);

    var CTRL = 'thisComp.layer("Countdown Control")';

    // Shared expression snippet: current count value
    var countExpr =
        'var start = Math.round(' + CTRL + '.effect("Start Number")("Slider"));\n' +
        'var n = Math.max(0, start - Math.floor(time));\n';

    // Center anchor point on the text, whatever its size
    var anchorExpr =
        'var r = sourceRectAtTime(time, false);\n' +
        '[r.left + r.width / 2, r.top + r.height / 2];';

    // Pop each second: scale up then settle
    var scaleExpr =
        'var pop = ' + CTRL + '.effect("Pop Amount")("Slider");\n' +
        'var t = time % 1;\n' +
        'var s = 100 + pop * Math.exp(-t * 8);\n' +
        '[s, s];';

    function styleText(layer, size, color, font) {
        var prop = layer.property("Source Text");
        var td = prop.value;
        td.resetCharStyle();
        td.fontSize = size;
        td.fillColor = color;
        td.applyFill = true;
        td.applyStroke = false;
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        try { td.font = font; } catch (e) {}
        prop.setValue(td);
    }

    // ---------- Number layer ----------
    var num = comp.layers.addText("60");
    num.name = "Number";
    styleText(num, 400, [1, 1, 1], "Arial-BoldMT");
    num.property("Source Text").expression =
        countExpr +
        'n == 0 ? "2027" : String(n);';
    num.property("Anchor Point").expression = anchorExpr;
    num.property("Position").setValue([W / 2, H * 0.42]);
    num.property("Scale").expression = scaleExpr;

    // ---------- Words layer ----------
    var words = comp.layers.addText("SIXTY!");
    words.name = "Words";
    styleText(words, 140, [1, 0.82, 0.25], "Arial-BoldMT");
    words.property("Source Text").expression =
        countExpr +
        'var ones = ["ZERO","ONE","TWO","THREE","FOUR","FIVE","SIX","SEVEN","EIGHT","NINE",\n' +
        '  "TEN","ELEVEN","TWELVE","THIRTEEN","FOURTEEN","FIFTEEN","SIXTEEN","SEVENTEEN","EIGHTEEN","NINETEEN"];\n' +
        'var tens = ["","","TWENTY","THIRTY","FORTY","FIFTY","SIXTY","SEVENTY","EIGHTY","NINETY"];\n' +
        'function toWords(x) {\n' +
        '  if (x < 20) return ones[x];\n' +
        '  if (x < 100) { var o = x % 10; return tens[Math.floor(x / 10)] + (o ? " " + ones[o] : ""); }\n' +
        '  return String(x);\n' +
        '}\n' +
        'n == 0 ? "HAPPY NEW YEAR!" : toWords(n) + "!";';
    words.property("Anchor Point").expression = anchorExpr;
    words.property("Position").setValue([W / 2, H * 0.78]);
    words.property("Scale").expression = scaleExpr;

    comp.openInViewer();
    app.endUndoGroup();

    alert("NYE Countdown comp created!\n\nTweak 'Start Number' and 'Pop Amount' on the 'Countdown Control' layer.");
})();
