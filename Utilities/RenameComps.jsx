// Rename Comps
// File > Scripts > Run Script File... and choose this file.
//
// Find and replace text in comp names, e.g. change the job number
// prefix "25333" to "26333" so that
//   25333_16x9   ->  26333_16x9
//   25333_story  ->  26333_story
//
// Works on the selected items in the Project panel (including
// everything inside selected folders), or on the whole project.
// One Ctrl/Cmd+Z undoes the whole rename.

(function renameComps() {
  var SECTION = "aeToolkit_RenameComps";

  function getSetting(key, fallback) {
    return app.settings.haveSetting(SECTION, key)
      ? app.settings.getSetting(SECTION, key)
      : fallback;
  }

  var proj = app.project;
  if (!proj) {
    alert("Open a project first.");
    return;
  }

  var hasSelection = proj.selection.length > 0;

  // ---- Dialog ----
  var w = new Window("dialog", "Rename Comps");
  w.orientation = "column";
  w.alignChildren = "fill";

  var gFind = w.add("group");
  gFind.add("statictext", undefined, "Find:").preferredSize.width = 60;
  var findTxt = gFind.add("edittext", undefined, getSetting("find", ""));
  findTxt.characters = 28;

  var gRepl = w.add("group");
  gRepl.add("statictext", undefined, "Replace:").preferredSize.width = 60;
  var replTxt = gRepl.add("edittext", undefined, getSetting("replace", ""));
  replTxt.characters = 28;

  var startOnly = w.add("checkbox", undefined, "Only at the start of the name");
  startOnly.value = getSetting("startOnly", "true") === "true";

  var scope = w.add("panel", undefined, "Rename");
  scope.alignChildren = "left";
  var rbSel = scope.add("radiobutton", undefined, "Selected items (and inside selected folders)");
  var rbAll = scope.add("radiobutton", undefined, "Everything in the project");
  rbSel.enabled = hasSelection;
  rbSel.value = hasSelection;
  rbAll.value = !hasSelection;

  var compsOnly = w.add("checkbox", undefined, "Comps only (skip footage and folders)");
  compsOnly.value = getSetting("compsOnly", "true") === "true";

  var gBtns = w.add("group");
  gBtns.alignment = "right";
  gBtns.add("button", undefined, "Cancel", { name: "cancel" });
  gBtns.add("button", undefined, "Rename", { name: "ok" });

  findTxt.active = true;
  if (w.show() !== 1) return;

  var find = findTxt.text;
  var repl = replTxt.text;
  if (find === "") {
    alert("Type the text to find.");
    return;
  }

  app.settings.saveSetting(SECTION, "find", find);
  app.settings.saveSetting(SECTION, "replace", repl);
  app.settings.saveSetting(SECTION, "startOnly", String(startOnly.value));
  app.settings.saveSetting(SECTION, "compsOnly", String(compsOnly.value));

  // ---- Collect the items to rename ----
  var items = [];
  var seen = {};

  function wanted(item) {
    return !compsOnly.value || item instanceof CompItem;
  }

  function add(item) {
    if (seen[item.id]) return;
    seen[item.id] = true;
    if (wanted(item)) items.push(item);
    if (item instanceof FolderItem) {
      for (var i = 1; i <= item.numItems; i++) add(item.item(i));
    }
  }

  if (rbSel.value) {
    for (var s = 0; s < proj.selection.length; s++) add(proj.selection[s]);
  } else {
    for (var p = 1; p <= proj.numItems; p++) add(proj.item(p));
  }

  // ---- Rename ----
  var count = 0;
  var log = [];

  app.beginUndoGroup("Rename Comps");
  for (var n = 0; n < items.length; n++) {
    var oldName = items[n].name;
    var newName;
    if (startOnly.value) {
      newName = oldName.indexOf(find) === 0
        ? repl + oldName.substring(find.length)
        : oldName;
    } else {
      newName = oldName.split(find).join(repl);
    }
    if (newName !== oldName) {
      items[n].name = newName;
      count++;
      if (log.length < 15) log.push(oldName + "  ->  " + newName);
    }
  }
  app.endUndoGroup();

  if (count === 0) {
    alert("No names contain \"" + find + "\"" +
      (startOnly.value ? " at the start." : "."));
  } else {
    var more = count > log.length ? "\n...and " + (count - log.length) + " more" : "";
    alert("Renamed " + count + (count === 1 ? " item" : " items") + ":\n\n" +
      log.join("\n") + more);
  }
})();
