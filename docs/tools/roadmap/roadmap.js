// Roadmap tree: root -> stage (built / now / next / on hold) -> mod -> steps.
// Wide screens: the tree spreads sideways (the page scrolls; full screen turns it into a canvas you drag and zoom).
// Narrow screens: the same tree stacked top to bottom with guide lines.
// Edit DATA when the roadmap changes; the text lists on the page say the same in words.
(() => {
  "use strict";
  const host = document.querySelector("[data-roadmap]");
  if (!host) return;

  // Look & feel switches: set one to false to drop that touch.
  const STYLE = {
    covers: true,    // 1. mod pictures on the cards and in the details panel
    icons: true,     // 2. an icon per stage
    highlight: true, // 3. hovering a mod lights its branch from the root, the rest dims
    flow: true,      // 4. moving dashes on the "now" branch + "next up" on the nearest step
    grow: true,      // 5. branches grow from the trunk the first time the tree scrolls into view
    topo: true,      // 6. topographic map: contour lines, grid letters/numbers, HQ tag on the root
    banner: true,    // 7. the root as a banner: logo and the orange-red gradient
    ring: true,      // 8. a progress ring instead of a bar
    minimap: true,   // 9. a small map of the whole tree in full screen
    deeplink: true,  // 10. …/roadmap/#cabincraft opens that mod; "copy link" in the panel
  };

  const lang = document.documentElement.lang === "ru" ? "ru" : "en";
  const langRoot = document.body.dataset.langRoot || "./";
  const siteRoot = document.body.dataset.root || "./";
  const coverRoot = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, "")) || `${siteRoot}tools/roadmap/`;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const L = (x) => (x && typeof x === "object" ? x[lang] : x) || "";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const T = {
    en: {
      eyebrow: "Roadmap", updated: "Updated", st: { done: "Built", now: "In work", next: "Planned", hold: "On hold" },
      all: "All", expand: "Expand all", collapse: "Mods only", fit: "Fit", center: "Reset", full: "Full screen", exitFull: "Exit full screen",
      zoomIn: "Zoom in", zoomOut: "Zoom out", hint: "Ctrl + wheel to zoom · full screen to move around", hintFull: "Drag to move · Ctrl + wheel to zoom",
      steps: (d, n) => `${d} of ${n} steps done`,
      mods: (n) => `${n} mod${n === 1 ? "" : "s"}`, show: "Show steps", hide: "Hide steps", showMods: "Show mods", hideMods: "Hide mods",
      page: "Mod page", close: "Close", stepsTitle: "Steps", stage: "Stage", none: "Nothing here with this filter.",
      after: "After the first three mods are released", nodates: "No dates: a mod comes out once it is tested in game.",
      leaf: { done: "done", todo: "to do" }, nextUp: "Next up", copy: "Copy link", copied: "Link copied", map: "Tree map",
      view: "View", circle: "Circle", treeV: "Tree", hintCircle: "Drag to move · Ctrl + wheel to zoom · drag the ticked edge to turn · a picture shows the steps, a name the details", hintCircleFull: "Drag to move · wheel to zoom · drag the ticked edge to turn · double-click to get closer",
      more: "Details", home: "Show everything", closer: "Fly closer", rotL: "Turn left", rotR: "Turn right",
    },
    ru: {
      eyebrow: "Карта пути", updated: "Обновлено", st: { done: "Собрано", now: "В работе", next: "В планах", hold: "На паузе" },
      all: "Все", expand: "Раскрыть всё", collapse: "Только моды", fit: "Вписать", center: "Сброс", full: "Во весь экран", exitFull: "Выйти из полноэкранного режима",
      zoomIn: "Увеличить", zoomOut: "Уменьшить", hint: "Ctrl + колесо — масштаб · во весь экран поле можно двигать", hintFull: "Перетаскивайте поле · Ctrl + колесо — масштаб",
      steps: (d, n) => `Готово ${d} из ${n} шагов`,
      mods: (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "мод" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "мода" : "модов"}`,
      show: "Показать шаги", hide: "Скрыть шаги", showMods: "Показать моды", hideMods: "Скрыть моды",
      page: "Страница мода", close: "Закрыть", stepsTitle: "Шаги", stage: "Этап", none: "По этому фильтру ничего нет.",
      after: "После выпуска первых трёх модов", nodates: "Дат нет: мод выходит, когда проверен в игре.",
      leaf: { done: "готово", todo: "впереди" }, nextUp: "Следующий", copy: "Скопировать ссылку", copied: "Ссылка скопирована", map: "Схема дерева",
      view: "Вид", circle: "Круг", treeV: "Дерево", hintCircle: "Тяните поле · Ctrl + колесо — масштаб · край с делениями — поворот · картинка мода — шаги, название — подробности", hintCircleFull: "Тяните поле · колесо — масштаб · край с делениями — поворот · двойной щелчок — ближе",
      more: "Подробнее", home: "Показать всё", closer: "Приблизить", rotL: "Повернуть влево", rotR: "Повернуть вправо",
    },
  }[lang];

  const test = { s: "todo", t: { en: "Two-player test", ru: "Проверка на двух игроках" } };
  const built = { s: "done", t: { en: "Built", ru: "Собран" } };
  const DATA = {
    updated: { en: "20 December 2026", ru: "20 декабря 2026" },
    stages: [
      { id: "done", title: { en: "Built", ru: "Собрано" }, sub: { en: "Next for them: a two-player test", ru: "Впереди у них проверка на двух игроках" }, mods: [
        { id: "outpostevents", title: "OutpostEvents", desc: { en: "World events and loot", ru: "События на карте и добыча" }, page: "outpostevents", cover: "outpostevents", steps: [built, test] },
        { id: "outpostgroup", title: "OutpostGroup", desc: { en: "Groups, marks, leaderboard", ru: "Группы, метки, рейтинг" }, page: "outpostgroup", cover: "outpostgroup", steps: [built, test] },
        { id: "fortcraft", title: "FortCraft", desc: { en: "Palisade forts", ru: "Форты из частокола" }, page: "fortcraft", cover: "fortcraft", steps: [built, test] },
        { id: "homecraft", title: "HomeCraft", desc: { en: "Furniture, gardens, grill", ru: "Мебель, грядки, гриль" }, page: "homecraft", cover: "homecraft", steps: [built, test] },
      ] },
      { id: "now", title: { en: "Now", ru: "Сейчас" }, sub: { en: "What we are building", ru: "Чем заняты сейчас" }, mods: [
        { id: "cabincraft", title: "CabinCraft", desc: { en: "Towers, log cabins and garages", ru: "Вышки, срубы и гаражи" }, open: true, steps: [
          { s: "done", t: { en: "Roll-up gate", ru: "Рольставни" } },
          { s: "done", t: { en: "Marking snap", ru: "Магнит разметки" } },
          { s: "done", t: { en: "Window bars", ru: "Решётки на окна" } },
          { s: "done", t: { en: "Roof stakes", ru: "Колья на крышу" } },
          { s: "todo", t: { en: "Inner wall cladding", ru: "Обшивка стен внутри" } },
          { s: "todo", t: { en: "Code Lock support", ru: "Поддержка замков Code Lock" } },
          { s: "todo", t: { en: "Server settings", ru: "Настройки сервера" } },
          { s: "todo", t: { en: "Modular house", ru: "Модульный дом" } },
          { s: "todo", t: { en: "Fences with racks", ru: "Заборы со стеллажами" } },
          { s: "todo", t: { en: "House on water", ru: "Дом на воде" } },
        ] },
      ] },
      { id: "next", title: { en: "Next", ru: "Дальше" }, sub: { en: "In the plans", ru: "В планах" }, mods: [
        { id: "tapedeck", title: "TapeDeck", desc: { en: "Tape recorders and cassettes", ru: "Магнитофоны и кассеты" }, page: "tapedeck", cover: "tapedeck" },
        { id: "weatherfront", title: "Weatherfront", desc: { en: "Dangerous weather", ru: "Опасная погода" }, after: true },
        { id: "perimeter", title: "Perimeter", desc: { en: "An alarm around your base", ru: "Сигнализация вокруг базы" }, after: true },
        { id: "treehouses", title: { en: "Tree houses", ru: "Дома на дереве" }, desc: { en: "Houses up in the trees", ru: "Дома на деревьях" }, after: true },
      ] },
      { id: "hold", title: { en: "On hold", ru: "На паузе" }, sub: { en: "Paused for now", ru: "Пока отложено" }, mods: [
        { id: "convoykit", title: "ConvoyKit", desc: { en: "Vehicle armour", ru: "Броня на машины" } },
      ] },
    ],
  };
  DATA.stages.forEach((st) => { st.open = true; st.mods.forEach((m) => { m.open = !!m.open; m.cx = !!(m.steps && m.steps.length); }); });

  // icons: 24×24 strokes (Lucide shapes)
  const svg = (d, size = 16) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    done: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    now: '<path d="m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/>',
    next: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
    hold: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/><path d="m7.5 4.27 9 5.15"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  };
  const coverUrl = (m) => `${coverRoot}covers/${m.cover}.jpg`;

  // ---------------------------------------------------------------- state
  let filter = "all", scale = 1, panX = 0, panY = 0, placed = false, vertical = false, selected = null, rot = 0;
  let mode = "circle";
  try { mode = localStorage.getItem("rm-mode") === "tree" ? "tree" : "circle"; } catch (e) { /* private mode */ }
  const circleOn = () => mode === "circle" && !vertical;

  ["covers", "icons", "highlight", "flow", "topo", "banner", "ring"].forEach((k) => host.classList.toggle(`rmx-${k}`, STYLE[k]));
  host.innerHTML = `
    <div class="rm-bar">
      <div class="rm-filters" role="group" aria-label="${esc(T.eyebrow)}">
        ${["all", "done", "now", "next", "hold"].map((k) => `<button type="button" data-filter="${k}" aria-pressed="${k === "all"}">${k !== "all" ? `<i class="rm-dot" data-st="${k}"></i>` : ""}${esc(k === "all" ? T.all : T.st[k])}</button>`).join("")}
      </div>
      <div class="rm-actions">
        <div class="rm-modes" role="group" aria-label="${esc(T.view)}">
          <button type="button" data-mode="circle" aria-pressed="false">${svg('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>', 15)}${esc(T.circle)}</button>
          <button type="button" data-mode="tree" aria-pressed="false">${svg('<path d="M4 5h6M4 12h4M4 19h6M10 5v14M14 8h6M14 16h6M10 8h4M10 16h4"/>', 15)}${esc(T.treeV)}</button>
        </div>
        <button type="button" class="rm-btn" data-act="expand">${esc(T.expand)}</button>
        <button type="button" class="rm-btn" data-act="collapse">${esc(T.collapse)}</button>
        <button type="button" class="rm-btn rm-icon" data-act="full" aria-label="${esc(T.full)}" title="${esc(T.full)}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="rm-full-on" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path class="rm-full-off" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>
        </button>
      </div>
    </div>
    <div class="rm-view" tabindex="-1">
      <div class="rm-stage"><div class="rm-coords" aria-hidden="true"></div><svg class="rm-links" aria-hidden="true"></svg><div class="rm-tree"></div></div>
      <div class="rm-circ"><div class="rm-cin"><svg class="rm-links rm-clinks" viewBox="0 0 1100 1100" width="1100" height="1100" aria-hidden="true"></svg><div class="rm-cnodes"></div></div></div>
      ${STYLE.minimap ? `<div class="rm-mini" role="img" aria-label="${esc(T.map)}"><svg></svg></div>` : ""}
    </div>
    <div class="rm-foot">
      <span class="rm-hint">${esc(T.hint)}</span>
      <div class="rm-zoom">
        <button type="button" data-act="out" aria-label="${esc(T.zoomOut)}" title="${esc(T.zoomOut)}">−</button>
        <span class="rm-pct" aria-live="polite">100%</span>
        <button type="button" data-act="in" aria-label="${esc(T.zoomIn)}" title="${esc(T.zoomIn)}">+</button>
        <button type="button" data-act="rotl" aria-label="${esc(T.rotL)}" title="${esc(T.rotL)}">↺</button>
        <button type="button" data-act="rotr" aria-label="${esc(T.rotR)}" title="${esc(T.rotR)}">↻</button>
        <button type="button" data-act="fit">${esc(T.fit)}</button>
        <button type="button" data-act="center">${esc(T.center)}</button>
      </div>
    </div>
    <div class="rm-scrim" hidden></div>
    <aside class="rm-drawer" role="dialog" aria-modal="true" aria-labelledby="rm-d-title" hidden></aside>
    <div class="rm-toast" role="status" aria-live="polite"></div>`;
  const view = host.querySelector(".rm-view"), stage = host.querySelector(".rm-stage");
  const tree = host.querySelector(".rm-tree"), links = host.querySelector(".rm-links"), drawer = host.querySelector(".rm-drawer");
  const scrim = host.querySelector(".rm-scrim"), coords = host.querySelector(".rm-coords");
  const mini = host.querySelector(".rm-mini"), miniSvg = mini && mini.querySelector("svg");

  const name = (m) => L(m.title);
  const stepIcon = (s) => s === "done"
    ? `<i class="rm-ic done" aria-hidden="true"><svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></i>`
    : `<i class="rm-ic todo" aria-hidden="true"></i>`;
  const counts = () => {
    const c = { done: 0, now: 0, next: 0, hold: 0 };
    DATA.stages.forEach((st) => { c[st.id] += st.mods.length; });
    return c;
  };
  const nextIndex = (st, m) => (STYLE.flow && st.id === "now" && m.steps ? m.steps.findIndex((x) => x.s === "todo") : -1);
  function ring(done, n) {
    const r = 17, c = 2 * Math.PI * r;
    return `<span class="rm-ring" aria-hidden="true"><svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="${r}" class="rm-ring-bg"/>
      <circle cx="22" cy="22" r="${r}" class="rm-ring-fg" stroke-dasharray="${(c * done / n).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 22 22)"/></svg><b>${done}/${n}</b></span>`;
  }

  // ---------------------------------------------------------------- render
  function modNode(st, m) {
    const steps = m.steps || [];
    const done = steps.filter((x) => x.s === "done").length;
    const nx = nextIndex(st, m);
    const cover = STYLE.covers
      ? `<span class="rm-cover${m.cover ? "" : " is-empty"}" aria-hidden="true">${m.cover ? `<img src="${esc(coverUrl(m))}" alt="" loading="lazy" decoding="async">` : svg(ICON.box, 22)}</span>` : "";
    const progress = steps.length > 2
      ? (STYLE.ring ? "" : `<span class="rm-prog"><span class="rm-track"><span class="rm-fill" style="width:${Math.round(done / steps.length * 100)}%"></span></span><small>${esc(T.steps(done, steps.length))}</small></span>`) : "";
    return `<div class="rm-row rm-mrow" data-mod="${esc(m.id)}">
      <div class="rm-node rm-mod${selected === m.id ? " is-sel" : ""}" data-st="${st.id}" data-col="2" data-hl="${st.id}/${esc(m.id)}">
        <button type="button" class="rm-hit" data-open="${esc(m.id)}" aria-haspopup="dialog">
          ${cover}
          <span class="rm-mbody">
            <span class="rm-mhead"><span class="rm-badge" data-st="${st.id}"><i class="rm-dot" data-st="${st.id}"></i>${esc(T.st[st.id])}</span>
              ${steps.length > 2 && STYLE.ring ? ring(done, steps.length) : ""}</span>
            <b class="rm-mt">${esc(name(m))}</b>
            <span class="rm-md">${esc(L(m.desc))}</span>
            ${steps.length > 2 && STYLE.ring ? `<small class="rm-psum">${esc(T.steps(done, steps.length))}</small>` : progress}
            ${m.after ? `<span class="rm-after">${esc(T.after)}</span>` : ""}
          </span>
        </button>
        ${steps.length ? `<button type="button" class="rm-tog" data-tog="${esc(m.id)}" aria-expanded="${m.open}" aria-label="${esc(m.open ? T.hide : T.show)}: ${esc(name(m))}" title="${esc(m.open ? T.hide : T.show)}">${m.open ? "−" : "+"}</button>` : ""}
      </div>
      ${m.open && steps.length ? `<div class="rm-col rm-leaves">${steps.map((x, i) => `<div class="rm-leaf${i === nx ? " is-next" : ""}" data-s="${x.s}" data-col="3" data-hl="${st.id}/${esc(m.id)}/${i}">${stepIcon(x.s)}<span>${esc(L(x.t))}</span><span class="rm-sr">, ${esc(T.leaf[x.s])}</span>${i === nx ? `<em class="rm-next">${esc(T.nextUp)}</em>` : ""}</div>`).join("")}</div>` : ""}
    </div>`;
  }

  function render() {
    host.classList.toggle("is-circle", circleOn());
    host.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
    const full = host.classList.contains("is-full");
    host.querySelector(".rm-hint").textContent = circleOn() ? (full ? T.hintCircleFull : T.hintCircle) : full ? T.hintFull : T.hint;
    if (circleOn()) {
      tree.innerHTML = ""; links.innerHTML = ""; coords.innerHTML = ""; apply();
      renderCircle();
      if (!placed) { showAll(false); placed = true; } else cApply();
      return;
    }
    cnodes.innerHTML = ""; clinks.innerHTML = ""; orbit = [];
    const c = counts();
    const stages = DATA.stages.filter((st) => filter === "all" || st.id === filter);
    tree.innerHTML = `<div class="rm-rootrow">
      <div class="rm-node rm-root" data-col="0" data-hl="root">
        ${STYLE.banner ? `<img class="rm-logo" src="${esc(siteRoot)}logo.svg" alt="" width="44" height="44">` : ""}
        <div class="rm-rhead"><span class="rm-eyebrow">${esc(T.eyebrow)}</span><b class="rm-rt">OUTPOST</b></div>
        <span class="rm-rsum">${["done", "now", "next", "hold"].map((k) => `<span><i class="rm-dot" data-st="${k}"></i>${esc(T.st[k])} · ${c[k]}</span>`).join("")}</span>
        <span class="rm-rmeta">${esc(T.updated)}: ${esc(L(DATA.updated))}</span>
        ${STYLE.topo ? `<span class="rm-hq" aria-hidden="true">HQ · A1</span>` : ""}
      </div>
      <div class="rm-col rm-stages">${stages.length ? stages.map((st) => `<div class="rm-row rm-srow" data-st="${st.id}">
        <div class="rm-node rm-stagenode" data-st="${st.id}" data-col="1" data-hl="${st.id}">
          <span class="rm-shead">${STYLE.icons ? `<span class="rm-sicon">${svg(ICON[st.id], 18)}</span>` : ""}<span class="rm-count">${esc(T.mods(st.mods.length))}</span></span>
          <b class="rm-st">${esc(L(st.title))}</b>
          <span class="rm-ss">${esc(L(st.sub))}</span>
          <button type="button" class="rm-tog" data-stog="${st.id}" aria-expanded="${st.open}" aria-label="${esc(st.open ? T.hideMods : T.showMods)}: ${esc(L(st.title))}" title="${esc(st.open ? T.hideMods : T.showMods)}">${st.open ? "−" : "+"}</button>
        </div>
        ${st.open ? `<div class="rm-col rm-mods">${st.mods.map((m) => modNode(st, m)).join("")}</div>` : ""}
      </div>`).join("") : `<p class="rm-empty">${esc(T.none)}</p>`}</div>
    </div>`;
    requestAnimationFrame(() => { if (!placed) { center(); placed = true; } else apply(); drawLinks(); });
  }

  // branches in stage units: the trunk runs down from the root, curves fan out to mods and steps
  function drawLinks() {
    if (circleOn()) return;
    if (vertical) { links.innerHTML = ""; coords.innerHTML = ""; return; }
    const base = stage.getBoundingClientRect();
    const port = (el, side) => {
      const r = el.getBoundingClientRect();
      return { x: ((side === "r" ? r.right : r.left) - base.left) / scale, y: (r.top + r.height / 2 - base.top) / scale };
    };
    const path = (d, cls, hl) => `<path class="${cls}" data-hl="${hl}" d="${d}"/>`;
    const curve = (a, b) => { const dx = Math.max((b.x - a.x) * 0.5, 20); return `M${a.x} ${a.y}C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`; };
    const W = stage.offsetWidth, H = stage.offsetHeight;
    links.setAttribute("width", W); links.setAttribute("height", H);
    let d = "", flow = "";
    const root = tree.querySelector(".rm-root");
    const rr = root.getBoundingClientRect();
    const trunk = { x: (rr.left - base.left) / scale + 22, y: (rr.bottom - base.top) / scale };
    const elbow = (b) => { const r = 14; return `M${trunk.x} ${trunk.y}V${b.y - r}Q${trunk.x} ${b.y} ${trunk.x + r} ${b.y}H${b.x}`; };
    tree.querySelectorAll(".rm-srow").forEach((row) => {
      const sn = row.querySelector(".rm-stagenode"), st = row.dataset.st;
      const e = elbow(port(sn, "l"));
      d += path(e, `l1 s-${st}`, st);
      if (STYLE.flow && st === "now") flow += path(e, "flow", st);
      row.querySelectorAll(":scope > .rm-mods > .rm-mrow").forEach((mr) => {
        const mn = mr.querySelector(".rm-mod"), mid = mr.dataset.mod;
        const c2 = curve(port(sn, "r"), port(mn, "l"));
        d += path(c2, `l2 s-${st}`, `${st}/${mid}`);
        if (STYLE.flow && st === "now") flow += path(c2, "flow", `${st}/${mid}`);
        mr.querySelectorAll(".rm-leaf").forEach((lf) => {
          d += path(curve(port(mn, "r"), port(lf, "l")), `l3 s-${st}${lf.dataset.s === "todo" ? " todo" : ""}`, lf.dataset.hl);
        });
      });
    });
    links.innerHTML = d + flow;
    if (STYLE.topo) { // grid letters along the top, numbers down the left, every 120 px of the tree
      const step = 120, cols = Math.ceil(W / step), rows = Math.ceil(H / step);
      coords.innerHTML = Array.from({ length: cols }, (_, i) => `<span class="rm-cx" style="left:${i * step + step / 2}px">${String.fromCharCode(65 + (i % 26))}</span>`).join("")
        + Array.from({ length: rows }, (_, i) => `<span class="rm-cy" style="top:${i * step + step / 2}px">${i + 1}</span>`).join("");
      coords.style.width = `${W}px`; coords.style.height = `${H}px`;
    }
    drawMini();
  }

  // ---------------------------------------------------------------- minimap (full screen)
  let miniBox = null;
  function drawMini() {
    if (!mini) return;
    const base = stage.getBoundingClientRect(), W = stage.offsetWidth, H = stage.offsetHeight;
    miniSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let out = "";
    tree.querySelectorAll(".rm-node, .rm-leaf").forEach((n) => {
      const r = n.getBoundingClientRect(), st = (n.closest("[data-st]") || {}).dataset ? n.closest("[data-st]").dataset.st : "";
      out += `<rect class="mn${n.classList.contains("rm-root") ? " root" : ""}" data-st="${st || ""}" x="${(r.left - base.left) / scale}" y="${(r.top - base.top) / scale}" width="${r.width / scale}" height="${r.height / scale}" rx="${8}"/>`;
    });
    miniSvg.innerHTML = `${out}<rect class="mv" x="0" y="0" width="0" height="0" rx="10"/>`;
    miniBox = { W, H };
    miniView();
  }
  function miniView() {
    if (!mini || !miniBox) return;
    const v = miniSvg.querySelector(".mv");
    if (!v) return;
    v.setAttribute("x", -panX / scale); v.setAttribute("y", -panY / scale);
    v.setAttribute("width", view.clientWidth / scale); v.setAttribute("height", view.clientHeight / scale);
  }
  if (mini) {
    let mdrag = false;
    const goto = (e) => {
      const r = miniSvg.getBoundingClientRect(), k = Math.min(r.width / miniBox.W, r.height / miniBox.H);
      const ox = (r.width - miniBox.W * k) / 2, oy = (r.height - miniBox.H * k) / 2;
      const x = (e.clientX - r.left - ox) / k, y = (e.clientY - r.top - oy) / k;
      panX = view.clientWidth / 2 - x * scale; panY = view.clientHeight / 2 - y * scale; apply();
    };
    mini.addEventListener("pointerdown", (e) => { e.stopPropagation(); mdrag = true; mini.setPointerCapture(e.pointerId); goto(e); });
    mini.addEventListener("pointermove", (e) => { if (mdrag) goto(e); });
    mini.addEventListener("pointerup", () => { mdrag = false; });
  }

  // ---------------------------------------------------------------- highlight a branch
  function highlight(key) {
    if (!STYLE.highlight) return;
    host.classList.toggle("has-hl", !!key);
    if (!key) { host.querySelectorAll(".is-hl").forEach((n) => n.classList.remove("is-hl")); return; }
    const parts = key.split("/"), chain = new Set(["root"]);
    for (let i = 1; i <= parts.length; i++) chain.add(parts.slice(0, i).join("/"));
    host.querySelectorAll("[data-hl]").forEach((n) => {
      const k = n.dataset.hl;
      n.classList.toggle("is-hl", chain.has(k) || k.startsWith(`${key}/`));
    });
  }
  const HL = ".rm-mod, .rm-stagenode, .rm-cmod, .rm-clabel, .rm-cstage";
  view.addEventListener("pointerover", (e) => {
    if (gesture) return;
    const n = e.target.closest(HL);
    highlight(n && !vertical ? n.dataset.hl : null);
  });
  view.addEventListener("pointerleave", () => highlight(null));
  view.addEventListener("focusin", (e) => { const n = e.target.closest(HL); if (n && !vertical) highlight(n.dataset.hl); });
  view.addEventListener("focusout", () => highlight(null));

  // ---------------------------------------------------------------- circle: everything around OUTPOST
  // A 1100×1100 board: OUTPOST in the middle, stages on the inner orbit, mods on the outer one, each mod's steps as
  // segments around its picture. Drag the field to move it, Ctrl + wheel or two fingers to zoom, drag the ticked edge
  // (or hold Shift) to turn it. A click on a mod opens its card with the steps and flies to it.
  const circ = host.querySelector(".rm-circ"), cin = host.querySelector(".rm-cin");
  const clinks = host.querySelector(".rm-clinks"), cnodes = host.querySelector(".rm-cnodes");
  const BOX = 1100, C = BOX / 2, R1 = 190, R2 = 318, RS = 43, DIAL = 500;
  const f1 = (n) => Math.round(n * 10) / 10;
  const pol = (r, a, x0 = C, y0 = C) => [f1(x0 + r * Math.cos(a * Math.PI / 180)), f1(y0 + r * Math.sin(a * Math.PI / 180))];
  let orbit = [], geo = { mods: {}, stages: {}, all: { l: 0, t: 0, r: BOX, b: BOX } };
  let cs = 1, tx = 0, ty = 0, gesture = null, flight = 0, coast = 0, touched = false; // touched: the reader has moved the view
  const ptrs = new Map();
  const union = (a, b) => (a ? { l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) } : { ...b });

  function circleLayout(stages) { // angles in degrees from the top, clockwise; the mod with many steps gets more room
    const gap = stages.length > 1 ? 0.8 : 0, w = (m) => (m.steps && m.steps.length > 2 ? 1.6 : 1);
    const total = stages.reduce((s, st) => s + st.mods.reduce((x, m) => x + w(m), 0) + gap, 0) || 1;
    const unit = 360 / total;
    let u = 0;
    return stages.map((st) => {
      const mods = st.mods.map((m) => { const a = (u + w(m) / 2) * unit; u += w(m); return { m, a }; });
      u += gap;
      return { st, a: mods.reduce((s, x) => s + x.a, 0) / mods.length, mods };
    });
  }

  function renderCircle() {
    orbit = circleLayout(DATA.stages.filter((st) => filter === "all" || st.id === filter));
    const W = view.clientWidth;
    const chrome = host.querySelector(".rm-bar").offsetHeight + host.querySelector(".rm-foot").offsetHeight + 24; // the circle and its bars fit the screen
    circ.style.height = `${isFull() ? view.clientHeight : Math.floor(Math.min(W, Math.max(480, window.innerHeight - chrome)))}px`;
    let h = `<button type="button" class="rm-cn rm-core" data-act="home" data-hl="root" data-col="0" title="${esc(T.home)}">
      ${STYLE.banner ? `<img class="rm-logo" src="${esc(siteRoot)}logo.svg" alt="" width="54" height="54" draggable="false">` : ""}
      <span class="rm-eyebrow">${esc(T.eyebrow)}</span><b class="rm-rt">OUTPOST</b><small>${esc(T.updated)}: ${esc(L(DATA.updated))}</small></button>`;
    orbit.forEach(({ st, mods }) => {
      h += `<button type="button" class="rm-cn rm-cstage" data-cst="${st.id}" data-st="${st.id}" data-hl="${st.id}" data-col="1" title="${esc(T.closer)}">
        ${STYLE.icons ? `<span class="rm-sicon">${svg(ICON[st.id], 18)}</span>` : `<i class="rm-dot" data-st="${st.id}"></i>`}
        <span><b>${esc(L(st.title))}</b><small>${esc(T.mods(st.mods.length))}</small></span></button>`;
      mods.forEach(({ m }) => {
        const steps = m.steps || [], done = steps.filter((x) => x.s === "done").length, nx = nextIndex(st, m), id = esc(m.id);
        const pic = STYLE.covers && m.cover ? `<img src="${esc(coverUrl(m))}" alt="" loading="lazy" decoding="async" draggable="false">` : svg(ICON.box, 24);
        h += `<button type="button" class="rm-cn rm-cmod${selected === m.id ? " is-sel" : ""}${m.after ? " is-later" : ""}${m.cx ? " is-open" : ""}" data-st="${st.id}" data-hl="${st.id}/${id}" data-col="2" data-cx="${id}" data-cm="${id}" aria-expanded="${!!m.cx}" aria-label="${esc(name(m))}, ${esc(T.st[st.id])}${m.after ? `, ${esc(T.after)}` : ""}">${pic}</button>
          ${steps.length ? `<button type="button" class="rm-cn rm-ctog" data-st="${st.id}" data-cx="${id}" data-ct="${id}" data-col="2" aria-expanded="${!!m.cx}" aria-label="${esc(m.cx ? T.hide : T.show)}: ${esc(name(m))}" title="${esc(m.cx ? T.hide : T.show)}">${m.cx ? "−" : "+"}</button>` : ""}
          <div class="rm-clabel${m.cx && steps.length ? " is-open" : ""}" data-st="${st.id}" data-hl="${st.id}/${id}" data-col="2" data-cl="${id}">
            <button type="button" class="rm-chead" data-open="${id}" aria-haspopup="dialog" aria-label="${esc(name(m))}: ${esc(T.more)}">
              <b>${esc(name(m))}</b><span>${esc(L(m.desc))}</span>
              ${steps.length > 2 ? `<small>${esc(T.steps(done, steps.length))}</small>` : ""}
            </button>
          </div>
          ${m.cx ? steps.map((x, i) => `<div class="rm-leaf rm-cleaf${i === nx ? " is-next" : ""}" data-s="${x.s}" data-st="${st.id}" data-hl="${st.id}/${id}/${i}" data-lf="${id}" data-col="3">${stepIcon(x.s)}<span>${esc(L(x.t))}</span><span class="rm-sr">, ${esc(T.leaf[x.s])}</span>${i === nx ? `<em class="rm-next">${esc(T.nextUp)}</em>` : ""}</div>`).join("") : ""}`;
      });
    });
    cnodes.innerHTML = h;
    cnodes.querySelectorAll(".rm-clabel, .rm-cleaf").forEach((l) => { l.dataset.h = l.offsetHeight; l.dataset.w = l.offsetWidth; });
    place();
  }

  // labels only move up or down: each one that sits on another label or on a picture is nudged away until nothing touches
  function box(x) {
    const left = x.al === "r" ? x.x : x.al === "l" ? x.x - x.w : x.x - x.w / 2;
    const top = x.al === "t" ? x.y - x.h : x.al === "b" ? x.y : x.y - x.h / 2;
    return { l: left, r: left + x.w, t: top, b: top + x.h };
  }
  function unstack(labs, fixed) {
    const hit = (a, b, pad) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > -pad;
    for (let n = 0; n < 40; n++) {
      let moved = false;
      labs.forEach((a, i) => {
        const A = box(a), mid = (A.t + A.b) / 2;
        const others = labs.filter((_, k) => k !== i).map((x) => [box(x), 0.5]).concat(fixed.map((B) => [B, 1]));
        others.forEach(([B, part]) => { // another label gives way half the distance, a picture or a stage does not move
          if (!hit(A, B, 8)) return;
          const down = mid >= (B.t + B.b) / 2, shift = (down ? B.b + 8 - A.t : B.t - 8 - A.b) * part;
          a.y += shift; A.t += shift; A.b += shift; moved = true;
        });
      });
      if (!moved) break;
    }
    labs.forEach((x) => { x.el.style.left = `${x.x}px`; x.el.style.top = `${f1(x.y)}px`; });
  }

  function place() { // positions for the current turn of the circle
    if (!circleOn()) return;
    const base = -90 + rot, Rm = (R1 + R2) / 2;
    const at = (el, x, y) => { el.style.left = `${x}px`; el.style.top = `${y}px`; };
    let t = ""; // the ticked edge: drag it to turn the circle
    for (let d = 0; d < 360; d += 6) { const [x1, y1] = pol(d % 30 ? 538 : 528, base + d), [x2, y2] = pol(546, base + d); t += `M${x1} ${y1}L${x2} ${y2}`; }
    let deco = `<g class="rm-orbits"><circle cx="${C}" cy="${C}" r="${R1}"/><circle cx="${C}" cy="${C}" r="${R2}"/></g>
      <circle class="dial" cx="${C}" cy="${C}" r="537"/><path class="ticks" d="${t}"/>`;
    if (STYLE.topo) { const [x1, y1] = pol(522, base), [x2, y2] = pol(510, base - 1.8), [x3, y3] = pol(510, base + 1.8); deco += `<path class="north" d="M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}Z"/>`; }
    let lines = "", flow = "", segs = "";
    const labs = [], fixed = [], sq = (x, y, w, h) => { const b = { l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 }; fixed.push(b); return b; };
    const gm = {}, gs = {};
    at(cnodes.querySelector(".rm-core"), C, C);
    orbit.forEach(({ st, a, mods }) => {
      const sa = base + a, [sx, sy] = pol(R1, sa);
      const sn = cnodes.querySelector(`.rm-cstage[data-st="${st.id}"]`);
      at(sn, sx, sy);
      gs[st.id] = { box: sq(sx, sy, sn.offsetWidth, sn.offsetHeight), mods: mods.map((x) => x.m.id) };
      const l1 = `M${C} ${C}L${sx} ${sy}`;
      lines += `<path class="l1 s-${st.id}" data-hl="${st.id}" d="${l1}"/>`;
      if (STYLE.flow && st.id === "now") flow += `<path class="flow" data-hl="${st.id}" d="${l1}"/>`;
      mods.forEach(({ m, a: a0 }) => {
        const ma = base + a0, [mx, my] = pol(R2, ma), [c1x, c1y] = pol(Rm, sa), [c2x, c2y] = pol(Rm, ma);
        const key = `${st.id}/${m.id}`, l2 = `M${sx} ${sy}C${c1x} ${c1y} ${c2x} ${c2y} ${mx} ${my}`;
        lines += `<path class="l2 s-${st.id}" data-hl="${esc(key)}" d="${l2}"/>`;
        if (STYLE.flow && st.id === "now") flow += `<path class="flow" data-hl="${esc(key)}" d="${l2}"/>`;
        at(cnodes.querySelector(`[data-cm="${CSS.escape(m.id)}"]`), mx, my);
        const lab = cnodes.querySelector(`[data-cl="${CSS.escape(m.id)}"]`), cos = Math.cos(ma * Math.PI / 180), sin = Math.sin(ma * Math.PI / 180);
        const leaves = [...cnodes.querySelectorAll(`[data-lf="${CSS.escape(m.id)}"]`)];
        const al = leaves.length || Math.abs(cos) >= 0.34 ? (cos >= 0 ? "r" : "l") : (sin < 0 ? "t" : "b");
        lab.dataset.al = al;
        const lw = +lab.dataset.w || 172, lh = +lab.dataset.h || 60, LG = 10, BR = 58; // label size, gap between leaves, branch length
        const leafW = leaves.reduce((w, el) => Math.max(w, +el.dataset.w || 0), 0), leafH = leaves.reduce((h, el) => h + (+el.dataset.h || 30), 0) + LG * Math.max(0, leaves.length - 1);
        const L0 = { el: lab, al, id: m.id, lw, lh, leaves, leafH, side: cos >= 0 ? 1 : -1, h: Math.max(lh, leafH), w: lw + (leaves.length ? BR + leafW : 0),
          x: mx + (al === "r" ? 58 : al === "l" ? -58 : 0), y: my + (al === "t" ? -56 : al === "b" ? 56 : 0), st: st.id, key };
        labs.push(L0);
        gm[m.id] = { pic: sq(mx, my, 2 * RS + 6, 2 * RS + 6), lab: L0 };
        const steps = m.steps || [], nx = nextIndex(st, m);
        if (!steps.length) { segs += `<circle class="seg none" cx="${mx}" cy="${my}" r="${RS}"/>`; return; }
        const span = 360 / steps.length, gap = steps.length > 1 ? Math.min(12, span * 0.3) : 0;
        steps.forEach((x, i) => { // one segment per step, clockwise from the top of the picture
          const a1 = -90 + i * span + gap / 2, a2 = a1 + span - gap;
          const [x1, y1] = pol(RS, a1, mx, my), [x2, y2] = pol(RS, a2, mx, my);
          segs += `<path class="seg ${x.s}${i === nx ? " next" : ""} s-${st.id}" data-hl="${esc(key)}/${i}" d="M${x1} ${y1}A${RS} ${RS} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2}"><title>${esc(L(x.t))}: ${esc(i === nx ? T.nextUp : T.leaf[x.s])}</title></path>`;
        });
      });
    });
    unstack(labs, fixed);
    let branches = "";
    labs.forEach((x) => { // the +/− sits on the outer edge of the label; branches run from there to each step
      const tg = cnodes.querySelector(`[data-ct="${CSS.escape(x.id)}"]`);
      const ex = x.al === "r" ? x.x + x.lw : x.al === "l" ? x.x - x.lw : x.x + x.side * x.lw / 2;
      const ey = x.al === "t" ? x.y - x.lh / 2 : x.al === "b" ? x.y + x.lh / 2 : x.y;
      if (tg) at(tg, f1(ex), f1(ey));
      let yy = x.y - x.leafH / 2;
      x.leaves.forEach((el) => {
        const h = +el.dataset.h || 30, ly = yy + h / 2, lx = ex + x.side * 58;
        el.dataset.al = x.side > 0 ? "r" : "l";
        at(el, f1(lx), f1(ly));
        const dx = 30 * x.side;
        branches += `<path class="l3 s-${x.st}${el.dataset.s === "todo" ? " todo" : ""}" data-hl="${el.dataset.hl}" d="M${f1(ex)} ${f1(ey)}C${f1(ex + dx)} ${f1(ey)} ${f1(lx - dx)} ${f1(ly)} ${f1(lx)} ${f1(ly)}"/>`;
        yy += h + 10;
      });
    });
    let all = { l: C - 110, t: C - 110, r: C + 110, b: C + 110 }; // everything drawn, without the empty ring of the dial
    Object.keys(gm).forEach((id) => { gm[id].box = union(gm[id].pic, box(gm[id].lab)); all = union(all, gm[id].box); });
    Object.keys(gs).forEach((id) => { all = union(all, gs[id].box); gs[id].box = gs[id].mods.reduce((b, mid) => union(b, gm[mid].box), gs[id].box); });
    geo = { mods: gm, stages: gs, all };
    clinks.innerHTML = deco + lines + flow + branches + segs;
  }

  // ---- moving and zooming the circle
  const fitScale = () => Math.min(circ.clientWidth, circ.clientHeight) / BOX;
  function cApply() {
    cin.style.transform = `translate(${f1(tx)}px, ${f1(ty)}px) scale(${cs})`;
    pct.textContent = `${Math.round(cs / fitScale() * 100)}%`;
  }
  function flyTo(s, x, y, animate = true) {
    const id = ++flight;
    if (!animate || reduced) { cs = s; tx = x; ty = y; cApply(); return; }
    const from = [cs, tx, ty], t0 = performance.now();
    const step = (t) => {
      if (id !== flight) return;
      const p = Math.min(1, (t - t0) / 550), e = 1 - Math.pow(1 - p, 3);
      cs = from[0] + (s - from[0]) * e; tx = from[1] + (x - from[1]) * e; ty = from[2] + (y - from[2]) * e; cApply();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function fitRect(b, maxS, animate, pad = 28) {
    const W = circ.clientWidth, H = circ.clientHeight, k = fitScale();
    const s = Math.max(k * 0.4, Math.min(maxS, (W - 2 * pad) / (b.r - b.l), (H - 2 * pad) / (b.b - b.t)));
    flyTo(s, W / 2 - (b.l + b.r) / 2 * s, H / 2 - (b.t + b.b) / 2 * s, animate);
  }
  const showAll = (animate) => fitRect(geo.all, fitScale(), animate, 4);
  function zoomBy(f, px, py) {
    flight++; touched = true;
    const k = fitScale(), ns = Math.min(k * 4, Math.max(k * 0.4, cs * f));
    tx = px - (px - tx) * (ns / cs); ty = py - (py - ty) * (ns / cs); cs = ns; cApply();
  }
  function focusMod(id) { const g = geo.mods[id]; if (g) fitRect(g.box, fitScale() * 1.6, true, 40); }
  function focusStage(id) { touched = true; const g = geo.stages[id]; if (g) fitRect(g.box, fitScale() * 1.5, true, 30); }
  function spinTo(target) { // turn smoothly
    if (reduced) { rot = target; place(); return; }
    cancelAnimationFrame(coast);
    const from = rot, d = target - from, t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - p, 3); rot = from + d * e; place(); if (p < 1) coast = requestAnimationFrame(step); };
    coast = requestAnimationFrame(step);
  }
  function toggleCard(id, open) {
    const f = findMod(id);
    if (!f) return;
    f.m.cx = open === undefined ? !f.m.cx : open; touched = true;
    render();
    if (f.m.cx) focusMod(id);
    requestAnimationFrame(() => { const el = cnodes.querySelector(`[data-ct="${CSS.escape(id)}"]`) || cnodes.querySelector(`.rm-cmod[data-cx="${CSS.escape(id)}"]`); if (el) el.focus({ preventScroll: true }); });
  }

  const local = (e) => { const r = circ.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const boardAt = (e) => { const [x, y] = local(e); return [(x - tx) / cs, (y - ty) / cs]; };
  const onDial = (e) => { const [x, y] = boardAt(e), d = Math.hypot(x - C, y - C); return d > DIAL && d < 580; };
  let pending = null, swallow = false;
  function startGesture(e, p) {
    if (ptrs.size === 2) { // two fingers: zoom around the point between them
      const [a, b] = [...ptrs.values()];
      gesture = { t: "pinch", d0: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s0: cs, m0: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], x0: tx, y0: ty };
    } else if (p.turn) gesture = { t: "turn", a0: p.a0, r0: rot, last: rot, lt: performance.now(), v: 0 };
    else gesture = { t: "pan", sx: p.cx, sy: p.cy, x0: tx, y0: ty };
    try { circ.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    view.classList.add("is-drag"); circ.classList.toggle("is-turn", gesture.t === "turn"); highlight(null);
  }
  circ.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    flight++; cancelAnimationFrame(coast); touched = true;
    ptrs.set(e.pointerId, local(e));
    const [bx, by] = boardAt(e);
    pending = { id: e.pointerId, cx: e.clientX, cy: e.clientY, turn: e.shiftKey || onDial(e), a0: Math.atan2(by - C, bx - C) };
    if (ptrs.size === 2) { pending = null; swallow = true; startGesture(e, {}); }
    else if (!e.target.closest("button, a")) e.preventDefault(); // no text selection while dragging the field
  });
  circ.addEventListener("pointermove", (e) => {
    if (!gesture && !pending) { circ.classList.toggle("dial-hot", onDial(e) || e.shiftKey); return; }
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, local(e));
    if (pending && !gesture) { // a click stays a click until the pointer travels a few pixels
      if (Math.hypot(e.clientX - pending.cx, e.clientY - pending.cy) < 5) return;
      swallow = true; startGesture(e, pending); pending = null;
    }
    if (!gesture) return;
    if (gesture.t === "pan") { tx = gesture.x0 + e.clientX - gesture.sx; ty = gesture.y0 + e.clientY - gesture.sy; cApply(); }
    else if (gesture.t === "pinch" && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], k = fitScale(), g = gesture;
      const s = Math.min(k * 4, Math.max(k * 0.4, g.s0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / g.d0)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      tx = m[0] - (g.m0[0] - g.x0) / g.s0 * s; ty = m[1] - (g.m0[1] - g.y0) / g.s0 * s; cs = s; cApply();
    } else if (gesture.t === "turn") {
      const [x, y] = boardAt(e), now = performance.now();
      rot = gesture.r0 + (Math.atan2(y - C, x - C) - gesture.a0) * 180 / Math.PI;
      let d = rot - gesture.last; d -= Math.round(d / 360) * 360;
      if (now > gesture.lt) gesture.v = 0.6 * (d / (now - gesture.lt)) + 0.4 * gesture.v;
      gesture.last = rot; gesture.lt = now;
      place();
    }
  });
  const endGesture = (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId); pending = null;
    const g = gesture;
    if (ptrs.size === 1 && g) { const [p] = [...ptrs.values()], r = circ.getBoundingClientRect(); gesture = { t: "pan", sx: p[0] + r.left, sy: p[1] + r.top, x0: tx, y0: ty }; return; }
    gesture = null; view.classList.remove("is-drag"); circ.classList.remove("is-turn");
    if (g && g.t === "turn" && !reduced && Math.abs(g.v) > 0.04 && performance.now() - g.lt < 80) { // let it spin on and slow down
      let v = g.v, t0 = performance.now();
      const step = (t) => { const dt = t - t0; t0 = t; rot += v * dt; v *= Math.pow(0.95, dt / 16); place(); if (Math.abs(v) > 0.008) coast = requestAnimationFrame(step); };
      coast = requestAnimationFrame(step);
    }
    setTimeout(() => { swallow = false; }, 0); // the click right after a drag is ignored, the next one counts
  };
  circ.addEventListener("pointerup", endGesture);
  circ.addEventListener("pointercancel", endGesture);
  circ.addEventListener("lostpointercapture", endGesture);
  circ.addEventListener("click", (e) => { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } }, true);
  circ.addEventListener("dragstart", (e) => e.preventDefault());
  circ.addEventListener("pointerleave", () => { if (!gesture) circ.classList.remove("dial-hot"); });
  circ.addEventListener("dblclick", (e) => { if (e.target.closest("button, a")) return; const [x, y] = local(e); zoomBy(1.6, x, y); });

  // ---------------------------------------------------------------- pan & zoom
  const pct = host.querySelector(".rm-pct");
  const isFull = () => host.classList.contains("is-full");
  function apply() {
    if (circleOn()) { stage.style.transform = ""; view.style.height = ""; return; }
    if (!vertical && !isFull()) panY = 0; // on the page the canvas grows with the tree, the page scrolls
    stage.style.transform = vertical ? "" : `translate(${panX}px, ${panY}px) scale(${scale})`;
    view.style.height = vertical || isFull() ? "" : `${Math.ceil(stage.offsetHeight * scale)}px`;
    pct.textContent = `${Math.round(scale * 100)}%`;
    miniView();
  }
  function zoomAt(next, cx, cy) {
    next = Math.min(1.6, Math.max(0.35, next));
    panX = cx - (cx - panX) * (next / scale);
    panY = cy - (cy - panY) * (next / scale);
    scale = next;
    apply();
  }
  function center() { // full width of the tree at up to 100%, from the top
    if (vertical) return;
    const vw = view.clientWidth, w = stage.offsetWidth;
    scale = Math.max(0.35, Math.min(1, (vw - 4) / w));
    panX = isFull() ? Math.max(0, Math.round((vw - w * scale) / 2)) : 0;
    panY = 0;
    apply();
  }
  function fit() { // the whole tree on screen (full screen); on the page the same as reset
    if (vertical) return;
    if (!isFull()) { center(); return; }
    const vw = view.clientWidth, vh = view.clientHeight, w = stage.offsetWidth, h = stage.offsetHeight;
    scale = Math.max(0.35, Math.min(1, (vw - 16) / w, (vh - 16) / h));
    panX = Math.round((vw - w * scale) / 2);
    panY = Math.round((vh - h * scale) / 2);
    apply();
  }

  let drag = null;
  view.addEventListener("pointerdown", (e) => {
    if (vertical || circleOn() || e.button !== 0 || e.target.closest("button, a, .rm-mini")) return;
    drag = { x: e.clientX - panX, y: e.clientY - panY, id: e.pointerId };
    view.setPointerCapture(e.pointerId);
    view.classList.add("is-drag");
  });
  view.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    panX = e.clientX - drag.x; if (isFull()) panY = e.clientY - drag.y; apply();
  });
  const endDrag = () => { drag = null; view.classList.remove("is-drag"); };
  view.addEventListener("pointerup", endDrag);
  view.addEventListener("pointercancel", endDrag);
  view.addEventListener("wheel", (e) => {
    if (circleOn()) { // on the page Ctrl + wheel zooms (the wheel itself scrolls the page); in full screen the wheel zooms
      if (!(e.ctrlKey || e.metaKey) && !isFull()) return;
      e.preventDefault();
      const [x, y] = local(e); zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, x, y); return;
    }
    if (vertical || !(e.ctrlKey || e.metaKey)) return; // plain wheel scrolls the page
    e.preventDefault();
    const r = view.getBoundingClientRect();
    zoomAt(scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  view.addEventListener("keydown", (e) => {
    if (vertical) return;
    const step = 60, k = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (circleOn()) {
      const W = circ.clientWidth / 2, H = circ.clientHeight / 2;
      if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(1.15, W, H); }
      else if (e.key === "-") { e.preventDefault(); zoomBy(1 / 1.15, W, H); }
      else if (e.key === "0") { e.preventDefault(); showAll(true); }
      else if (k && e.target === view) {
        e.preventDefault(); flight++;
        if (e.shiftKey && k[0]) { rot += k[0] > 0 ? -10 : 10; place(); } else { tx += k[0]; ty += k[1]; cApply(); }
      }
      return;
    }
    if (k && e.target === view) { e.preventDefault(); panX += k[0]; panY += k[1]; apply(); }
  });

  // ---------------------------------------------------------------- drawer
  function findMod(id) {
    for (const st of DATA.stages) for (const m of st.mods) if (m.id === id) return { st, m };
    return null;
  }
  const toastEl = host.querySelector(".rm-toast");
  function toast(text) {
    toastEl.textContent = text; toastEl.classList.add("on");
    clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove("on"), 1800);
  }
  let opener = null;
  function openDrawer(id, from) {
    const f = findMod(id);
    if (!f) return;
    const { st, m } = f, steps = m.steps || [], nx = nextIndex(st, m);
    selected = id; opener = from || null;
    drawer.innerHTML = `
      ${STYLE.covers && m.cover ? `<div class="rm-dcover"><img src="${esc(coverUrl(m))}" alt=""></div>` : ""}
      <div class="rm-dh"><div><span class="rm-eyebrow" data-st="${st.id}">${esc(T.stage)}: ${esc(L(st.title))}</span>
        <h3 id="rm-d-title">${esc(name(m))}</h3></div>
        <button type="button" class="rm-x" data-act="close" aria-label="${esc(T.close)}">×</button></div>
      <div class="rm-db">
        <span class="rm-badge" data-st="${st.id}"><i class="rm-dot" data-st="${st.id}"></i>${esc(T.st[st.id])}</span>
        <p>${esc(L(m.desc))}.</p>
        ${m.after ? `<p class="rm-after">${esc(T.after)}</p>` : ""}
        ${st.id === "done" ? `<p class="rm-muted">${esc(L(st.sub))}.</p>` : ""}
        ${steps.length ? `<h4>${esc(T.stepsTitle)}${steps.length > 2 ? ` · ${esc(T.steps(steps.filter((x) => x.s === "done").length, steps.length))}` : ""}</h4>
          <ul class="rm-dsteps">${steps.map((x, i) => `<li data-s="${x.s}"${i === nx ? ' class="is-next"' : ""}>${stepIcon(x.s)}<span>${esc(L(x.t))}</span><small>${esc(i === nx ? T.nextUp : T.leaf[x.s])}</small></li>`).join("")}</ul>` : ""}
        <p class="rm-muted">${esc(T.nodates)}</p>
        <div class="rm-dact">
          ${m.page ? `<a class="btn" href="${esc(langRoot)}mods/${esc(m.page)}/">${esc(T.page)} →</a>` : ""}
          ${STYLE.deeplink ? `<button type="button" class="rm-btn" data-act="copy">${svg(ICON.link, 14)}${esc(T.copy)}</button>` : ""}
        </div>
      </div>`;
    drawer.hidden = false; scrim.hidden = false;
    host.classList.add("has-drawer");
    host.querySelectorAll(".rm-mod, .rm-cmod").forEach((n) => n.classList.toggle("is-sel", (n.dataset.cm || n.querySelector("[data-open]").dataset.open) === id));
    if (STYLE.deeplink && location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
    drawer.querySelector(".rm-x").focus();
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.hidden = true; scrim.hidden = true;
    host.classList.remove("has-drawer");
    host.querySelectorAll(".rm-mod.is-sel, .rm-cmod.is-sel").forEach((n) => n.classList.remove("is-sel"));
    if (STYLE.deeplink && selected && location.hash === `#${selected}`) history.replaceState(null, "", location.pathname + location.search);
    selected = null;
    if (opener && document.contains(opener)) opener.focus();
  }

  // ---------------------------------------------------------------- controls
  function setFull(on) {
    host.classList.toggle("is-full", on);
    document.documentElement.classList.toggle("rm-lock", on);
    const b = host.querySelector('[data-act="full"]');
    b.setAttribute("aria-label", on ? T.exitFull : T.full); b.title = on ? T.exitFull : T.full;
    host.querySelector(".rm-hint").textContent = on ? T.hintFull : T.hint;
    layout(); placed = false; render();
  }
  scrim.addEventListener("click", closeDrawer);
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !host.contains(b)) return;
    if (b.dataset.filter) {
      filter = b.dataset.filter;
      host.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      closeDrawer(); placed = false; render(); return;
    }
    if (b.dataset.mode) {
      mode = b.dataset.mode; try { localStorage.setItem("rm-mode", mode); } catch (err) { /* private mode */ }
      closeDrawer(); placed = false; render(); return;
    }
    if (b.dataset.open) { openDrawer(b.dataset.open, b); return; }
    if (b.dataset.cx) { toggleCard(b.dataset.cx); return; }
    if (b.dataset.cst) { focusStage(b.dataset.cst); return; }
    if (b.dataset.tog) { const f = findMod(b.dataset.tog); f.m.open = !f.m.open; render(); refocus(`[data-tog="${CSS.escape(b.dataset.tog)}"]`); return; }
    if (b.dataset.stog) { const st = DATA.stages.find((x) => x.id === b.dataset.stog); st.open = !st.open; render(); refocus(`[data-stog="${st.id}"]`); return; }
    const act = b.dataset.act;
    if (circleOn() && (act === "expand" || act === "collapse")) {
      DATA.stages.forEach((st) => st.mods.forEach((m) => { m.cx = act === "expand" && !!(m.steps && m.steps.length); }));
      render(); showAll(true); return;
    }
    if (circleOn() && ["in", "out", "fit", "center", "home", "rotl", "rotr"].includes(act)) {
      const W = circ.clientWidth / 2, H = circ.clientHeight / 2;
      if (act === "in") zoomBy(1.15, W, H);
      else if (act === "out") zoomBy(1 / 1.15, W, H);
      else if (act === "fit") showAll(true);
      else if (act === "rotl" || act === "rotr") spinTo(rot + (act === "rotl" ? -30 : 30));
      else { spinTo(0); setTimeout(() => showAll(true), reduced ? 0 : 520); }
      return;
    }
    if (act === "expand") { DATA.stages.forEach((st) => { st.open = true; st.mods.forEach((m) => { m.open = !!(m.steps && m.steps.length); }); }); render(); }
    else if (act === "collapse") { DATA.stages.forEach((st) => { st.open = true; st.mods.forEach((m) => { m.open = false; }); }); placed = false; render(); }
    else if (act === "in") { const r = view.getBoundingClientRect(); zoomAt(scale * 1.15, r.width / 2, r.height / 2); }
    else if (act === "out") { const r = view.getBoundingClientRect(); zoomAt(scale / 1.15, r.width / 2, r.height / 2); }
    else if (act === "fit") fit();
    else if (act === "center") center();
    else if (act === "full") setFull(!host.classList.contains("is-full"));
    else if (act === "close") closeDrawer();
    else if (act === "copy") {
      const url = `${location.origin}${location.pathname}#${selected}`;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast(T.copied), () => { window.prompt(T.copy, url); });
    }
  });
  function refocus(sel) { requestAnimationFrame(() => { const el = tree.querySelector(sel); if (el) el.focus(); }); }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!drawer.hidden) closeDrawer();
    else if (host.classList.contains("is-full")) setFull(false);
  });

  // stacked layout when the tree has no room to spread sideways
  function layout() {
    const v = host.clientWidth < 720 && !host.classList.contains("is-full");
    if (v !== vertical) { vertical = v; host.classList.toggle("is-v", v); apply(); }
  }
  let rz;
  new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { const was = vertical; layout(); if (was !== vertical) placed = false; render(); }, 80); }).observe(host);

  window.addEventListener("resize", () => { if (circleOn()) { clearTimeout(rz); rz = setTimeout(() => { placed = false; render(); }, 80); } });

  // a mod named in the address (#cabincraft) opens on load
  function fromHash() {
    if (!STYLE.deeplink) return;
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && findMod(id) && selected !== id) {
      host.scrollIntoView({ block: "start" });
      requestAnimationFrame(() => openDrawer(id, view.querySelector(`[data-open="${CSS.escape(id)}"]`)));
    }
  }
  window.addEventListener("hashchange", fromHash);

  // branches grow out of the trunk once, when the tree first comes into view
  if (STYLE.grow && !reduced && "IntersectionObserver" in window && !location.hash) {
    host.classList.add("rm-pre");
    const io = new IntersectionObserver((es) => {
      if (!es.some((x) => x.isIntersecting)) return;
      io.disconnect();
      host.classList.remove("rm-pre"); host.classList.add("rm-grow");
      setTimeout(() => { host.classList.remove("rm-grow"); drawLinks(); }, 1600); // re-measure once the nodes have settled
    }, { threshold: 0, rootMargin: "0px 0px -15% 0px" }); // the top of the tree is on screen (the block can be taller than the screen)
    io.observe(host);
  }

  layout();
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (circleOn()) { if (!touched) placed = false; render(); return; } drawLinks(); if (!vertical) center(); });
  setTimeout(fromHash, 120);
})();
