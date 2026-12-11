"""Builds the search index of the public site: search/index_<lang>.json (en, fr, ar, cn, tur).

Usage:  python tools/build_search_index.py .          (rebuilds the 5 files; prints "unchanged" when nothing moved)
        python tools/build_search_index.py . --check  (exit code 1 if an index is out of date; used by the GitHub Action)

Every page is cut into sections (at each h1/h2/h3); every link card (.link-grid li) and article card (a.article-card)
becomes a result of its own that opens the cited site. The header, the menu, the footer, scripts and the search
tools of the resource pages are ignored. The output is deterministic (no date): a commit only happens on real changes.
The browser side is js/search.js (MiniSearch, loaded on demand).
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

LANGS = ["en", "fr", "ar", "cn", "tur"]
SKIP_FILES = re.compile(r"^(header|menu.*|template|google[0-9a-f]+)\.html$", re.I)
SKIP_TAGS = {"script", "style", "noscript", "svg", "iframe", "nav", "footer", "header", "button", "template", "select", "form"}
SKIP_CLASSES = {"skip-link", "res-tools", "res-recent", "res-count"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
BLOCK = {"p", "li", "div", "section", "article", "main", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "table", "tr", "td", "th", "blockquote", "figcaption", "dd", "dt", "br"}
MAX_TEXT = 3000


def lang_of(name: str) -> str:
    m = re.search(r"_(en|fr|ar|cn|tur)\.html$", name)
    return m.group(1) if m else "en"


def clean(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []          # (tag, skipped?, role)
        self.skip = 0
        self.in_body = False
        self.title = ""
        self.in_title = False
        self.h1 = ""
        self.sections = []       # {h, level, text[]}
        self.cards = []          # {h, title, text[], url}
        self.heading = None      # [level, text[]] while inside h1-h3
        self.card = None
        self.card_depth = 0
        self.strong = None

    # -- helpers
    def section(self):
        if not self.sections:
            self.sections.append({"h": "", "text": []})
        return self.sections[-1]

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.in_title = True
        if tag == "body":
            self.in_body = True
        if tag in VOID:
            if tag == "br":
                self.data(" ")
            return
        classes = set((a.get("class") or "").split())
        skipped = tag in SKIP_TAGS or bool(classes & SKIP_CLASSES) or a.get("id") == "header"
        if skipped:
            self.skip += 1
        self.stack.append((tag, skipped, classes))
        if self.skip or not self.in_body:
            return
        if tag in ("h1", "h2", "h3") and not self.card:
            self.heading = [tag, []]
        is_link_card = tag == "li" and self.parent_has_class("link-grid")
        is_article_card = tag == "a" and "article-card" in classes
        if (is_link_card or is_article_card) and not self.card:
            self.card = {"h": self.section()["h"], "title": [], "text": [], "url": a.get("href") if tag == "a" else None}
            self.card_depth = len(self.stack)
        elif self.card and tag == "a" and not self.card["url"]:
            self.card["url"] = a.get("href")
        if self.card and (tag == "strong" or "article-title" in classes):
            self.strong = len(self.stack)
        if tag in BLOCK:
            self.data(" ")

    def parent_has_class(self, cls):
        for t, _, classes in reversed(self.stack[:-1]):
            if t in ("ul", "ol"):
                return cls in classes
        return False

    def handle_endtag(self, tag):
        if not self.stack:
            return
        # pop to the matching tag (tolerates unclosed <p>, <li>…)
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                break
        else:
            return
        while len(self.stack) > i:
            t, skipped, _ = self.stack.pop()
            depth = len(self.stack) + 1
            if t == "title":
                self.in_title = False
            if skipped:
                self.skip -= 1
                continue
            if self.strong and depth == self.strong:
                self.strong = None
            if self.card and depth == self.card_depth:
                self.cards.append(self.card)
                self.card = None
            if self.heading and t == self.heading[0]:
                text = clean("".join(self.heading[1]))
                if t == "h1" and not self.h1:
                    self.h1 = text
                self.sections.append({"h": text, "text": []})
                self.heading = None
            elif t in BLOCK:
                self.data(" ")

    def handle_startendtag(self, tag, attrs):
        if tag == "br":
            self.data(" ")

    def handle_data(self, d):
        if self.in_title:
            self.title += d
        if self.skip or not self.in_body:
            return
        self.data(d)

    def data(self, d):
        if self.skip or not self.in_body:
            return
        if self.heading:
            self.heading[1].append(d)
            return
        if self.card:
            (self.card["title"] if self.strong else self.card["text"]).append(d)
            return
        self.section()["text"].append(d)


def page_docs(path: Path):
    p = Page()
    p.feed(path.read_text(encoding="utf-8"))
    title = p.h1 or clean(p.title)
    docs = []
    for n, s in enumerate(p.sections):
        text = clean("".join(s["text"]))[:MAX_TEXT]
        if not text and not s["h"]:
            continue
        docs.append({"id": f"{path.name}#{n}", "k": "s", "p": path.name, "t": title, "h": s["h"] if s["h"] != title else "", "x": text})
    for n, c in enumerate(p.cards):
        name = clean("".join(c["title"])) or clean("".join(c["text"]))[:120]
        if not name or not c["url"]:
            continue
        docs.append({"id": f"{path.name}@{n}", "k": "l", "p": path.name, "t": title, "h": c["h"], "n": name,
                     "x": clean("".join(c["text"]))[:600], "u": c["url"]})
    return docs


def build(root: Path):
    out = {l: [] for l in LANGS}
    for f in sorted(root.glob("*.html")):
        if SKIP_FILES.match(f.name):
            continue
        out[lang_of(f.name)].extend(page_docs(f))
    return {l: json.dumps({"v": 1, "lang": l, "docs": docs}, ensure_ascii=False, separators=(",", ":")) + "\n" for l, docs in out.items()}


def main(root: Path, check: bool) -> int:
    target = root / "search"
    target.mkdir(exist_ok=True)
    changed = []
    for l, content in build(root).items():
        f = target / f"index_{l}.json"
        if not f.exists() or f.read_text(encoding="utf-8") != content:
            changed.append(f.name)
            if not check:
                f.write_text(content, encoding="utf-8", newline="\n")
        n = content.count('"id":')
        print(f"index_{l}.json  {n} entries  {len(content.encode('utf-8')) // 1024} KB")
    print(("out of date: " if check else "updated: ") + ", ".join(changed) if changed else "unchanged")
    return 1 if check and changed else 0


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    sys.exit(main(Path(args[0] if args else "."), "--check" in sys.argv))
