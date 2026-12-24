#!/usr/bin/env python3
"""OUTPOST wiki builder — stdlib only, no dependencies.

  python3 build.py            # docs/ -> site/
  python3 build.py --serve    # build and serve on http://localhost:8000

Content:
  docs/<page>.md       English page  -> site/<page>/
  docs/<page>.ru.md    Russian page  -> site/ru/<page>/
  docs/<dir>/index.md  section page  -> site/<dir>/
  Folders/files starting with "_" are not built (templates, drafts).

Front matter (optional, between --- lines): title, order (int), description; mod pages also\ntagline, tags ("a | b"), cover (catalog card, see wiki_mod.py) and parent: <slug> (nested under it in the menu).
Markdown subset: #-#### headings, paragraphs, **bold**, *italic*, `code`,
[links](x.md), ![img](src), fenced code, tables, nested lists, > quotes,
> [!NOTE] / [!TIP] / [!WARNING] callouts, ---, raw HTML lines.
"""
import html
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(ROOT, "docs")
THEME = os.path.join(ROOT, "theme")
SITE = os.path.join(ROOT, "site")
LANGS = ("en", "ru")
SITE_NAME = "OUTPOST Wiki"
BASE_PATH = os.environ.get("WIKI_BASE_PATH", "/wiki/")   # URL path of the site root on GitHub Pages

CALLOUTS = {
    "en": {"note": "Note", "tip": "Tip", "important": "Important", "warning": "Warning", "caution": "Caution"},
    "ru": {"note": "Примечание", "tip": "Совет", "important": "Важно", "warning": "Внимание", "caution": "Осторожно"},
}
UI = {
    "en": {"search": "Search the wiki…", "toc": "On this page", "store": "Store",
           "menu": "Menu", "notfound": "Page not found", "back": "Back to home",
           "noresults": "Nothing found", "foot": "Not affiliated with Bohemia Interactive. DayZ is a trademark of Bohemia Interactive a.s.",
           "edit": "Docs for OUTPOST DayZ server mods"},
    "ru": {"search": "Поиск по вики…", "toc": "На странице", "store": "Магазин",
           "menu": "Меню", "notfound": "Страница не найдена", "back": "На главную",
           "noresults": "Ничего не найдено", "foot": "Не связано с Bohemia Interactive. DayZ — товарный знак Bohemia Interactive a.s.",
           "edit": "Документация по серверным модам OUTPOST для DayZ"},
}


# ---------------------------------------------------------------- pages

class Page:
    def __init__(self, src_rel, lang):
        self.src_rel = src_rel                    # e.g. "mods/index.md" (lang suffix stripped)
        self.lang = lang
        base = src_rel[:-3]                       # strip .md
        if base == "index":
            self.out_dir = ""
        elif base.endswith("/index"):
            self.out_dir = base[: -len("/index")] + "/"
        else:
            self.out_dir = base + "/"
        self.meta = {}
        self.body_md = ""
        self.title = ""
        self.order = 100
        self.html = ""
        self.toc = []
        self.text = ""

    @property
    def url(self):                                # site-root relative, per language
        return ("ru/" if self.lang == "ru" else "") + self.out_dir

    @property
    def section(self):
        parts = self.src_rel.split("/")
        return parts[0] if len(parts) > 1 else ""


def src_file(src_rel, lang):
    if lang == "en":
        return os.path.join(DOCS, src_rel)
    return os.path.join(DOCS, src_rel[:-3] + ".ru.md")


def discover():
    rels = set()
    for root, dirs, files in os.walk(DOCS):
        dirs[:] = sorted(d for d in dirs if not d.startswith(("_", ".")))
        for f in files:
            if f.startswith("_") or not f.endswith(".md"):
                continue
            rel = os.path.relpath(os.path.join(root, f), DOCS).replace(os.sep, "/")
            if rel.endswith(".ru.md"):
                rel = rel[: -len(".ru.md")] + ".md"
            rels.add(rel)
    return sorted(rels)


def read_page(src_rel, lang):
    p = Page(src_rel, lang)
    path = src_file(src_rel, lang)
    fallback = False
    if not os.path.exists(path):                  # missing translation -> English text
        path = src_file(src_rel, "en")
        fallback = True
    with open(path, encoding="utf-8") as f:
        text = f.read()
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        for line in text[4:end].splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                p.meta[k.strip()] = v.strip()
        text = text[end + 4:].lstrip("\n")
    p.body_md = text
    p.order = int(p.meta.get("order", 100))
    p.title = p.meta.get("title") or first_heading(text) or src_rel
    p.fallback = fallback and lang != "en"
    return p


def first_heading(md):
    m = re.search(r"^#\s+(.+)$", md, re.M)
    return m.group(1).strip() if m else ""


# ---------------------------------------------------------------- markdown

def slugify(text):
    s = re.sub(r"<[^>]+>", "", text).lower()
    s = re.sub(r"[^\w\s-]", "", s, flags=re.U)
    return re.sub(r"[\s_]+", "-", s).strip("-") or "section"


class MD:
    def __init__(self, page, pages_by_src):
        self.page = page
        self.pages = pages_by_src
        self.toc = []
        self.slugs = {}

    # ---- links
    def resolve(self, url):
        if re.match(r"^[a-z]+:|^#|^/", url):
            return url
        path, _, frag = url.partition("#")
        cur_dir = os.path.dirname(self.page.src_rel)
        if not path.endswith(".md"):
            asset = os.path.normpath(os.path.join(cur_dir, path)).replace(os.sep, "/")
            if os.path.isfile(os.path.join(DOCS, asset)):     # image etc.: copied to site/ at the same path
                return os.path.relpath("/" + asset, "/" + self.page.url)
            print(f"  warning: missing file {url} in {self.page.src_rel}", file=sys.stderr)
            return url
        target = os.path.normpath(os.path.join(cur_dir, path)).replace(os.sep, "/")
        tp = self.pages.get(target)
        if tp is None:
            print(f"  warning: broken link {url} in {self.page.src_rel}", file=sys.stderr)
            return url
        rel = os.path.relpath("/" + tp.out_dir, "/" + self.page.out_dir)
        rel = "./" if rel == "." else rel + "/"
        return rel + (("#" + frag) if frag else "")

    # ---- inline
    def inline(self, s):
        codes = []

        def keep_code(m):
            codes.append("<code>" + html.escape(m.group(1)) + "</code>")
            return f"\x00{len(codes) - 1}\x00"

        s = re.sub(r"`([^`]+)`", keep_code, s)
        raw = []

        def keep_raw(m):
            raw.append(m.group(0))
            return f"\x01{len(raw) - 1}\x01"

        s = re.sub(r"</?(?:kbd|br|span|sup|sub|b|i|em|strong)(?:\s[^>]*)?/?>", keep_raw, s)
        s = html.escape(s, quote=False)
        s = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)",
                   lambda m: f'<img src="{html.escape(self.resolve(m.group(2)))}" alt="{m.group(1)}" loading="lazy">', s)

        def link(m):
            href = self.resolve(m.group(2))
            ext = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
            return f'<a href="{html.escape(href)}"{ext}>{m.group(1)}</a>'

        s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, s)
        s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
        s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", s)
        s = re.sub(r"(?<!\w)_(?!\s)(.+?)(?<!\s)_(?!\w)", r"<em>\1</em>", s)
        s = re.sub(r"\x01(\d+)\x01", lambda m: raw[int(m.group(1))], s)
        return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], s)

    # ---- blocks
    def heading(self, level, text):
        inner = self.inline(text)
        slug = slugify(text)
        n = self.slugs.get(slug, 0)
        self.slugs[slug] = n + 1
        if n:
            slug = f"{slug}-{n}"
        if level in (2, 3):
            self.toc.append((level, re.sub(r"<[^>]+>", "", inner), slug))
        anchor = f'<a class="anchor" href="#{slug}" aria-hidden="true">#</a>' if level > 1 else ""
        return f'<h{level} id="{slug}">{inner}{anchor}</h{level}>'

    def table(self, rows):
        def cells(row):
            row = row.strip().strip("|")
            return [c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", row)]

        head = cells(rows[0])
        aligns = []
        for c in cells(rows[1]):
            c = c.strip()
            aligns.append("center" if c.startswith(":") and c.endswith(":") else
                          "right" if c.endswith(":") else "")
        out = ['<div class="table-wrap"><table><thead><tr>']
        for i, h in enumerate(head):
            a = f' style="text-align:{aligns[i]}"' if i < len(aligns) and aligns[i] else ""
            out.append(f"<th{a}>{self.inline(h)}</th>")
        out.append("</tr></thead><tbody>")
        for r in rows[2:]:
            out.append("<tr>")
            for i, c in enumerate(cells(r)):
                a = f' style="text-align:{aligns[i]}"' if i < len(aligns) and aligns[i] else ""
                out.append(f"<td{a}>{self.inline(c)}</td>")
            out.append("</tr>")
        out.append("</tbody></table></div>")
        return "".join(out)

    LIST_RE = re.compile(r"^(\s*)([-*+]|\d+[.)])\s+(.*)$")

    def list_block(self, lines):
        items = []                                # (indent, ordered, text)
        for ln in lines:
            m = self.LIST_RE.match(ln)
            if m:
                items.append([len(m.group(1).expandtabs(4)), m.group(2)[0].isdigit(), m.group(3)])
            elif items:
                items[-1][2] += " " + ln.strip()

        def build(i, indent):
            ordered = items[i][1]
            tag = "ol" if ordered else "ul"
            out = [f"<{tag}>"]
            while i < len(items) and items[i][0] >= indent:
                if items[i][0] > indent:
                    sub, i = build(i, items[i][0])
                    out[-1] = out[-1][: -len("</li>")] + sub + "</li>"
                    continue
                text = items[i][2]
                cls = ""
                m = re.match(r"\[([ xX])\]\s+(.*)", text)
                if m:
                    checked = " checked" if m.group(1) != " " else ""
                    text = f'<input type="checkbox" disabled{checked}> ' + self.inline(m.group(2))
                    cls = ' class="task"'
                else:
                    text = self.inline(text)
                out.append(f"<li{cls}>{text}</li>")
                i += 1
            out.append(f"</{tag}>")
            return "".join(out), i

        html_out, _ = build(0, items[0][0])
        return html_out

    IMG_RE = re.compile(r"^!\[([^\]]*)\]\(([^)\s]+)\)$")     # a line that is only an image -> figure / gallery

    def blocks(self, md):
        lines = md.splitlines()
        out, para, i = [], [], 0

        def flush():
            if para:
                out.append("<p>" + self.inline(" ".join(x.strip() for x in para)) + "</p>")
                para.clear()

        while i < len(lines):
            ln = lines[i]
            st = ln.strip()
            if st.startswith("```"):
                flush()
                lang = st[3:].strip()
                code = []
                i += 1
                while i < len(lines) and not lines[i].strip().startswith("```"):
                    code.append(lines[i])
                    i += 1
                i += 1
                label = f'<span class="code-lang">{html.escape(lang)}</span>' if lang else ""
                out.append(f'<div class="code">{label}<button class="copy" type="button" aria-label="Copy">⧉</button>'
                           f'<pre><code class="lang-{html.escape(lang or "text")}">{html.escape(chr(10).join(code))}</code></pre></div>')
                continue
            if not st:
                flush()
                i += 1
                continue
            m = re.match(r"^(#{1,4})\s+(.*?)\s*#*$", st)
            if m:
                flush()
                out.append(self.heading(len(m.group(1)), m.group(2)))
                i += 1
                continue
            if re.match(r"^(-{3,}|\*{3,})$", st):
                flush()
                out.append("<hr>")
                i += 1
                continue
            if st.startswith("|") and i + 1 < len(lines) and re.match(r"^\|?\s*:?-{3,}", lines[i + 1].strip()):
                flush()
                rows = []
                while i < len(lines) and lines[i].strip().startswith("|"):
                    rows.append(lines[i])
                    i += 1
                out.append(self.table(rows))
                continue
            if st.startswith(">"):
                flush()
                q = []
                while i < len(lines) and lines[i].strip().startswith(">"):
                    q.append(re.sub(r"^\s*>\s?", "", lines[i]))
                    i += 1
                m = re.match(r"^\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]\s*(.*)$", q[0].strip())
                if m:
                    kind = m.group(1).lower()
                    rest = ([m.group(2)] if m.group(2) else []) + q[1:]
                    out.append(f'<div class="callout callout-{kind}"><div class="callout-title">{CALLOUTS[self.page.lang].get(kind, kind.capitalize())}</div>'
                               f"{MD(self.page, self.pages).blocks(chr(10).join(rest))}</div>")
                else:
                    out.append("<blockquote>" + MD(self.page, self.pages).blocks("\n".join(q)) + "</blockquote>")
                continue
            if self.LIST_RE.match(ln):
                flush()
                block = []
                while i < len(lines) and (self.LIST_RE.match(lines[i]) or
                                          (lines[i].startswith((" ", "\t")) and lines[i].strip())):
                    block.append(lines[i])
                    i += 1
                out.append(self.list_block(block))
                continue
            if self.IMG_RE.match(st):
                flush()
                figs = []
                while i < len(lines) and self.IMG_RE.match(lines[i].strip()):
                    alt, src = self.IMG_RE.match(lines[i].strip()).groups()
                    url = html.escape(self.resolve(src))
                    # no caption under the picture: the alt text is shown in the photo viewer (app.js)
                    figs.append(f'<figure><a class="lb" href="{url}">'
                                f'<img src="{url}" alt="{html.escape(alt)}" loading="lazy"></a></figure>')
                    i += 1
                cls = "gallery" if len(figs) > 1 else "shot"
                out.append(f'<div class="{cls}">' + "".join(figs) + "</div>")
                continue
            if st.startswith("<") and st.endswith(">"):
                flush()
                out.append(st)
                i += 1
                continue
            para.append(ln)
            i += 1
        flush()
        return "\n".join(out)


# ---------------------------------------------------------------- render

def nav_tree(pages):
    top, sections = [], {}
    for p in pages:
        if p.section:
            sections.setdefault(p.section, []).append(p)
        elif p.out_dir != "":
            top.append(p)
    tree = []
    for p in sorted(top, key=lambda p: (p.order, p.title)):
        tree.append(("page", p))
    sec_entries = []
    for name, ps in sections.items():
        idx = next((p for p in ps if p.src_rel == f"{name}/index.md"), None)
        children = sorted((p for p in ps if p is not idx), key=lambda p: (p.order, p.title))
        order = idx.order if idx else 100
        sec_entries.append((order, name, idx, children))
    for order, name, idx, children in sorted(sec_entries, key=lambda e: (e[0], e[1])):
        tree.append(("section", (name, idx, children)))
    return sorted(tree, key=lambda t: t[1].order if t[0] == "page" else (t[1][1].order if t[1][1] else 100))


def rel(from_dir, to_dir):
    r = os.path.relpath("/" + to_dir, "/" + from_dir)
    return "./" if r == "." else r + "/"


def render_nav(tree, home, cur):
    def item(p, label=None, sub=False):
        active = " active" if p is cur else ""
        cls = "nav-link nav-sub" if sub else "nav-link"
        return f'<a class="{cls}{active}" href="{rel(cur.url, p.url)}">{html.escape(label or p.title)}</a>'

    def short(p):                                 # "OutpostEvents — event map" under OutpostEvents: "Event map"
        t = p.title.split("\u2014", 1)[-1].strip()
        return t[:1].upper() + t[1:]

    out = ['<nav class="nav">', item(home, "Home" if cur.lang == "en" else "Главная")]
    for kind, val in tree:
        if kind == "page":
            out.append(item(val))
        else:
            name, idx, children = val
            if idx and not children:
                out.append(item(idx))
                continue
            title = idx.title if idx else name.title()
            open_ = cur.section == name
            out.append(f'<details class="nav-group"{" open" if open_ else ""}><summary>{html.escape(title)}</summary>')
            if idx:
                out.append(item(idx, "Overview" if cur.lang == "en" else "Обзор"))
            # pages with parent: <slug> in the front matter go right under their parent, indented
            slugs = {c.out_dir.rstrip("/").split("/")[-1]: c for c in children}
            subs = {}
            for c in children:
                par = c.meta.get("parent")
                if par in slugs:
                    subs.setdefault(par, []).append(c)
            for c in children:
                if c.meta.get("parent") in slugs:
                    continue
                out.append(item(c))
                for k in subs.get(c.out_dir.rstrip("/").split("/")[-1], []):
                    out.append(item(k, short(k), sub=True))
            out.append("</details>")
    out.append("</nav>")
    return "".join(out)


def render_toc(toc, lang):
    if len(toc) < 2:
        return ""
    items = "".join(f'<a class="toc-l{lvl}" href="#{slug}">{html.escape(t)}</a>' for lvl, t, slug in toc)
    return f'<aside class="toc"><div class="toc-title">{UI[lang]["toc"]}</div>{items}</aside>'


def main():
    serve = "--serve" in sys.argv
    with open(os.path.join(THEME, "template.html"), encoding="utf-8") as f:
        template = f.read()
    if os.path.isdir(SITE):
        shutil.rmtree(SITE)
    os.makedirs(SITE)
    for asset in os.listdir(THEME):
        if asset != "template.html":
            shutil.copy(os.path.join(THEME, asset), os.path.join(SITE, asset))
    open(os.path.join(SITE, ".nojekyll"), "w").close()
    for root_dir, dirs, files in os.walk(DOCS):              # images and other files next to the pages
        dirs[:] = [d for d in dirs if not d.startswith(("_", "."))]
        for f in files:
            if f.endswith(".md") or f.startswith((".", "_")):
                continue
            src = os.path.join(root_dir, f)
            dst = os.path.join(SITE, os.path.relpath(src, DOCS))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy(src, dst)

    rels = discover()
    all_pages = {}
    for lang in LANGS:
        pages = [read_page(r, lang) for r in rels]
        by_src = {p.src_rel: p for p in pages}
        for p in pages:
            md = MD(p, by_src)
            p.html = md.blocks(p.body_md)
            p.toc = md.toc
            p.text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", p.html)).strip()
        all_pages[lang] = by_src

    for lang in LANGS:
        by_src = all_pages[lang]
        pages = list(by_src.values())
        home = by_src.get("index.md")
        tree = nav_tree(pages)
        index = []
        for p in pages:
            other = all_pages["ru" if lang == "en" else "en"][p.src_rel]
            root = rel(p.url, "")
            page_html = template
            fallback_note = ""
            if getattr(p, "fallback", False):
                fallback_note = '<div class="callout callout-note"><div class="callout-title">Примечание</div><p>Перевод этой страницы пока не готов — показан английский текст.</p></div>'
            repl = {
                "{{lang}}": lang,
                "{{title}}": html.escape(f"{p.title} · {SITE_NAME}" if p.out_dir else SITE_NAME),
                "{{page_title}}": html.escape(p.title),
                "{{site_name}}": SITE_NAME,
                "{{description}}": html.escape(p.meta.get("description", UI[lang]["edit"])),
                "{{root}}": root,
                "{{home}}": rel(p.url, home.url) if home else root,
                "{{lang_en_active}}": " active" if lang == "en" else "",
                "{{lang_ru_active}}": " active" if lang == "ru" else "",
                "{{lang_en_url}}": rel(p.url, (other if lang == "ru" else p).url),
                "{{lang_ru_url}}": rel(p.url, (other if lang == "en" else p).url),
                "{{nav}}": render_nav(tree, home, p) if home else "",
                "{{toc}}": render_toc(p.toc, lang),
                "{{content}}": (fallback_note + p.html).replace("{{root}}", root),
                "{{search_placeholder}}": UI[lang]["search"],
                "{{noresults}}": UI[lang]["noresults"],
                "{{store}}": UI[lang]["store"],
                "{{menu}}": UI[lang]["menu"],
                "{{footer}}": UI[lang]["foot"],
                "{{search_index}}": rel(p.url, "ru/" if lang == "ru" else "") + "search.json",
            }
            for k, v in repl.items():
                page_html = page_html.replace(k, v)
            out_dir = os.path.join(SITE, p.url)
            os.makedirs(out_dir, exist_ok=True)
            with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
                f.write(page_html)
            index.append({"t": p.title, "u": p.url[len("ru/"):] if lang == "ru" else p.url,
                          "s": [t for _l, t, _s in p.toc], "x": p.text[:4000]})
        out = os.path.join(SITE, "ru" if lang == "ru" else "", "search.json")
        with open(out, "w", encoding="utf-8") as f:
            json.dump(index, f, ensure_ascii=False)

    # 404 page (GitHub Pages serves it for any missing path; absolute-free, so link to site root)
    with open(os.path.join(SITE, "index.html"), encoding="utf-8") as f:
        home_html = f.read()
    nf = re.sub(r'(<article class="content">).*?(</article>)',
                rf'\1<h1>404</h1><p>{UI["en"]["notfound"]} · {UI["ru"]["notfound"]}</p>'
                rf'<p><a class="btn" href="./">{UI["en"]["back"]}</a></p>\2', home_html, flags=re.S)
    # 404 is served at any depth: pin relative URLs to the site root (GitHub Pages project path)
    nf = nf.replace("<head>", f'<head>\n<base href="{BASE_PATH}">', 1)
    with open(os.path.join(SITE, "404.html"), "w", encoding="utf-8") as f:
        f.write(nf)

    n = sum(len(v) for v in all_pages.values())
    print(f"built {n} pages ({len(rels)} × {len(LANGS)} languages) -> {SITE}")

    if serve:
        import functools
        import http.server
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=SITE)
        port = int(os.environ.get("PORT", "8000"))
        print(f"serving on http://localhost:{port}/")
        http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()


if __name__ == "__main__":
    main()
