/* OutpostEvents — event map viewer (wiki): where events happen. No dependencies.
   <div id="ope-map" data-base="<dir with chernarusplus.jpg ...>"></div> */
(function () {
  "use strict";
  var root = document.getElementById("ope-map");
  if (!root) return;
  var BASE = root.getAttribute("data-base") || "./";
  var RU = (document.documentElement.lang || "en").indexOf("ru") === 0;

  var T = RU ? {
    radius: "Радиус", m: "м", events: "События", filter: "Показать", filterAll: "все точки",
    labels: "Названия", none: "Нажмите на точку на карте, чтобы увидеть, какие события там бывают.", count: "точек",
    zoomIn: "Приблизить", zoomOut: "Отдалить",
    help: "Колесо — масштаб, перетаскивание — сдвиг карты. Клик по событию в легенде — показать только его точки.", toxic: "Химатака: город, куда падает обычная химзона",
    mixed: "Разные события (крушения, дропы, орда)", any: "Любые события", area: "Событие случается где-то в этом круге",
    sample: "Так эта точка записана в spawnpoints.json", copy: "Скопировать", copied: "Скопировано"
  } : {
    radius: "Radius", m: "m", events: "Events", filter: "Show", filterAll: "all points",
    labels: "Names", none: "Click a point on the map to see which events happen there.", count: "points",
    zoomIn: "Zoom in", zoomOut: "Zoom out",
    help: "Wheel zooms, dragging pans the map. Click an event in the legend to show only its points.", toxic: "Chemical attack: a town where the map's toxic zones fall",
    mixed: "Mixed events (crashes, drops, horde)", any: "Any event", area: "The event happens somewhere inside this circle",
    sample: "This point in spawnpoints.json", copy: "Copy", copied: "Copied"
  };

  // events known to the mod: Id, names, colour, icon, group
  var EVENTS = [
    ["PlaneCrash", "Крушение C-130", "C-130 crash", "#e5533d", "plane", "air"],
    ["CrashSite", "Крушение вертолёта", "Helicopter crash", "#f08a24", "heli", "air"],
    ["Airdrop", "Аирдроп", "Airdrop", "#d6c22b", "para", "air"],
    ["SupplyDrop", "Ящик снабжения", "Supply crate", "#b6d23a", "crate", "air"],
    ["Horde", "Орда", "Horde", "#9b5de5", "skull", "threat"],
    ["GasAttack", "Химатака", "Chemical attack", "#58c27d", "gas", "threat"],
    ["TrainCrash", "Товарный поезд", "Freight train", "#f2d04b", "train", "rail"],
    ["TrainMilitary", "Воинский эшелон", "Military train", "#c9a227", "train", "rail"],
    ["TrainConstruction", "Поезд со стройматериалами", "Construction train", "#e6b85c", "train", "rail"],
    ["Convoy", "Военная колонна", "Military convoy", "#3fb6e8", "truck", "road"],
    ["HumanitarianConvoy", "Гуманитарный конвой", "Humanitarian convoy", "#7fd3f5", "aid", "road"],
    ["Shipwreck", "Судно на мели", "Shipwreck", "#e45fd0", "ship", "sea"]
  ];
  // a point with several events of one group shows the group's icon
  var GROUPS = {
    air: { icon: "plane", color: "#e5533d" }, threat: { icon: "skull", color: "#9b5de5" },
    rail: { icon: "train", color: "#e6c13a" }, road: { icon: "truck", color: "#3fb6e8" }, sea: { icon: "ship", color: "#e45fd0" }
  };
  var MIXED = { icon: "field", color: "#ff6a2b" }, ANY = { icon: "any", color: "#9aa0a8" }, CUSTOM = { icon: "field", color: "#cccccc" };
  var EV = {};
  EVENTS.forEach(function (e) { EV[e[0]] = { ru: e[1], en: e[2], color: e[3], icon: e[4], group: e[5] }; });
  function evName(id) { return EV[id] ? (RU ? EV[id].ru : EV[id].en) : id; }
  // what a marker shows: {icon, color}
  function kindOf(p) {
    if (state.filter && EV[state.filter] && (p.Events || []).indexOf(state.filter) >= 0) return EV[state.filter];
    var ids = (p.Events || []).filter(function (id) { return EV[id]; });
    if (!(p.Events || []).length) return ANY;
    if (!ids.length) return CUSTOM;
    if (ids.length === 1) return EV[ids[0]];
    var g = EV[ids[0]].group;
    return ids.every(function (id) { return EV[id].group === g; }) ? GROUPS[g] : MIXED;
  }
  function colorOf(p) { return kindOf(p).color; }
  // dark icon on light badges
  function ink(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return 0.299 * r + 0.587 * g + 0.114 * b > 170 ? "#16181b" : "#ffffff";
  }

  // 24x24 line icons (stroke = currentColor)
  var ICONS = {
    plane: '<path fill="currentColor" stroke="none" d="M12 2c.8 0 1.3.7 1.3 1.6V9l7.7 4.6v2l-7.7-2.4v4.6l2.2 1.7V21L12 20l-3.5 1v-1.5l2.2-1.7v-4.6L3 15.6v-2L10.7 9V3.6C10.7 2.7 11.2 2 12 2z"/>',
    heli: '<path d="M3 4.5h16M11 4.5V8"/><ellipse cx="10" cy="12" rx="5.5" ry="3.8"/><path d="M15.5 12H21M21 9.8v4.4M5.5 19.5h10M8 15.8v3.7M13 15.8v3.7"/>',
    para: '<path d="M3.5 11a8.5 8.5 0 0 1 17 0z"/><path d="M4 11l6 6M20 11l-6 6M12 11v6"/><rect x="9" y="17" width="6" height="4.5" rx="1"/>',
    crate: '<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 10h17M3.5 15h17M8 5v15M16 5v15"/>',
    skull: '<path d="M5 11.5a7 7 0 0 1 14 0v3.5l-2 1V20H7v-4l-2-1z"/><circle cx="9.2" cy="12" r="1.7" fill="currentColor"/><circle cx="14.8" cy="12" r="1.7" fill="currentColor"/><path d="M10.5 20v-2.5M13.5 20v-2.5"/>',
    gas: '<path d="M12 3.5c-4 0-6.5 2-6.5 5.5 0 3.5 2.2 6 4 7h5c1.8-1 4-3.5 4-7 0-3.5-2.5-5.5-6.5-5.5z"/><circle cx="9.2" cy="9.5" r="1.9"/><circle cx="14.8" cy="9.5" r="1.9"/><circle cx="12" cy="18.8" r="2.4"/>',
    train: '<rect x="5" y="3" width="14" height="13.5" rx="2.5"/><path d="M5 9.5h14"/><circle cx="9" cy="13.2" r="1" fill="currentColor"/><circle cx="15" cy="13.2" r="1" fill="currentColor"/><path d="M8 16.5l-2.5 4.5M16 16.5l2.5 4.5M4 21h16"/>',
    truck: '<path d="M2.5 6h11v10h-11z"/><path d="M13.5 9.5h4l3 3.5v3h-7"/><circle cx="6.5" cy="17.5" r="2" fill="currentColor"/><circle cx="16.5" cy="17.5" r="2" fill="currentColor"/>',
    aid: '<path d="M2.5 6h11v10h-11z"/><path d="M13.5 9.5h4l3 3.5v3h-7"/><circle cx="6.5" cy="17.5" r="2" fill="currentColor"/><circle cx="16.5" cy="17.5" r="2" fill="currentColor"/><path d="M8 8.3v5.4M5.3 11h5.4"/>',
    ship: '<path d="M2.5 14h19l-3 6.5h-13z"/><path d="M6.5 14V9.5h8V14M9.5 9.5V6h3v3.5"/><path d="M17 14l1.5-7.5"/>',
    field: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/><path d="M12 1.5v4.5M12 18v4.5M1.5 12H6M18 12h4.5"/>',
    any: '<path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6L12 16.3 6.6 19.3l1.3-6L3.3 9.2l6.1-.6z"/>'
  };
  var sprite = '<svg class="ope-sprite" width="0" height="0" aria-hidden="true">' + Object.keys(ICONS).map(function (k) {
    return '<symbol id="ope-i-' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + "</symbol>";
  }).join("") + "</svg>";
  function badge(k, cls) {     // HTML: round badge with an icon
    return '<span class="ope-ic' + (cls ? " " + cls : "") + '" style="background:' + k.color + ";color:" + ink(k.color) +
      '"><svg viewBox="0 0 24 24"><use href="#ope-i-' + k.icon + '"/></svg></span>';
  }

  // maps: data-worlds="chernarusplus,enoch" (the first one opens unless ?map=<world> names another)
  var WORLD_NAMES = { chernarusplus: ["Чернарусь", "Chernarus"], enoch: ["Ливония", "Livonia"], sakhal: ["Сахал", "Sakhal"] };
  var WORLDS = (root.getAttribute("data-worlds") || "chernarusplus").split(",");
  var wq = /[?&]map=([a-z]+)/.exec(location.search);
  var state = { meta: null, world: wq && WORLDS.indexOf(wq[1]) >= 0 ? wq[1] : WORLDS[0], points: [], sel: -1, filter: "",
                s: 1, tx: 0, ty: 0, labels: true };

  // ---------------------------------------------------------------- DOM
  root.innerHTML =
    '<div class="ope-bar">' +
    (WORLDS.length > 1 ? '<label class="ope-w"><span></span> <select class="ope-world"></select></label>' : "") +
    '<label class="ope-f"><span></span> <select class="ope-filter"></select></label>' +
    '<label class="ope-l"><input type="checkbox" class="ope-labels" checked> <span></span></label>' +
    '<span class="ope-count"></span>' +
    '</div>' + sprite +
    '<div class="ope-legend"></div>' +
    '<div class="ope-wrap">' +
    '<div class="ope-view"><img class="ope-img" alt="" draggable="false"><svg class="ope-svg"></svg>' +
    '<div class="ope-zoom"><button type="button" class="ope-zin">+</button><button type="button" class="ope-zout">−</button></div>' +
    '<div class="ope-coord"></div></div>' +
    '<aside class="ope-side"></aside>' +
    '</div>' +
    '<p class="ope-help"></p>';
  function q(c) { return root.querySelector(c); }
  var view = q(".ope-view"), img = q(".ope-img"), svg = q(".ope-svg"), side = q(".ope-side");
  q(".ope-f span").textContent = T.filter;
  q(".ope-l span").textContent = T.labels;
  q(".ope-help").textContent = T.help;
  q(".ope-zin").title = T.zoomIn;
  q(".ope-zout").title = T.zoomOut;
  var wsel = q(".ope-world");
  if (wsel) {
    q(".ope-w span").textContent = RU ? "Карта" : "Map";
    wsel.innerHTML = WORLDS.map(function (w) {
      var n = WORLD_NAMES[w] || [w, w];
      return '<option value="' + w + '">' + (RU ? n[0] : n[1]) + "</option>";
    }).join("");
    wsel.value = state.world;
    wsel.onchange = function () { load(wsel.value); };
  }
  var sel = q(".ope-filter");
  sel.innerHTML = '<option value="">' + T.filterAll + "</option>" +
    EVENTS.map(function (e) { return '<option value="' + e[0] + '">' + evName(e[0]) + "</option>"; }).join("");

  // legend: one chip per event (click = show only its points) + the two group markers
  var legend = q(".ope-legend");
  legend.innerHTML = EVENTS.map(function (e) {
    return '<button type="button" class="ope-chip" data-ev="' + e[0] + '">' + badge(EV[e[0]]) + evName(e[0]) + "</button>";
  }).join("") +
    '<span class="ope-chip ope-chip-note">' + badge(MIXED) + T.mixed + "</span>" +
    '<span class="ope-chip ope-chip-note">' + badge(ANY) + T.any + "</span>";
  legend.querySelectorAll("button.ope-chip").forEach(function (b) {
    b.onclick = function () { setFilter(state.filter === b.getAttribute("data-ev") ? "" : b.getAttribute("data-ev")); };
  });
  function setFilter(id) {
    state.filter = id;
    sel.value = id;
    legend.querySelectorAll("button.ope-chip").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-ev") === id); });
    draw();
  }

  // ---------------------------------------------------------------- data
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }
  function load(world) {
    state.world = world;
    state.toxic = null;
    state.sel = -1;
    Promise.all([getJSON(BASE + world + "_meta.json"), getJSON(BASE + world + "_points.json")]).then(function (r) {
      if (state.world !== world) return;
      state.meta = r[0];
      state.points = r[1].Points;
      img.onload = function () { fit(); draw(); };
      img.src = BASE + state.meta.image;
      panel();
      chips();
      // towns of the map's own toxic zones: the chemical attack strikes there (read-only layer)
      getJSON(BASE + world + "_toxic.json").then(function (d) { if (state.world === world) { state.toxic = d.Points || []; chips(); draw(); } }).catch(function () { });
    });
  }
  // legend and filter: only the events this map has points for (an empty event list = any event)
  function chips() {
    var has = {}, any = false;
    state.points.forEach(function (p) { if (!p.Events.length) any = true; p.Events.forEach(function (e) { has[e] = true; }); });
    if (state.toxic && state.toxic.length) has.GasAttack = true;
    legend.querySelectorAll("button.ope-chip").forEach(function (b) { b.style.display = any || has[b.getAttribute("data-ev")] ? "" : "none"; });
    Array.prototype.forEach.call(sel.options, function (o) { if (o.value) o.hidden = !(any || has[o.value]); });
    if (state.filter && !(any || has[state.filter])) setFilter("");
  }
  load(state.world);
  // point label in the page language: "Дишина — поле" -> "Dishina — field" (town from the map labels)
  var SUFFIX_EN = { "поле": "field", "дорога": "road", "ж/д": "railway", "берег": "coast" };
  function pname(p) {
    if (RU || !p.Name) return p.Name;
    var parts = p.Name.split(" — ");
    if (parts.length !== 2 || !SUFFIX_EN[parts[1]]) return p.Name;
    var town = parts[0];
    (state.meta.labels || []).forEach(function (l) { if (l.ru === parts[0]) town = l.en; });
    return town + " — " + SUFFIX_EN[parts[1]];
  }
  function nearestTown(x, z) {
    var best = null, bd = 1e12;
    (state.meta.labels || []).forEach(function (l) {
      if (l.type !== "Capital" && l.type !== "City" && l.type !== "Village") return;
      var d = (l.x - x) * (l.x - x) + (l.z - z) * (l.z - z);
      if (d < bd) { bd = d; best = l; }
    });
    return best ? (RU ? best.ru : best.en) : "";
  }

  // ---------------------------------------------------------------- view transform (world metres <-> screen)
  function mpp() { return state.meta.size / state.meta.px; }       // metres per image pixel
  function toScreen(x, z) {
    var ix = x / mpp(), iy = (state.meta.size - z) / mpp();
    return [state.tx + ix * state.s, state.ty + iy * state.s];
  }
  function toWorld(sx, sy) {   // cursor coordinates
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
    if (state.toxic && (!state.filter || state.filter === "GasAttack")) {
      var ge = EV.GasAttack, tr = state.filter ? 9 : 7;
      state.toxic.forEach(function (t) {
        var s = toScreen(t[0], t[1]);
        var g = el("g", { "class": "ope-tox" }, svg);
        el("title", {}, g).textContent = T.toxic + (nearestTown(t[0], t[1]) ? " — " + nearestTown(t[0], t[1]) : "");
        el("circle", { cx: s[0], cy: s[1], r: tr, fill: ge.color, stroke: "rgba(0,0,0,.6)", "stroke-width": 1, "fill-opacity": state.filter ? 1 : 0.85 }, g);
        el("use", { href: "#ope-i-gas", x: s[0] - tr * 0.66, y: s[1] - tr * 0.66, width: tr * 1.32, height: tr * 1.32, color: ink(ge.color) }, g);
      });
    }
    var n = 0;
    state.points.forEach(function (p, i) {
      if (!visible(p)) return;
      n++;
      var s = toScreen(p.X, p.Z);
      var k = kindOf(p), on = i === state.sel;
      var r = p.Radius * zoomM, B = 11;           // area radius, badge radius (px)
      var g = el("g", { "class": "ope-pt" + (on ? " sel" : ""), "data-i": i }, svg);
      el("title", {}, g).textContent = pname(p) + "\n" + ((p.Events || []).length ? p.Events.map(evName).join(", ") : T.any);
      if (r > B + 2) el("circle", { cx: s[0], cy: s[1], r: r, fill: k.color, "fill-opacity": 0.14, stroke: k.color, "stroke-opacity": 0.7, "stroke-width": on ? 2.5 : 1.5, "stroke-dasharray": "5 4" }, g);
      el("circle", { cx: s[0], cy: s[1], r: B, fill: k.color, stroke: on ? "#ffffff" : "rgba(0,0,0,.65)", "stroke-width": on ? 3 : 1.5, "class": "ope-badge" }, g);
      el("use", { href: "#ope-i-" + k.icon, x: s[0] - 7, y: s[1] - 7, width: 14, height: 14, color: ink(k.color) }, g);
      // zoomed in: a strip of the point's event icons under the badge
      var icons = [];
      if (!state.filter && zoomM > 0.18) (p.Events || []).forEach(function (id) { if (EV[id]) icons.push(EV[id]); });
      if (icons.length > 1) {
        var m = 8.5, x0 = s[0] - (icons.length - 1) * m;
        icons.forEach(function (e, j) {
          var cx = x0 + j * 2 * m, cy = s[1] + B + 11;
          el("circle", { cx: cx, cy: cy, r: 8, fill: e.color, stroke: "rgba(0,0,0,.65)", "stroke-width": 1 }, g);
          el("use", { href: "#ope-i-" + e.icon, x: cx - 5.5, y: cy - 5.5, width: 11, height: 11, color: ink(e.color) }, g);
        });
      }
      if (zoomM > 0.12 || on) {
        var t = el("text", { x: s[0] + B + 5, y: s[1] + 4, "class": "ope-ptl" }, g);
        t.textContent = pname(p);
      }
    });
    if (state.filter === "GasAttack" && state.toxic) n += state.toxic.length;
    q(".ope-count").textContent = n + " " + T.count;
  }

  // read-only card of the selected point
  function panel() {
    var p = state.points[state.sel];
    if (!p) { side.innerHTML = '<p class="ope-none">' + T.none + "</p>"; return; }
    var ids = p.Events || [];
    var list = ids.length ? ids.map(function (id) {
      return '<div class="ope-ev">' + (EV[id] ? badge(EV[id], "sm") : badge(CUSTOM, "sm")) + esc(evName(id)) + "</div>";
    }).join("") : '<div class="ope-ev">' + badge(ANY, "sm") + T.any + "</div>";
    side.innerHTML =
      '<div class="ope-pname">' + esc(pname(p)) + "</div>" +
      '<div class="ope-meta">X ' + Math.round(p.X) + " · Z " + Math.round(p.Z) + " · " + T.radius + " " + p.Radius + " " + T.m + "</div>" +
      '<div class="ope-note">' + T.area + "</div>" +
      '<div class="ope-evs"><div class="ope-evt">' + T.events + "</div>" + list + "</div>" +
      '<div class="ope-evt">' + T.sample + '</div><pre class="ope-sample"></pre>' +
      '<button type="button" class="btn btn-ghost ope-copy">' + T.copy + "</button>";
    var json = pointJSON(p);
    side.querySelector(".ope-sample").textContent = json;
    side.querySelector(".ope-copy").onclick = function () {
      var b = this;
      navigator.clipboard.writeText(json).then(function () {
        b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500);
      });
    };
  }
  // one entry of "Points" in spawnpoints.json
  function pointJSON(p) {
    return "{\n" +
      '    "Name": ' + JSON.stringify(pname(p)) + ",\n" +
      '    "X": ' + Math.round(p.X) + ",\n" +
      '    "Z": ' + Math.round(p.Z) + ",\n" +
      '    "Radius": ' + p.Radius + ",\n" +
      '    "Events": ' + evList(p.Events || []) + "\n}";
  }
  function evList(ids) {
    var q = ids.map(function (id) { return JSON.stringify(id); });
    if (q.length <= 2) return "[" + q.join(", ") + "]";
    return "[\n        " + q.join(",\n        ") + "\n    ]";
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  sel.onchange = function () { setFilter(this.value); };
  q(".ope-labels").onchange = function () { state.labels = this.checked; draw(); };
  q(".ope-zin").onclick = function () { zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1.5); };
  q(".ope-zout").onclick = function () { zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1 / 1.5); };

  // ---------------------------------------------------------------- mouse / touch
  var drag = null;      // map pan: {sx, sy, tx, ty, moved, pt}
  function local(e) { var r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  view.addEventListener("pointerdown", function (e) {
    if (!state.meta || e.target.closest(".ope-zoom")) return;
    var m = local(e);
    var g = e.target.closest ? e.target.closest(".ope-pt") : null;
    drag = { sx: m[0], sy: m[1], tx: state.tx, ty: state.ty, moved: false, pt: g ? +g.getAttribute("data-i") : -1 };
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener("pointermove", function (e) {
    if (!state.meta) return;
    var m = local(e);
    var w = toWorld(m[0], m[1]);
    q(".ope-coord").textContent = "X " + Math.round(w[0]) + "  Z " + Math.round(w[1]);
    if (!drag) return;
    if (Math.abs(m[0] - drag.sx) + Math.abs(m[1] - drag.sy) > 3) drag.moved = true;
    if (drag.moved) {
      state.tx = drag.tx + m[0] - drag.sx; state.moved = true;
      state.ty = drag.ty + m[1] - drag.sy;
      draw();
    }
  });
  function end() {
    if (drag && !drag.moved) { state.sel = drag.pt; panel(); draw(); }    // a click: select the point (or nothing)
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
