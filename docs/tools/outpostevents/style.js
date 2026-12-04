/* OutpostEvents — radio panel constructor (wiki). Mirrors the in-game panel (OPE_RadioHUD): a 1080p layout
   scaled to the preview. Outputs the "RadioTheme" part of config.json. */
(function () {
  "use strict";
  var root = document.getElementById("ope-style");
  if (!root) return;
  var RU = (document.documentElement.lang || "en").indexOf("ru") === 0;

  var DEF = {
    Title: "РАДИОПЕРЕХВАТ", ChannelFormat: "%1 МГц", BearingLabel: "Пеленг", Position: "top-left",
    OffsetX: 40, OffsetY: 40, Width: 640, TextSize: 19, TitleSize: 15,
    AccentColor: "#FF5A22", TextColor: "#E9E9E9", BackgroundColor: "#0B0B0DED", DotColor: "#E3262C",
    TypeSpeed: 40, ShowClock: 1, ShowWave: 1
  };
  var PRESETS = [
    [RU ? "Стандарт" : "Default", {}],
    [RU ? "Армейский" : "Military", { Title: "ПЕРЕХВАТ · ШТАБ", AccentColor: "#9BC53D", DotColor: "#9BC53D", BackgroundColor: "#141A10E6", TextColor: "#E4EBD8" }],
    [RU ? "Минимал" : "Minimal", { Title: "", ChannelFormat: "", AccentColor: "#FFFFFF", DotColor: "#FFFFFF", BackgroundColor: "#00000099", ShowWave: 0, ShowClock: 0, Width: 520 }],
    [RU ? "Снизу по центру" : "Bottom centre", { Position: "bottom-center", OffsetY: 120, AccentColor: "#4FB3FF", DotColor: "#4FB3FF", BackgroundColor: "#0A1420E6" }],
    [RU ? "Крупный справа" : "Large, right", { Position: "top-right", Width: 760, TextSize: 23, TitleSize: 18, AccentColor: "#FFC23A", DotColor: "#FF4040" }]
  ];
  var MSG = RU ? ["Борт C-130, отказ двигателей, теряем высоту...", "Падаем в районе: ~1.2 км к северу от Гвоздно", "Груз на борту — военный"]
               : ["C-130, engine failure, losing altitude...", "Going down near: ~1.2 km north of Gvozdno", "Military cargo on board"];
  var t = {
    general: RU ? "Стиль объявлений" : "Announcement style",
    style: RU ? "Стиль" : "Style", radio: RU ? "Радиоперехват" : "Radio intercept", vanilla: RU ? "Стандартное уведомление DayZ" : "Standard DayZ notification",
    bearing: RU ? "Показывать пеленг (расстояние и направление)" : "Show bearing (distance and direction)",
    time: RU ? "Сколько висит на экране, сек" : "Time on screen, s", vtitle: RU ? "Заголовок уведомления" : "Notification title",
    texts: RU ? "Тексты" : "Texts", title: RU ? "Заголовок" : "Title", channel: RU ? "Частота (%1 — число)" : "Frequency (%1 — number)",
    blabel: RU ? "Подпись пеленга" : "Bearing label", place: RU ? "Положение" : "Placement", pos: RU ? "Угол экрана" : "Screen corner",
    ox: RU ? "Отступ X" : "Offset X", oy: RU ? "Отступ Y" : "Offset Y", width: RU ? "Ширина" : "Width",
    tsize: RU ? "Размер текста" : "Text size", hsize: RU ? "Размер заголовка" : "Title size", colors: RU ? "Цвета" : "Colours",
    accent: RU ? "Акцент" : "Accent", text: RU ? "Текст" : "Text", bg: RU ? "Фон" : "Background", alpha: RU ? "Прозрачность фона" : "Background opacity",
    dot: RU ? "Точка «в эфире»" : "On-air dot", anim: RU ? "Анимация" : "Animation", speed: RU ? "Скорость печати, симв/сек (0 — сразу)" : "Typing speed, chars/s (0 — instant)",
    clock: RU ? "Часы" : "Clock", wave: RU ? "Волна" : "Waveform", replay: RU ? "Повторить" : "Replay",
    out: RU ? "Вставьте в config.json (замените эти поля):" : "Paste into config.json (replace these fields):",
    copy: RU ? "Скопировать" : "Copy", copied: RU ? "Скопировано" : "Copied", reset: RU ? "Сбросить" : "Reset",
    presets: RU ? "Готовые варианты" : "Presets"
  };
  var POS = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"];
  var POSN = RU ? ["Слева сверху", "Сверху по центру", "Справа сверху", "Слева снизу", "Снизу по центру", "Справа снизу"]
                : ["Top left", "Top centre", "Top right", "Bottom left", "Bottom centre", "Bottom right"];

  var th = Object.assign({}, DEF);
  var gen = { NotifyStyle: "radio", NotifyBearing: 1, NotifyTimeSec: 12, NotifyTitle: "OUTPOST" };

  function inp(key, label, type, attrs) {
    return '<label>' + label + '<input data-k="' + key + '" type="' + type + '"' + (attrs || "") + "></label>";
  }
  root.innerHTML =
    '<div class="ops-presets"></div>' +
    '<div class="ops-grid"><form class="ops-form" onsubmit="return false">' +
    '<div class="ops-h">' + t.general + "</div>" +
    '<label>' + t.style + '<select data-g="NotifyStyle"><option value="radio">' + t.radio + '</option><option value="vanilla">' + t.vanilla + "</option></select></label>" +
    '<label class="ops-chk"><input type="checkbox" data-g="NotifyBearing"> ' + t.bearing + "</label>" +
    '<label>' + t.time + '<input data-g="NotifyTimeSec" type="number" min="3" max="60"></label>' +
    '<label class="ops-van">' + t.vtitle + '<input data-g="NotifyTitle" type="text"></label>' +
    '<div class="ops-radio">' +
    '<div class="ops-h">' + t.texts + "</div>" +
    inp("Title", t.title, "text") + inp("ChannelFormat", t.channel, "text") + inp("BearingLabel", t.blabel, "text") +
    '<div class="ops-h">' + t.place + "</div>" +
    '<label>' + t.pos + '<select data-k="Position">' + POS.map(function (p, i) { return '<option value="' + p + '">' + POSN[i] + "</option>"; }).join("") + "</select></label>" +
    '<div class="ops-row">' + inp("OffsetX", t.ox, "number", ' min="0" max="900"') + inp("OffsetY", t.oy, "number", ' min="0" max="600"') + "</div>" +
    inp("Width", t.width + ' <span class="ops-v" data-v="Width"></span>', "range", ' min="320" max="1600" step="10"') +
    '<div class="ops-row">' + inp("TextSize", t.tsize, "number", ' min="10" max="40"') + inp("TitleSize", t.hsize, "number", ' min="8" max="40"') + "</div>" +
    '<div class="ops-h">' + t.colors + "</div>" +
    '<div class="ops-row">' + inp("AccentColor", t.accent, "color") + inp("TextColor", t.text, "color") + "</div>" +
    '<div class="ops-row">' + '<label>' + t.bg + '<input data-c="BackgroundColor" type="color"></label>' + inp("DotColor", t.dot, "color") + "</div>" +
    '<label>' + t.alpha + ' <span class="ops-v" data-v="alpha"></span><input data-a="1" type="range" min="0" max="255"></label>' +
    '<div class="ops-h">' + t.anim + "</div>" +
    inp("TypeSpeed", t.speed, "number", ' min="0" max="400"') +
    '<div class="ops-row"><label class="ops-chk"><input type="checkbox" data-k="ShowClock"> ' + t.clock + '</label><label class="ops-chk"><input type="checkbox" data-k="ShowWave"> ' + t.wave + "</label></div>" +
    "</div>" +
    '<div class="ops-row"><button type="button" class="btn btn-ghost ops-replay">' + t.replay + '</button><button type="button" class="btn btn-ghost ops-reset">' + t.reset + "</button></div>" +
    '</form><div><div class="ops-screen"></div>' +
    '<p class="ope-help">' + t.out + '</p><textarea class="ope-json" readonly spellcheck="false"></textarea>' +
    '<p><button type="button" class="btn ops-copy">' + t.copy + "</button></p></div></div>";

  function q(s) { return root.querySelector(s); }
  var screen = q(".ops-screen");
  q(".ops-presets").innerHTML = "<span class='ope-help'>" + t.presets + ":</span>";
  PRESETS.forEach(function (p) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-ghost";
    b.textContent = p[0];
    b.onclick = function () { th = Object.assign({}, DEF, p[1]); gen.NotifyStyle = "radio"; fill(); render(true); };
    q(".ops-presets").appendChild(b);
  });

  function hex6(c) { return (c || "#FFFFFF").slice(0, 7); }
  function alphaOf(c) { return c && c.length >= 9 ? parseInt(c.slice(7, 9), 16) : 255; }
  function rgba(c) {
    var h = (c || "#FFFFFF").replace("#", "");
    var a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return "rgba(" + parseInt(h.slice(0, 2), 16) + "," + parseInt(h.slice(2, 4), 16) + "," + parseInt(h.slice(4, 6), 16) + "," + a.toFixed(3) + ")";
  }
  function fill() {
    root.querySelectorAll("[data-k]").forEach(function (e) {
      var k = e.getAttribute("data-k");
      if (e.type === "checkbox") e.checked = !!th[k];
      else if (e.type === "color") e.value = hex6(th[k]).toLowerCase();
      else e.value = th[k];
    });
    q("[data-c]").value = hex6(th.BackgroundColor).toLowerCase();
    q("[data-a]").value = alphaOf(th.BackgroundColor);
    root.querySelectorAll("[data-g]").forEach(function (e) {
      var k = e.getAttribute("data-g");
      if (e.type === "checkbox") e.checked = !!gen[k]; else e.value = gen[k];
    });
  }
  function read() {
    root.querySelectorAll("[data-k]").forEach(function (e) {
      var k = e.getAttribute("data-k");
      if (e.type === "checkbox") th[k] = e.checked ? 1 : 0;
      else if (e.type === "number" || e.type === "range") th[k] = +e.value;
      else if (e.type === "color") th[k] = e.value.toUpperCase();
      else th[k] = e.value;
    });
    var a = (+q("[data-a]").value).toString(16).toUpperCase();
    if (a.length < 2) a = "0" + a;
    th.BackgroundColor = q("[data-c]").value.toUpperCase() + a;
    root.querySelectorAll("[data-g]").forEach(function (e) {
      var k = e.getAttribute("data-g");
      gen[k] = e.type === "checkbox" ? (e.checked ? 1 : 0) : (e.type === "number" ? +e.value : e.value);
    });
  }

  var typing = null;
  function render(restart) {
    var W = screen.clientWidth, k = W / 1920;
    q(".ops-radio").style.display = gen.NotifyStyle === "radio" ? "" : "none";
    q(".ops-van").style.display = gen.NotifyStyle === "vanilla" ? "" : "none";
    root.querySelectorAll("[data-v]").forEach(function (e) {
      var v = e.getAttribute("data-v");
      e.textContent = v === "alpha" ? Math.round(alphaOf(th.BackgroundColor) / 2.55) + "%" : th[v];
    });
    screen.innerHTML = "";
    var lines = MSG.slice();
    if (gen.NotifyBearing) lines.push((th.BearingLabel || "") + ": 1.4 " + (RU ? "км, СВ" : "km, NE"));
    if (gen.NotifyStyle === "vanilla") {
      var toast = document.createElement("div");
      toast.className = "ops-toast";
      var b = document.createElement("b");
      b.textContent = gen.NotifyTitle;
      toast.appendChild(b);
      toast.appendChild(document.createTextNode(MSG.join(" ")));
      screen.appendChild(toast);
      output();
      return;
    }
    var p = document.createElement("div");
    p.className = "ops-panel";
    var w = Math.max(320, Math.min(1600, th.Width));
    p.style.width = w * k + "px";
    p.style.background = rgba(th.BackgroundColor);
    p.style.borderColor = rgba(hex6(th.AccentColor) + "AA");
    p.style.color = rgba(th.TextColor);
    p.style.fontSize = th.TextSize * k + "px";
    var pos = th.Position || "top-left";
    var ox = th.OffsetX * k, oy = th.OffsetY * k;
    if (pos.indexOf("left") >= 0) p.style.left = ox + "px";
    else if (pos.indexOf("right") >= 0) p.style.right = ox + "px";
    else { p.style.left = "50%"; p.style.transform = "translateX(-50%)"; }
    if (pos.indexOf("top") === 0) p.style.top = oy + "px"; else p.style.bottom = oy + "px";

    var head = document.createElement("div");
    head.className = "ops-head";
    head.style.fontSize = th.TitleSize * k + "px";
    head.style.color = rgba(th.AccentColor);
    if (th.Title || th.ChannelFormat) {
      var dot = document.createElement("span");
      dot.className = "ops-dot";
      dot.style.background = rgba(th.DotColor);
      head.appendChild(dot);
      var ht = document.createElement("span");
      var parts = [];
      if (th.Title) parts.push(th.Title);
      if (th.ChannelFormat) parts.push(th.ChannelFormat.replace("%1", "97.5"));
      ht.textContent = parts.join("  ·  ");
      head.appendChild(ht);
    }
    if (th.ShowClock) {
      var clk = document.createElement("span");
      clk.className = "ops-clock";
      clk.textContent = "13:00";
      head.appendChild(clk);
    }
    p.appendChild(head);
    var sep = document.createElement("div");
    sep.className = "ops-sep";
    sep.style.background = rgba(hex6(th.AccentColor) + "AA");
    p.appendChild(sep);
    var box = document.createElement("div");
    box.className = "ops-lines";
    var spans = lines.map(function () {
      var d = document.createElement("div");
      d.className = "ops-line";
      var m = document.createElement("span");
      m.style.color = rgba(th.AccentColor);
      m.textContent = "> ";
      var tx = document.createElement("span");
      d.appendChild(m); d.appendChild(tx);
      box.appendChild(d);
      return tx;
    });
    p.appendChild(box);
    if (th.ShowWave) {
      var wave = document.createElement("div");
      wave.className = "ops-wave";
      wave.style.fontSize = 19 * k + "px";
      for (var i = 0; i < 24; i++) {
        var bar = document.createElement("i");
        bar.style.background = rgba(th.AccentColor);
        bar.style.height = (20 + Math.random() * 60) + "%";
        wave.appendChild(bar);
      }
      p.appendChild(wave);
    }
    screen.appendChild(p);
    type(spans, lines, restart);
    output();
  }
  var typed = 1e9;
  function type(spans, lines, restart) {
    if (typing) clearInterval(typing);
    var total = lines.join("").length;
    if (restart) typed = 0;
    function show() {
      var left = typed;
      spans.forEach(function (s, i) {
        var n = Math.max(0, Math.min(lines[i].length, left));
        s.textContent = lines[i].slice(0, n) + (n < lines[i].length && left >= 0 && left < lines[i].length ? "_" : "");
        left -= lines[i].length;
      });
    }
    if (!th.TypeSpeed) { typed = total; show(); return; }
    show();
    typing = setInterval(function () {
      typed += Math.max(1, Math.round(th.TypeSpeed / 20));
      show();
      if (typed >= total) clearInterval(typing);
    }, 50);
  }
  function output() {
    var o = {};
    o.NotifyStyle = gen.NotifyStyle;
    o.NotifyBearing = gen.NotifyBearing;
    o.NotifyTimeSec = gen.NotifyTimeSec;
    if (gen.NotifyStyle === "vanilla") o.NotifyTitle = gen.NotifyTitle;
    o.RadioTheme = th;
    var s = JSON.stringify(o, null, 4);
    q(".ope-json").value = s.slice(1, -1).replace(/^\n/, "").replace(/\n$/, "").replace(/^ {4}/gm, "");
  }
  root.addEventListener("input", function () { read(); render(false); });
  root.addEventListener("change", function () { read(); render(false); });
  q(".ops-replay").onclick = function () { render(true); };
  q(".ops-reset").onclick = function () { th = Object.assign({}, DEF); gen = { NotifyStyle: "radio", NotifyBearing: 1, NotifyTimeSec: 12, NotifyTitle: "OUTPOST" }; fill(); render(true); };
  q(".ops-copy").onclick = function () {
    var b = this;
    navigator.clipboard.writeText(q(".ope-json").value).then(function () { b.textContent = t.copied; setTimeout(function () { b.textContent = t.copy; }, 1500); });
  };
  window.addEventListener("resize", function () { render(false); });
  fill();
  render(true);
})();
