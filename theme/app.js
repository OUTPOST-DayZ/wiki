(function () {
  "use strict";
  var body = document.body;

  // mobile menu
  var menuBtn = document.querySelector(".menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = body.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (body.classList.contains("nav-open") && !e.target.closest(".sidebar") && !e.target.closest(".menu-btn")) {
        body.classList.remove("nav-open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // copy buttons
  document.querySelectorAll(".code .copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var code = btn.parentElement.querySelector("code").innerText;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).then(function () {
          btn.classList.add("done"); btn.textContent = "✓";
          setTimeout(function () { btn.classList.remove("done"); btn.textContent = "⧉"; }, 1400);
        });
      }
    });
  });

  // toc highlight
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove("on"); });
          var a = map[en.target.id]; if (a) a.classList.add("on");
        }
      });
    }, { rootMargin: "-70px 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) obs.observe(el); });
  }

  // search
  var input = document.querySelector(".search input");
  var box = document.querySelector(".search-results");
  if (!input || !box) return;
  var index = null, sel = -1;
  var langRoot = body.getAttribute("data-lang-root");

  function load() {
    if (index) return Promise.resolve(index);
    return fetch(body.getAttribute("data-search")).then(function (r) { return r.json(); })
      .then(function (d) { index = d; return d; }).catch(function () { index = []; return index; });
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hl(s, q) {
    var i = s.toLowerCase().indexOf(q);
    if (i < 0) return esc(s);
    return esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + q.length)) + "</mark>" + esc(s.slice(i + q.length));
  }
  function snippet(x, q) {
    var i = x.toLowerCase().indexOf(q);
    if (i < 0) return x.slice(0, 110) + (x.length > 110 ? "…" : "");
    var s = Math.max(0, i - 45);
    return (s ? "…" : "") + x.slice(s, i + 75) + "…";
  }
  function run() {
    var q = input.value.trim().toLowerCase();
    if (q.length < 2) { box.hidden = true; return; }
    load().then(function (idx) {
      var res = [];
      idx.forEach(function (p) {
        var score = 0, t = p.t.toLowerCase();
        if (t.indexOf(q) >= 0) score += 10;
        if (p.s.join(" ").toLowerCase().indexOf(q) >= 0) score += 4;
        if (p.x.toLowerCase().indexOf(q) >= 0) score += 1;
        if (score) res.push({ p: p, s: score });
      });
      res.sort(function (a, b) { return b.s - a.s; });
      sel = -1;
      if (!res.length) {
        box.innerHTML = '<div class="empty">' + esc(input.getAttribute("data-noresults")) + "</div>";
      } else {
        box.innerHTML = res.slice(0, 8).map(function (r) {
          return '<a href="' + esc(langRoot + r.p.u) + '"><div class="r-t">' + hl(r.p.t, q) +
            '</div><div class="r-x">' + hl(snippet(r.p.x, q), q) + "</div></a>";
        }).join("");
      }
      box.hidden = false;
    });
  }
  input.addEventListener("input", run);
  input.addEventListener("focus", function () { load(); if (input.value.trim().length >= 2) run(); });
  input.addEventListener("keydown", function (e) {
    var links = box.querySelectorAll("a");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!links.length) return;
      e.preventDefault();
      sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
      links.forEach(function (a, i) { a.classList.toggle("sel", i === sel); });
    } else if (e.key === "Enter" && links.length) {
      (links[sel >= 0 ? sel : 0]).click();
    } else if (e.key === "Escape") {
      box.hidden = true; input.blur();
    }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) box.hidden = true; });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== input && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault(); input.focus();
    }
  });
})();
