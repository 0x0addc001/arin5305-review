#!/usr/bin/env python3
"""Generate site data files from source material.

    questions_*.json  ->  site/data/questions.js
    cards.json        ->  site/data/cards.js
    速查表.md          ->  site/cheatsheet.html

Usage:  python3 tools/build_data.py
"""
import json
import re
import sys
from pathlib import Path

import markdown

BASE = Path(__file__).resolve().parent.parent   # project root (contains index.html)
SITE = BASE
DATA = BASE / "data"
sys.path.insert(0, str(Path(__file__).resolve().parent))

from mdmath import replace_math  # noqa: E402

TOPICS = {
    "concepts", "graph", "dataflow", "instrumentation", "junit", "randoop",
    "symbolic", "concolic", "evosuite", "fl", "mutation", "apr", "llm", "harness",
}
TYPES = {"single", "multi", "numeric", "short"}
ORDER = ["concepts", "graph", "dataflow", "instrumentation", "junit", "randoop",
         "symbolic", "concolic", "evosuite", "fl", "mutation", "apr", "llm", "harness"]

problems = []
warnings = []


def err(msg):
    problems.append(msg)


def norm_str(v):
    return v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)


def validate_q(q, src):
    where = "%s:%s" % (src, q.get("id", "?"))
    for k in ("id", "topic", "type", "stem", "answer"):
        if k not in q:
            err("%s missing %s" % (where, k))
            return False
    if q["topic"] not in TOPICS:
        err("%s bad topic %r" % (where, q["topic"]))
    if q["type"] not in TYPES:
        err("%s bad type %r" % (where, q["type"]))
        return False
    if not str(q.get("explain", "")).strip():
        warnings.append("%s has empty explain" % where)
    blob = json.dumps(q, ensure_ascii=False)
    if "$" in blob:
        err("%s contains LaTeX '$'" % where)
    if not isinstance(q.get("tags", []), list):
        err("%s tags not a list" % where)

    if q["type"] in ("single", "multi"):
        opts = q.get("options")
        if not isinstance(opts, list) or len(opts) < 2:
            err("%s needs options" % where)
            return False
        ans = q.get("answer")
        if not isinstance(ans, list) or not ans:
            err("%s answer must be a non-empty list of indices" % where)
            return False
        if any(not isinstance(i, int) or i < 0 or i >= len(opts) for i in ans):
            err("%s answer index out of range" % where)
        if q["type"] == "single" and len(ans) != 1:
            err("%s single must have exactly 1 answer" % where)
        if q["type"] == "multi" and not (2 <= len(ans) < len(opts)):
            err("%s multi should have 2..n-1 answers" % where)
        if len(set(ans)) != len(ans):
            err("%s duplicate answer indices" % where)
    elif q["type"] == "numeric":
        if not isinstance(q.get("answer"), str):
            err("%s numeric answer must be a string" % where)
        acc = q.get("accept", [])
        if acc and not isinstance(acc, list):
            err("%s accept must be a list" % where)
    elif q["type"] == "short":
        if not isinstance(q.get("answer"), list) or not q["answer"]:
            err("%s short answer must be a list of key points" % where)
    return True


def load_questions():
    items, seen = [], set()
    for path in sorted(DATA.glob("questions_*.json")):
        try:
            obj = json.loads(path.read_text(encoding="utf-8"))
        except Exception as e:  # noqa: BLE001
            err("%s: invalid JSON (%s)" % (path.name, e))
            continue
        group = obj.get("group") or path.stem
        got = obj.get("items") or []
        if not isinstance(got, list):
            err("%s: items must be a list" % path.name)
            continue
        ok = 0
        for q in got:
            if q.get("id") in seen:
                err("%s: duplicate id %s" % (path.name, q.get("id")))
                continue
            if validate_q(q, path.name):
                seen.add(q["id"])
                items.append(q)
                ok += 1
        print("  %-28s %3d parsed / %3d" % (path.name, ok, len(got)))
    items.sort(key=lambda q: (ORDER.index(q["topic"]), q["id"]))
    return items


def load_cards():
    path = DATA / "cards.json"
    if not path.exists():
        warnings.append("cards.json not found — cards.js will be empty")
        return []
    obj = json.loads(path.read_text(encoding="utf-8"))
    cards = obj.get("cards") or []
    seen = set()
    out = []
    for c in cards:
        cid = c.get("id")
        if not cid or cid in seen:
            err("cards: duplicate/missing id %r" % cid)
            continue
        seen.add(cid)
        if c.get("topic") not in TOPICS:
            warnings.append("card %s: unusual topic %r" % (cid, c.get("topic")))
        if not (c.get("front") and c.get("back")):
            err("card %s missing front/back" % cid)
            continue
        if "$" in json.dumps(c, ensure_ascii=False):
            err("card %s contains LaTeX '$'" % cid)
        out.append(c)
    return out


def write_js(name, var, payload):
    text = "window.%s = %s;\n" % (var, json.dumps(payload, ensure_ascii=False, indent=1))
    (DATA / name).write_text(text, encoding="utf-8")
    return len(text)


def build_cheatsheet():
    src = BASE / "content" / "速查表.md"
    tpl = BASE / "templates" / "cheatsheet.tpl.html"
    out = SITE / "cheatsheet.html"
    if not src.exists() or not tpl.exists():
        warnings.append("cheatsheet skipped (missing source or template)")
        return 0
    md = replace_math(src.read_text(encoding="utf-8"))
    md = md.replace("<!--PAGEBREAK-->", "")
    body = markdown.markdown(
        md, extensions=["tables", "fenced_code", "sane_lists", "md_in_html"]
    )
    parts = re.split(r"(?=<h2>)", body)
    sections = []
    for part in parts:
        part = part.strip()
        if not part:
            continue
        if part.startswith("<h2>"):
            sections.append('<section class="sheet-sec">%s</section>' % part)
        else:
            sections.append(part)
    html = tpl.read_text(encoding="utf-8").replace("{{SECTIONS}}", "\n".join(sections))
    out.write_text(html, encoding="utf-8")
    return len(html)


def main():
    print("Loading question banks…")
    questions = load_questions()
    cards = load_cards()

    counts = {}
    for q in questions:
        counts.setdefault(q["topic"], {}).setdefault(q["type"], 0)
        counts[q["topic"]][q["type"]] += 1

    print("\nQuestions by topic:")
    for t in ORDER:
        c = counts.get(t, {})
        total = sum(c.values())
        print("  %-16s %3d  %s" % (t, total, " ".join("%s=%d" % (k, v) for k, v in sorted(c.items()))))

    qsize = write_js("questions.js", "QUESTIONS", questions)
    csize = write_js("cards.js", "CARDS", cards)
    ssize = build_cheatsheet()

    print("\nWrote:")
    print("  data/questions.js        %4d questions (%.1f KB)" % (len(questions), qsize / 1024))
    print("  data/cards.js            %4d cards     (%.1f KB)" % (len(cards), csize / 1024))
    print("  cheatsheet.html                      (%.1f KB)" % (ssize / 1024))

    if warnings:
        print("\nWarnings:")
        for w in warnings:
            print("  -", w)
    if problems:
        print("\nERRORS:")
        for p in problems:
            print("  ✗", p)
        return 1
    print("\nOK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
