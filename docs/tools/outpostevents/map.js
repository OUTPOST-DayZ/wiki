/* OutpostEvents — event spawn map editor (wiki). No dependencies.
   <div id="ope-map" data-base="<dir with chernarusplus.jpg ...>"></div> */
(function () {
  "use strict";
  var root = document.getElementById("ope-map");
  if (!root) return;
  var BASE = root.getAttribute("data-base") || "./";
  var RU = (document.documentElement.lang || "en").indexOf("ru") === 0;
  var STORE = "ope-spawn-editor-v1";

  var T = RU ? {
    add: "+ Точка", addHint: "Кликните по карте, чтобы поставить точку", del: "Удалить точку", name: "Название",
    radius: "Радиус, м", events: "События на этой точке", all: "Все события", filter: "Показать",
    filterAll: "все точки", exp: "Скачать spawnpoints.json", copy: "Скопировать", copied: "Скопировано",
    imp: "Загрузить файл", paste: "Вставить из буфера", reset: "Сбросить к стандартным", resetQ: "Вернуть стандартные точки? Ваши правки будут потеряны.",
    labels: "Названия", none: "Выберите точку на карте или добавьте новую.", count: "точек", bad: "Не удалось прочитать файл: ",
    noMap: "В файле нет точек для этой карты — показаны стандартные.", zoomIn: "Приблизить", zoomOut: "Отдалить",
    help: "Перетаскивайте точки мышью. Колесо — масштаб, перетаскивание карты — сдвиг.", newPt: "Новая точка", custom: "Свои ID событий (через запятую)"
  } : {
    add: "+ Point", addHint: "Click on the map to place the point", del: "Delete point", name: "Name",
    radius: "Radius, m", events: "Events at this point", all: "All events", filter: "Show",
    filterAll: "all points", exp: "Download spawnpoints.json", copy: "Copy", copied: "Copied",
    imp: "Load file", paste: "Paste from clipboard", reset: "Reset to defaults", resetQ: "Restore the default points? Your changes will be lost.",
    labels: "Names", none: "Select a point on the map or add a new one.", count: "points", bad: "Cannot read the file: ",
    noMap: "No points for this map in the file — showing the defaults.", zoomIn: "Zoom in", zoomOut: "Zoom out",
    help: "Drag points with the mouse. Wheel zooms, dragging the map pans.", newPt: "New point", custom: "Other event IDs (comma separated)"
  };

  // events known to the mod (Id -> names, colour)
  var EVENTS = [
    ["PlaneCrash", "Крушение C-130", "C-130 crash", "#e5533d"],
    ["CrashSite", "Крушение вертолёта", "Helicopter crash", "#f08a24"],
    ["Airdrop", "Аирдроп", "Airdrop", "#d6c22b"],
    ["SupplyDrop", "Ящик снабжения", "Supply crate", "#b6d23a"],
    ["Horde", "Орда", "Horde", "#9b5de5"],
    ["GasAttack", "Газовая атака", "Gas attack", "#58c27d"],
    ["TrainCrash", "Товарный поезд", "Freight train", "#f2d04b"],
    ["TrainMilitary", "Воинский эшелон", "Military train", "#c9a227"],
    ["TrainConstruction", "Поезд со стройматериалами", "Construction train", "#e6b85c"],
    ["Convoy", "Военная колонна", "Military convoy", "#3fb6e8"],
    ["HumanitarianConvoy", "Гуманитарный конвой", "Humanitarian convoy", "#7fd3f5"],
    ["Shipwreck", "Судно на мели", "Shipwreck", "#e45fd0"]
  ];
  var EV = {};
  EVENTS.forEach(function (e) { EV[e[0]] = { ru: e[1], en: e[2], color: e[3] }; });
  function evName(id) { return EV[id] ? (RU ? EV[id].ru : EV[id].en) : id; }
  function colorOf(p) {
    if (!p.Events || !p.Events.length) return "#ffffff";
    return EV[p.Events[0]] ? EV[p.Events[0]].color : "#cccccc";
  }

  var state = { meta: null, world: "chernarusplus", points: [], other: [], sel: -1, adding: false, filter: "",
                s: 1, tx: 0, ty: 0, labels: true };

  // ---------------------------------------------------------------- DOM
  root.innerHTML =
    '<div class="ope-bar">' +
    '<button type="button" class="btn ope-add"></button>' +
    '<label class="ope-f"><span></span> <select class="ope-filter"></select></label>' +
    '<label class="ope-l"><input type="checkbox" class="ope-labels" checked> <span></span></label>' +
    '<span class="ope-count"></span>' +
    '</div>' +
    '<div class="ope-wrap">' +
    '<div class="ope-view"><img class="ope-img" alt="" draggable="false"><svg class="ope-svg"></svg>' +
    '<div class="ope-zoom"><button type="button" class="ope-zin">+</button><button type="button" class="ope-zout">−</button></div>' +
    '<div class="ope-coord"></div><div class="ope-hint"></div></div>' +
    '<aside class="ope-side"></aside>' +
    '</div>' +
    '<div class="ope-bar ope-io">' +
    '<button type="button" class="btn ope-exp"></button>' +
    '<button type="button" class="btn btn-ghost ope-copy"></button>' +
    '<label class="btn btn-ghost ope-imp"><span></span><input type="file" accept=".json,application/json" hidden></label>' +
    '<button type="button" class="btn btn-ghost ope-reset"></button>' +
    '</div>' +
    '<p class="ope-help"></p>' +
    '<textarea class="ope-out" readonly spellcheck="false"></textarea>';
  function q(c) { return root.querySelector(c); }
  var view = q(".ope-view"), img = q(".ope-img"), svg = q(".ope-svg"), side = q(".ope-side");
  q(".ope-add").textContent = T.add;
  q(".ope-f span").textContent = T.filter;
  q(".ope-l span").textContent = T.labels;
  q(".ope-exp").textContent = T.exp;
  q(".ope-copy").textContent = T.copy;
  q(".ope-imp span").textContent = T.imp;
  q(".ope-reset").textContent = T.reset;
  q(".ope-help").textContent = T.help;
  q(".ope-zin").title = T.zoomIn;
  q(".ope-zout").title = T.zoomOut;
  var sel = q(".ope-filter");
  sel.innerHTML = '<option value="">' + T.filterAll + "</option>" +
    EVENTS.map(function (e) { return '<option value="' + e[0] + '">' + evName(e[0]) + "</option>"; }).join("");

  // ---------------------------------------------------------------- data
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }
  var defaults = null;
  Promise.all([getJSON(BASE + state.world + "_meta.json"), getJSON(BASE + state.world + "_points.json")]).then(function (r) {
    state.meta = r[0];
    defaults = r[1].Points;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) { saved = null; }
    if (saved && saved.points) { state.points = saved.points; state.other = saved.other || []; }
    else state.points = clone(defaults);
    img.onload = function () { fit(); draw(); };
    img.src = BASE + state.meta.image;
  });
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify({ points: state.points, other: state.other })); } catch (e) { }
    output();
  }

  // ---------------------------------------------------------------- view transform (world metres <-> screen)
  function mpp() { return state.meta.size / state.meta.px; }       // metres per image pixel
  function toScreen(x, z) {
    var ix = x / mpp(), iy = (state.meta.size - z) / mpp();
    return [state.tx + ix * state.s, state.ty + iy * state.s];
  }
  function toWorld(sx, sy) {
    var ix = (sx - state.tx) / state.s, iy = (sy - state.ty) / state.s;
    return [ix * mpp(), state.meta.size - iy * mpp()];
  }
  function fit() {
    var w = view.clientWidth, h = view.clientHeight;
    state.s = Math.min(w, h) / state.meta.px;
    state.tx = (w - state.meta.px * state.s) / 2;
    state.ty = (h - state.meta.px * state.s) / 2;
  }
  function zoomAt(sx, sy, k) {
    var min = Math.min(view.clientWidth, view.clientHeight) / state.meta.px * 0.9;
    var ns = Math.max(min, Math.min(4, state.s * k));
    k = ns / state.s;
    state.tx = sx - (sx - state.tx) * k;
    state.ty = sy - (sy - state.ty) * k;
    state.moved = true;
    state.s = ns;
    draw();
  }

  // ---------------------------------------------------------------- render
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function visible(p) { return !state.filter || (p.Events || []).indexOf(state.filter) >= 0 || !(p.Events || []).length; }
  function draw() {
    if (!state.meta) return;
    img.style.transform = "translate(" + state.tx + "px," + state.ty + "px) scale(" + state.s + ")";
    img.style.width = state.meta.px + "px";
    svg.setAttribute("width", view.clientWidth);
    svg.setAttribute("height", view.clientHeight);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var zoomM = state.s / mpp();                 // screen px per metre
    if (state.labels) {
      state.meta.labels.forEach(function (l) {
        var big = l.type === "Capital" || l.type === "City";
        if (!big && zoomM < 0.09) return;
        if ((l.type === "Hill" || l.type === "Camp" || l.type === "Local" || l.type === "Marine" || l.type === "RailroadStation") && zoomM < 0.2) return;
        var p = toScreen(l.x, l.z);
        var t = el("text", { x: p[0], y: p[1], "class": "ope-lab" + (big ? " big" : "") }, svg);
        t.textContent = RU ? l.ru : l.en;
      });
    }
    var n = 0;
    state.points.forEach(function (p, i) {
      if (!visible(p)) return;
      n++;
      var s = toScreen(p.X, p.Z);
      var r = Math.max(6, p.Radius * zoomM);
      var g = el("g", { "class": "ope-pt" + (i === state.sel ? " sel" : ""), "data-i": i }, svg);
      el("circle", { cx: s[0], cy: s[1], r: r, fill: colorOf(p), "fill-opacity": 0.18, stroke: colorOf(p), "stroke-width": i === state.sel ? 3 : 2 }, g);
      el("circle", { cx: s[0], cy: s[1], r: 4, fill: colorOf(p) }, g);
      if (zoomM > 0.12 || i === state.sel) {
        var t = el("text", { x: s[0] + r + 4, y: s[1] + 4, "class": "ope-ptl" }, g);
        t.textContent = p.Name;
      }
    });
    q(".ope-count").textContent = n + " " + T.count;
  }

  function panel() {
    var p = state.points[state.sel];
    if (!p) { side.innerHTML = '<p class="ope-none">' + T.none + "</p>"; return; }
    var known = EVENTS.map(function (e) {
      var on = (p.Events || []).indexOf(e[0]) >= 0;
      return '<label class="ope-ev"><input type="checkbox" value="' + e[0] + '"' + (on ? " checked" : "") + '><i style="background:' +
        e[3] + '"></i>' + evName(e[0]) + "</label>";
    }).join("");
    var extra = (p.Events || []).filter(function (id) { return !EV[id]; }).join(", ");
    side.innerHTML =
      '<label>' + T.name + '<input type="text" class="ope-name"></label>' +
      '<div class="ope-xy"><label>X<input type="number" class="ope-x" step="1"></label><label>Z<input type="number" class="ope-z" step="1"></label></div>' +
      '<label>' + T.radius + '<input type="number" class="ope-r" min="0" max="3000" step="10"></label>' +
      '<div class="ope-evs"><div class="ope-evt">' + T.events + '</div>' +
      '<label class="ope-ev"><input type="checkbox" class="ope-allev"' + (!(p.Events || []).length ? " checked" : "") + '>' + T.all + '</label>' +
      known + '<label>' + T.custom + '<input type="text" class="ope-extra"></label></div>' +
      '<button type="button" class="btn btn-ghost ope-del">' + T.del + "</button>";
    side.querySelector(".ope-name").value = p.Name;
    side.querySelector(".ope-x").value = Math.round(p.X);
    side.querySelector(".ope-z").value = Math.round(p.Z);
    side.querySelector(".ope-r").value = p.Radius;
    side.querySelector(".ope-extra").value = extra;
    side.querySelector(".ope-name").oninput = function () { p.Name = this.value; draw(); save(); };
    side.querySelector(".ope-x").oninput = function () { p.X = +this.value || 0; draw(); save(); };
    side.querySelector(".ope-z").oninput = function () { p.Z = +this.value || 0; draw(); save(); };
    side.querySelector(".ope-r").oninput = function () { p.Radius = Math.max(0, +this.value || 0); draw(); save(); };
    function readEvents() {
      var ids = [];
      side.querySelectorAll(".ope-ev input[value]").forEach(function (c) { if (c.checked) ids.push(c.value); });
      side.querySelector(".ope-extra").value.split(",").forEach(function (s) { s = s.trim(); if (s && ids.indexOf(s) < 0) ids.push(s); });
      p.Events = ids;
      side.querySelector(".ope-allev").checked = !ids.length;
      draw(); save();
    }
    side.querySelectorAll(".ope-ev input[value]").forEach(function (c) { c.onchange = readEvents; });
    side.querySelector(".ope-extra").onchange = readEvents;
    side.querySelector(".ope-allev").onchange = function () {
      if (this.checked) side.querySelectorAll(".ope-ev input[value]").forEach(function (c) { c.checked = false; });
      readEvents();
    };
    side.querySelector(".ope-del").onclick = function () {
      state.points.splice(state.sel, 1);
      state.sel = -1;
      panel(); draw(); save();
    };
  }

  // ---------------------------------------------------------------- output
  function fileObj() {
    var maps = state.other.filter(function (m) { return m.MapName !== state.world; });
    maps.push({ MapName: state.world, Points: state.points.map(function (p) {
      return { Name: p.Name, X: Math.round(p.X), Z: Math.round(p.Z), Radius: p.Radius, Events: p.Events || [] };
    }) });
    return { ConfigVersion: 1, Maps: maps };
  }
  function output() { q(".ope-out").value = JSON.stringify(fileObj(), null, 4); }
  q(".ope-exp").onclick = function () {
    var blob = new Blob([JSON.stringify(fileObj(), null, 4)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "spawnpoints.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  };
  q(".ope-copy").onclick = function () {
    var b = this;
    navigator.clipboard.writeText(JSON.stringify(fileObj(), null, 4)).then(function () {
      b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500);
    });
  };
  q(".ope-imp input").onchange = function () {
    var f = this.files[0];
    if (!f) return;
    f.text().then(load).catch(function (e) { alert(T.bad + e.message); });
    this.value = "";
  };
  function load(text) {
    try {
      var d = JSON.parse(text);
      var maps = d.Maps || (d.MapName ? [d] : []);
      var mine = maps.filter(function (m) { return (m.MapName || "").toLowerCase() === state.world; })[0];
      state.other = maps.filter(function (m) { return m !== mine; });
      if (mine) state.points = mine.Points || [];
      else { alert(T.noMap); state.points = clone(defaults); }
      state.sel = -1; panel(); draw(); save();
    } catch (e) { alert(T.bad + e.message); }
  }
  q(".ope-reset").onclick = function () {
    if (!confirm(T.resetQ)) return;
    state.points = clone(defaults); state.other = []; state.sel = -1; panel(); draw(); save();
  };
  sel.onchange = function () { state.filter = this.value; draw(); };
  q(".ope-labels").onchange = function () { state.labels = this.checked; draw(); };
  q(".ope-add").onclick = function () {
    state.adding = !state.adding;
    this.classList.toggle("on", state.adding);
    q(".ope-hint").textContent = state.adding ? T.addHint : "";
  };
  q(".ope-zin").onclick = function () { zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1.5); };
  q(".ope-zout").onclick = function () { zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1 / 1.5); };

  // ---------------------------------------------------------------- mouse / touch
  var drag = null;      // {kind: "map"|"pt", i, sx, sy, tx, ty, moved}
  function local(e) { var r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  view.addEventListener("pointerdown", function (e) {
    if (!state.meta || e.target.closest(".ope-zoom")) return;
    var m = local(e);
    var g = e.target.closest ? e.target.closest(".ope-pt") : null;
    if (state.adding) {
      var w = toWorld(m[0], m[1]);
      state.points.push({ Name: T.newPt, X: Math.round(w[0]), Z: Math.round(w[1]), Radius: 150,
                          Events: state.filter ? [state.filter] : [] });
      state.sel = state.points.length - 1;
      state.adding = false;
      q(".ope-add").classList.remove("on");
      q(".ope-hint").textContent = "";
      panel(); draw(); save();
      return;
    }
    if (g) {
      state.sel = +g.getAttribute("data-i");
      drag = { kind: "pt", i: state.sel, sx: m[0], sy: m[1], moved: false };
      panel(); draw();
    } else {
      drag = { kind: "map", sx: m[0], sy: m[1], tx: state.tx, ty: state.ty, moved: false };
    }
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener("pointermove", function (e) {
    if (!state.meta) return;
    var m = local(e);
    var w = toWorld(m[0], m[1]);
    q(".ope-coord").textContent = "X " + Math.round(w[0]) + "  Z " + Math.round(w[1]);
    if (!drag) return;
    if (Math.abs(m[0] - drag.sx) + Math.abs(m[1] - drag.sy) > 3) drag.moved = true;
    if (drag.kind === "map") {
      state.tx = drag.tx + m[0] - drag.sx; state.moved = true;
      state.ty = drag.ty + m[1] - drag.sy;
      draw();
    } else if (drag.moved) {
      var p = state.points[drag.i];
      p.X = Math.round(w[0]); p.Z = Math.round(w[1]);
      draw();
      var xi = side.querySelector(".ope-x"), zi = side.querySelector(".ope-z");
      if (xi) { xi.value = p.X; zi.value = p.Z; }
    }
  });
  function end() {
    if (drag && drag.kind === "pt" && drag.moved) save();
    if (drag && drag.kind === "map" && !drag.moved) { state.sel = -1; panel(); draw(); }
    drag = null;
  }
  view.addEventListener("pointerup", end);
  view.addEventListener("pointercancel", end);
  view.addEventListener("wheel", function (e) {
    if (!state.meta) return;
    e.preventDefault();
    var m = local(e);
    zoomAt(m[0], m[1], e.deltaY < 0 ? 1.25 : 0.8);
  }, { passive: false });
  window.addEventListener("resize", function () { if (state.meta && !state.moved) fit(); draw(); });
  panel();
})();
