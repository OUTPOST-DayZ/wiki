// Roadmap tree: root -> stage (built / now / next / on hold) -> mod -> steps.
// Wide screens: a canvas you drag and zoom, branches drawn as curves.
// Narrow screens: the same tree stacked top to bottom with guide lines.
// Edit the DATA below when the roadmap changes; the text lists on the page say the same in words.
(() => {
  "use strict";
  const host = document.querySelector("[data-roadmap]");
  if (!host) return;
  const lang = document.documentElement.lang === "ru" ? "ru" : "en";
  const langRoot = document.body.dataset.langRoot || "./";
  const L = (x) => (x && typeof x === "object" ? x[lang] : x) || "";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const T = {
    en: {
      eyebrow: "Roadmap", updated: "Updated", st: { done: "Built", now: "In work", next: "Planned", hold: "On hold" },
      all: "All", expand: "Expand all", collapse: "Mods only", fit: "Fit", center: "Reset", full: "Full screen", exitFull: "Exit full screen",
      zoomIn: "Zoom in", zoomOut: "Zoom out", hint: "Drag to move · Ctrl + wheel to zoom", steps: (d, n) => `${d} of ${n} steps done`,
      mods: (n) => `${n} mod${n === 1 ? "" : "s"}`, show: "Show steps", hide: "Hide steps", showMods: "Show mods", hideMods: "Hide mods",
      page: "Mod page", close: "Close", stepsTitle: "Steps", stage: "Stage", none: "Nothing here with this filter.",
      after: "After the first three mods are released", nodates: "No dates: a mod comes out once it is tested in game.",
      leaf: { done: "done", todo: "to do" },
    },
    ru: {
      eyebrow: "Карта пути", updated: "Обновлено", st: { done: "Собрано", now: "В работе", next: "В планах", hold: "На паузе" },
      all: "Все", expand: "Раскрыть всё", collapse: "Только моды", fit: "Вписать", center: "Сброс", full: "Во весь экран", exitFull: "Выйти из полноэкранного режима",
      zoomIn: "Увеличить", zoomOut: "Уменьшить", hint: "Перетаскивайте поле · Ctrl + колесо — масштаб", steps: (d, n) => `Готово ${d} из ${n} шагов`,
      mods: (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "мод" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "мода" : "модов"}`,
      show: "Показать шаги", hide: "Скрыть шаги", showMods: "Показать моды", hideMods: "Скрыть моды",
      page: "Страница мода", close: "Закрыть", stepsTitle: "Шаги", stage: "Этап", none: "По этому фильтру ничего нет.",
      after: "После выпуска первых трёх модов", nodates: "Дат нет: мод выходит, когда проверен в игре.",
      leaf: { done: "готово", todo: "впереди" },
    },
  }[lang];

  const test = { s: "todo", t: { en: "Two-player test", ru: "Проверка на двух игроках" } };
  const built = { s: "done", t: { en: "Built", ru: "Собран" } };
  const DATA = {
    updated: { en: "20 December 2026", ru: "20 декабря 2026" },
    stages: [
      { id: "done", title: { en: "Built", ru: "Собрано" }, sub: { en: "Next for them: a two-player test", ru: "Впереди у них проверка на двух игроках" }, mods: [
        { id: "outpostevents", title: "OutpostEvents", desc: { en: "World events and loot", ru: "События на карте и добыча" }, page: "outpostevents", steps: [built, test] },
        { id: "outpostgroup", title: "OutpostGroup", desc: { en: "Groups, marks, leaderboard", ru: "Группы, метки, рейтинг" }, page: "outpostgroup", steps: [built, test] },
        { id: "fortcraft", title: "FortCraft", desc: { en: "Palisade forts", ru: "Форты из частокола" }, page: "fortcraft", steps: [built, test] },
        { id: "homecraft", title: "HomeCraft", desc: { en: "Furniture, gardens, grill", ru: "Мебель, грядки, гриль" }, page: "homecraft", steps: [built, test] },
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
        { id: "tapedeck", title: "TapeDeck", desc: { en: "Tape recorders and cassettes", ru: "Магнитофоны и кассеты" }, page: "tapedeck" },
        { id: "weatherfront", title: "Weatherfront", desc: { en: "Dangerous weather", ru: "Опасная погода" }, after: true },
        { id: "perimeter", title: "Perimeter", desc: { en: "An alarm around your base", ru: "Сигнализация вокруг базы" }, after: true },
        { id: "treehouses", title: { en: "Tree houses", ru: "Дома на дереве" }, desc: { en: "Houses up in the trees", ru: "Дома на деревьях" }, after: true },
      ] },
      { id: "hold", title: { en: "On hold", ru: "На паузе" }, sub: { en: "Paused for now", ru: "Пока отложено" }, mods: [
        { id: "convoykit", title: "ConvoyKit", desc: { en: "Vehicle armour", ru: "Броня на машины" } },
      ] },
    ],
  };
  DATA.stages.forEach((st) => { st.open = true; st.mods.forEach((m) => { m.open = !!m.open; }); });

  // ---------------------------------------------------------------- state
  let filter = "all", scale = 1, panX = 0, panY = 0, placed = false, vertical = false, selected = null;

  host.innerHTML = `
    <div class="rm-bar">
      <div class="rm-filters" role="group" aria-label="${esc(T.eyebrow)}">
        ${["all", "done", "now", "next", "hold"].map((k) => `<button type="button" data-filter="${k}" aria-pressed="${k === "all"}">${k !== "all" ? `<i class="rm-dot" data-st="${k}"></i>` : ""}${esc(k === "all" ? T.all : T.st[k])}</button>`).join("")}
      </div>
      <div class="rm-actions">
        <button type="button" class="rm-btn" data-act="expand">${esc(T.expand)}</button>
        <button type="button" class="rm-btn" data-act="collapse">${esc(T.collapse)}</button>
        <button type="button" class="rm-btn rm-icon" data-act="full" aria-label="${esc(T.full)}" title="${esc(T.full)}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="rm-full-on" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path class="rm-full-off" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>
        </button>
      </div>
    </div>
    <div class="rm-view" tabindex="-1">
      <div class="rm-stage"><svg class="rm-links" aria-hidden="true"></svg><div class="rm-tree"></div></div>
    </div>
    <div class="rm-foot">
      <span class="rm-hint">${esc(T.hint)}</span>
      <div class="rm-zoom">
        <button type="button" data-act="out" aria-label="${esc(T.zoomOut)}" title="${esc(T.zoomOut)}">−</button>
        <span class="rm-pct" aria-live="polite">100%</span>
        <button type="button" data-act="in" aria-label="${esc(T.zoomIn)}" title="${esc(T.zoomIn)}">+</button>
        <button type="button" data-act="fit">${esc(T.fit)}</button>
        <button type="button" data-act="center">${esc(T.center)}</button>
      </div>
    </div>
    <div class="rm-scrim" data-act="close" hidden></div>
    <aside class="rm-drawer" role="dialog" aria-modal="true" aria-labelledby="rm-d-title" hidden></aside>`;
  const view = host.querySelector(".rm-view"), stage = host.querySelector(".rm-stage");
  const tree = host.querySelector(".rm-tree"), links = host.querySelector(".rm-links"), drawer = host.querySelector(".rm-drawer");
  const scrim = host.querySelector(".rm-scrim");

  const name = (m) => L(m.title);
  const stepIcon = (s) => s === "done"
    ? `<i class="rm-ic done" aria-hidden="true"><svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></i>`
    : `<i class="rm-ic todo" aria-hidden="true"></i>`;
  const counts = () => {
    const c = { done: 0, now: 0, next: 0, hold: 0 };
    DATA.stages.forEach((st) => { c[st.id] += st.mods.length; });
    return c;
  };

  // ---------------------------------------------------------------- render
  function modNode(st, m) {
    const steps = m.steps || [];
    const done = steps.filter((x) => x.s === "done").length;
    const tog = steps.length > 0;
    return `<div class="rm-row rm-mrow">
      <div class="rm-node rm-mod${selected === m.id ? " is-sel" : ""}" data-st="${st.id}">
        <button type="button" class="rm-hit" data-open="${esc(m.id)}" aria-haspopup="dialog">
          <span class="rm-badge" data-st="${st.id}"><i class="rm-dot" data-st="${st.id}"></i>${esc(T.st[st.id])}</span>
          <b class="rm-mt">${esc(name(m))}</b>
          <span class="rm-md">${esc(L(m.desc))}</span>
          ${steps.length > 2 ? `<span class="rm-prog"><span class="rm-track"><span class="rm-fill" style="width:${Math.round(done / steps.length * 100)}%"></span></span><small>${esc(T.steps(done, steps.length))}</small></span>` : ""}
          ${m.after ? `<span class="rm-after">${esc(T.after)}</span>` : ""}
        </button>
        ${tog ? `<button type="button" class="rm-tog" data-tog="${esc(m.id)}" aria-expanded="${m.open}" aria-label="${esc(m.open ? T.hide : T.show)}: ${esc(name(m))}" title="${esc(m.open ? T.hide : T.show)}">${m.open ? "−" : "+"}</button>` : ""}
      </div>
      ${m.open && steps.length ? `<div class="rm-col rm-leaves">${steps.map((x) => `<div class="rm-leaf" data-s="${x.s}">${stepIcon(x.s)}<span>${esc(L(x.t))}</span><span class="rm-sr">, ${esc(T.leaf[x.s])}</span></div>`).join("")}</div>` : ""}
    </div>`;
  }

  function render() {
    const c = counts();
    const stages = DATA.stages.filter((st) => filter === "all" || st.id === filter);
    tree.innerHTML = `<div class="rm-rootrow">
      <div class="rm-node rm-root">
        <span class="rm-eyebrow">${esc(T.eyebrow)}</span>
        <b class="rm-rt">OUTPOST</b>
        <span class="rm-rsum">${["done", "now", "next", "hold"].map((k) => `<span><i class="rm-dot" data-st="${k}"></i>${esc(T.st[k])} · ${c[k]}</span>`).join("")}</span>
        <span class="rm-rmeta">${esc(T.updated)}: ${esc(L(DATA.updated))}</span>
      </div>
      <div class="rm-col rm-stages">${stages.length ? stages.map((st) => `<div class="rm-row rm-srow" data-st="${st.id}">
        <div class="rm-node rm-stagenode" data-st="${st.id}">
          <span class="rm-count">${esc(T.mods(st.mods.length))}</span>
          <b class="rm-st">${esc(L(st.title))}</b>
          <span class="rm-ss">${esc(L(st.sub))}</span>
          <button type="button" class="rm-tog" data-stog="${st.id}" aria-expanded="${st.open}" aria-label="${esc(st.open ? T.hideMods : T.showMods)}: ${esc(L(st.title))}" title="${esc(st.open ? T.hideMods : T.showMods)}">${st.open ? "−" : "+"}</button>
        </div>
        ${st.open ? `<div class="rm-col rm-mods">${st.mods.map((m) => modNode(st, m)).join("")}</div>` : ""}
      </div>`).join("") : `<p class="rm-empty">${esc(T.none)}</p>`}</div>
    </div>`;
    requestAnimationFrame(() => { if (!placed) { center(); placed = true; } else apply(); drawLinks(); });
  }

  // curves from each node's right edge to its children's left edges, in stage units
  function drawLinks() {
    if (vertical) { links.innerHTML = ""; return; }
    const base = stage.getBoundingClientRect();
    const port = (el, side) => {
      const r = el.getBoundingClientRect();
      return { x: ((side === "r" ? r.right : r.left) - base.left) / scale, y: (r.top + r.height / 2 - base.top) / scale };
    };
    const curve = (a, b, cls) => {
      const dx = Math.max((b.x - a.x) * 0.5, 20);
      return `<path class="${cls}" d="M${a.x} ${a.y}C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}"/>`;
    };
    links.setAttribute("width", stage.offsetWidth);
    links.setAttribute("height", stage.offsetHeight);
    let d = "";
    const root = tree.querySelector(".rm-root");
    const rr = root.getBoundingClientRect();
    const trunk = { x: (rr.left - base.left) / scale + 22, y: (rr.bottom - base.top) / scale };
    const elbow = (b, cls) => { // down the spine, then a rounded turn into the stage
      const r = 14;
      return `<path class="${cls}" d="M${trunk.x} ${trunk.y}V${b.y - r}Q${trunk.x} ${b.y} ${trunk.x + r} ${b.y}H${b.x}"/>`;
    };
    tree.querySelectorAll(".rm-srow").forEach((row) => {
      const sn = row.querySelector(".rm-stagenode"), st = row.dataset.st;
      d += elbow(port(sn, "l"), `l1 s-${st}`);
      row.querySelectorAll(":scope > .rm-mods > .rm-mrow").forEach((mr) => {
        const mn = mr.querySelector(".rm-mod");
        d += curve(port(sn, "r"), port(mn, "l"), `l2 s-${st}`);
        mr.querySelectorAll(".rm-leaf").forEach((lf) => { d += curve(port(mn, "r"), port(lf, "l"), `l3 s-${st}${lf.dataset.s === "todo" ? " todo" : ""}`); });
      });
    });
    links.innerHTML = d;
  }

  // ---------------------------------------------------------------- pan & zoom
  const pct = host.querySelector(".rm-pct");
  const isFull = () => host.classList.contains("is-full");
  function apply() {
    if (!vertical && !isFull()) panY = 0; // on the page the canvas grows with the tree, the page scrolls
    stage.style.transform = vertical ? "" : `translate(${panX}px, ${panY}px) scale(${scale})`;
    view.style.height = vertical || isFull() ? "" : `${Math.ceil(stage.offsetHeight * scale)}px`;
    pct.textContent = `${Math.round(scale * 100)}%`;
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
    if (vertical || e.button !== 0 || e.target.closest("button, a")) return;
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
    if (vertical || !(e.ctrlKey || e.metaKey)) return; // plain wheel scrolls the page
    e.preventDefault();
    const r = view.getBoundingClientRect();
    zoomAt(scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  view.addEventListener("keydown", (e) => {
    if (vertical) return;
    const step = 60, k = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (k && e.target === view) { e.preventDefault(); panX += k[0]; panY += k[1]; apply(); }
  });

  // ---------------------------------------------------------------- drawer
  function findMod(id) {
    for (const st of DATA.stages) for (const m of st.mods) if (m.id === id) return { st, m };
    return null;
  }
  let opener = null;
  function openDrawer(id, from) {
    const f = findMod(id);
    if (!f) return;
    const { st, m } = f, steps = m.steps || [];
    selected = id; opener = from || null;
    drawer.innerHTML = `
      <div class="rm-dh"><div><span class="rm-eyebrow" data-st="${st.id}">${esc(T.stage)}: ${esc(L(st.title))}</span>
        <h3 id="rm-d-title">${esc(name(m))}</h3></div>
        <button type="button" class="rm-x" data-act="close" aria-label="${esc(T.close)}">×</button></div>
      <div class="rm-db">
        <span class="rm-badge" data-st="${st.id}"><i class="rm-dot" data-st="${st.id}"></i>${esc(T.st[st.id])}</span>
        <p>${esc(L(m.desc))}.</p>
        ${m.after ? `<p class="rm-after">${esc(T.after)}</p>` : ""}
        ${st.id === "done" ? `<p class="rm-muted">${esc(L(st.sub))}.</p>` : ""}
        ${steps.length ? `<h4>${esc(T.stepsTitle)}${steps.length > 2 ? ` · ${esc(T.steps(steps.filter((x) => x.s === "done").length, steps.length))}` : ""}</h4>
          <ul class="rm-dsteps">${steps.map((x) => `<li data-s="${x.s}">${stepIcon(x.s)}<span>${esc(L(x.t))}</span><small>${esc(T.leaf[x.s])}</small></li>`).join("")}</ul>` : ""}
        <p class="rm-muted">${esc(T.nodates)}</p>
        ${m.page ? `<a class="btn" href="${esc(langRoot)}mods/${esc(m.page)}/">${esc(T.page)} →</a>` : ""}
      </div>`;
    drawer.hidden = false; scrim.hidden = false;
    host.classList.add("has-drawer");
    tree.querySelectorAll(".rm-mod").forEach((n) => n.classList.toggle("is-sel", n.querySelector(`[data-open="${CSS.escape(id)}"]`) !== null));
    drawer.querySelector(".rm-x").focus();
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.hidden = true; scrim.hidden = true; selected = null;
    host.classList.remove("has-drawer");
    tree.querySelectorAll(".rm-mod.is-sel").forEach((n) => n.classList.remove("is-sel"));
    if (opener && document.contains(opener)) opener.focus();
  }

  // ---------------------------------------------------------------- controls
  function setFull(on) {
    host.classList.toggle("is-full", on);
    document.documentElement.classList.toggle("rm-lock", on);
    const b = host.querySelector('[data-act="full"]');
    b.setAttribute("aria-label", on ? T.exitFull : T.full); b.title = on ? T.exitFull : T.full;
    layout(); placed = false; render();
  }
  host.addEventListener("click", (e) => {
    if (e.target === scrim) { closeDrawer(); return; }
    const b = e.target.closest("button");
    if (!b || !host.contains(b)) return;
    if (b.dataset.filter) {
      filter = b.dataset.filter;
      host.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      closeDrawer(); placed = false; render(); return;
    }
    if (b.dataset.open) { openDrawer(b.dataset.open, b); return; }
    if (b.dataset.tog) { const f = findMod(b.dataset.tog); f.m.open = !f.m.open; render(); refocus(`[data-tog="${CSS.escape(b.dataset.tog)}"]`); return; }
    if (b.dataset.stog) { const st = DATA.stages.find((x) => x.id === b.dataset.stog); st.open = !st.open; render(); refocus(`[data-stog="${st.id}"]`); return; }
    const act = b.dataset.act;
    if (act === "expand") { DATA.stages.forEach((st) => { st.open = true; st.mods.forEach((m) => { m.open = !!(m.steps && m.steps.length); }); }); render(); }
    else if (act === "collapse") { DATA.stages.forEach((st) => { st.open = true; st.mods.forEach((m) => { m.open = false; }); }); placed = false; render(); }
    else if (act === "in") { const r = view.getBoundingClientRect(); zoomAt(scale * 1.15, r.width / 2, r.height / 2); }
    else if (act === "out") { const r = view.getBoundingClientRect(); zoomAt(scale / 1.15, r.width / 2, r.height / 2); }
    else if (act === "fit") fit();
    else if (act === "center") center();
    else if (act === "full") setFull(!host.classList.contains("is-full"));
    else if (act === "close") closeDrawer();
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

  layout();
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { drawLinks(); if (!vertical) center(); });
})();
