#!/usr/bin/env python3
"""Generate the site's data + document pages from the source material.

    data/questions_*.json  ->  data/questions.js
    data/cards.json        ->  data/cards.js
    content/notes/*.md     ->  notes/*.html      (+ cards on docs.html)
    content/mock/*.md      ->  mock/*.html       (+ cards on docs.html)
    content/速查.md         ->  docs.html#sheet
    materials/**.pdf       ->  docs.html#slides / #self

Usage:  python3 tools/build_data.py
"""
import json
import re
import sys
from pathlib import Path

import markdown

BASE = Path(__file__).resolve().parent.parent   # project root (contains index.html)
DATA = BASE / "data"
sys.path.insert(0, str(Path(__file__).resolve().parent))

from mdmath import protect_math, restore_math, tex_to_text  # noqa: E402

TOPICS = {
    "concepts", "graph", "dataflow", "instrumentation", "junit", "randoop",
    "symbolic", "concolic", "evosuite", "fl", "mutation", "apr", "llm", "harness",
}
TYPES = {"single", "multi", "numeric", "short"}
ORDER = ["concepts", "graph", "dataflow", "instrumentation", "junit", "randoop",
         "symbolic", "concolic", "evosuite", "fl", "mutation", "apr", "llm", "harness"]

# file stem -> (title, week, in exam scope)
SLIDES = {
    "10-Intro": ("Introduction — 课程定位、vibe coding、LLM 的局限",
                 "Introduction — course framing, vibe coding, LLM limits", "W1", True),
    "12-OverviewTesting": ("Basic concepts of testing — fault/error/failure、RIP、测试与调试",
                           "Basic concepts of testing — fault/error/failure, RIP, testing vs debugging", "W4–5", True),
    "13-StructuralCoverage": ("Graph & data-flow coverage — NC/EC/EPC/PPC、prime path、ADC/AUC/ADUP",
                              "Graph & data-flow coverage — NC/EC/EPC/PPC, prime paths, ADC/AUC/ADUP", "W4–5", True),
    "14-CodeCoverage": ("Code coverage — statement / branch / condition（补充）",
                        "Code coverage — statement / branch / condition (supplementary)", "补充", True),
    "15-JUnit": ("JUnit — 单元测试、断言、fixture", "JUnit — unit tests, assertions, fixtures", "W2", True),
    "16-RandomTesting": ("Random & feedback-directed testing — Randoop、contracts、Sapienz",
                         "Random & feedback-directed testing — Randoop, contracts, Sapienz", "W3–4", True),
    "17-SymbolicExecution": ("Symbolic execution & concolic — 路径条件、约束求解",
                             "Symbolic execution & concolic — path conditions, constraint solving", "W9", True),
    "18-FaultLocalization": ("Automated fault localization — Tarantula、Ochiai、GZoltar",
                             "Automated fault localization — Tarantula, Ochiai, GZoltar", "W11", True),
    "19-Mutation": ("Mutation testing — 算子、equivalent mutant、mutation score",
                    "Mutation testing — operators, equivalent mutants, mutation score", "W9", True),
    "20-EvoSuite": ("Search-based test generation — 遗传算法、fitness、断言生成",
                    "Search-based test generation — genetic algorithm, fitness, assertions", "W10", True),
    "21-APR": ("Automated program repair — GenProg/SPR/SemFix/Prophet/SapFix",
               "Automated program repair — GenProg/SPR/SemFix/Prophet/SapFix", "W12", True),
    "30-Review": ("Review — 复习课（考试范围的直接信号）",
                  "Review — the exam-scope signal", "W13", True),
    "40-LLM": ("LLM for software engineering — long tail、两大策略",
               "LLM for software engineering — the long tail, two strategies", "W6", True),
    "41-Harness": ("Harness engineering for AI coding agents — 四要素、CoALA、三层对比",
                   "Harness engineering for AI coding agents — four elements, CoALA, three layers", "W7–8", True),
    "22-Regression": ("Regression testing（本学期未讲）", "Regression testing (not covered)", "—", False),
    "23-Pointer": ("Pointer analysis（附加阅读）", "Pointer analysis (extra reading)", "—", False),
    "24-Slicing": ("Program slicing & taint analysis（附加阅读）", "Program slicing & taint analysis (extra reading)", "—", False),
    "25-Vuln": ("Vulnerability analysis（附加阅读）", "Vulnerability analysis (extra reading)", "—", False),
    "26-MSR": ("Mining software repositories（附加阅读）", "Mining software repositories (extra reading)", "—", False),
    "27-Exp": ("Experimentation & research methodology（附加阅读）", "Experimentation & research methodology (extra reading)", "—", False),
    "28-Concurrency": ("Concurrency-based approach（附加阅读）", "Concurrency-based approach (extra reading)", "—", False),
    "11-Pattern": ("Pattern-based static analysis — SpotBugs（附加阅读）", "Pattern-based static analysis — SpotBugs (extra reading)", "—", False),
}

NOTE_META_EN = {
    "01-测试基础与覆盖": ("01 · Testing basics & coverage",
                      "fault/error/failure drills, graph coverage and prime paths, data-flow criteria, instrumentation"),
    "02-自动化测试生成": ("02 · Automated test generation",
                      "JUnit and assertion strength, oracle, Randoop, symbolic execution, concolic, EvoSuite fitness"),
    "03-定位-变异-修复": ("03 · Localisation, mutation, repair",
                      "Tarantula / Ochiai row by row, mutation operators and scores, GenProg/SPR/SemFix/Prophet"),
    "04-LLM与Harness": ("04 · LLM & Harness",
                     "LLM limits and the two strategies, harness elements and components, CoALA memory, three layers"),
}
MOCK_META_EN = {
    "模拟卷A-题目": ("Mock paper A · Questions", "100 marks / 120 minutes, 11 questions across all modules"),
    "模拟卷A-答案与评分": ("Mock paper A · Answers & marking", "Model answers, marking points and common mistakes"),
}

NOTE_META = {
    "01-测试基础与覆盖": ("01 · 测试基础与覆盖",
                      "fault/error/failure 六小问、图覆盖五准则与 prime path、数据流 ADC/AUC/ADUP、插桩"),
    "02-自动化测试生成": ("02 · 自动化测试生成",
                      "JUnit 与断言强弱、oracle、Randoop、符号执行树、concolic 手算、EvoSuite fitness"),
    "03-定位-变异-修复": ("03 · 定位 · 变异 · 修复",
                      "Tarantula / Ochiai 逐行手算、变异算子与 mutation score、GenProg/SPR/SemFix/Prophet"),
    "04-LLM与Harness": ("04 · LLM 与 Harness",
                     "LLM 的局限与两大策略、harness 四要素与六组件、CoALA 四类记忆、三层对比"),
}
MOCK_META = {
    "模拟卷A-题目": ("模拟卷 A · 题目", "100 分 / 120 分钟，11 题覆盖全部模块，适合 D9 全真模拟"),
    "模拟卷A-答案与评分": ("模拟卷 A · 答案与评分", "逐题标答 + 评分点拆解 + 常见错误清单"),
}

# 自测题：按老师 Self Assessment Center 的 testing 部分逐条列（file, page）
SELF_ROWS = [
    ("测试基础", "Testing basics", "fault / error / failure 六小问 × 4 个程序",
     "fault / error / failure, six parts x 4 programs", "Ex-Test1Q.pdf", "",
     "D0 摸底", "D0 baseline"),
    ("测试基础", "Testing basics", "上题的参考答案（含完整 state 写法）",
     "Answer key for the above (full-state wording)", "Ex-Test1A.pdf", "",
     "批改", "marking"),
    ("图覆盖", "Graph coverage", "图覆盖练习与解答（四张图，求 TR 与测试路径）",
     "Graph coverage exercises and solutions", "Ex-Test2.pdf", "",
     "D1–D2", "D1–D2"),
    ("图覆盖", "Graph coverage", "Q1：四个图的 def/use、du-path 与覆盖准则",
     "Q1: def/use, du-paths and criteria on four graphs", "exer-student.pdf", "p16",
     "D2 手算", "D2 hand-work"),
    ("代码覆盖", "Code coverage", "Q6：statement / branch / condition 覆盖",
     "Q6: statement / branch / condition coverage", "exer-student.pdf", "p25",
     "D2 手算", "D2 hand-work"),
    ("变异测试", "Mutation testing", "Q1：给 mutant 写 reachability / infection / propagation 条件",
     "Q1: reachability / infection / propagation conditions", "exer-student.pdf", "p79",
     "D5 手算", "D5 hand-work"),
    ("变异测试", "Mutation testing", "Q2：为 mutant 2/4/5/6 设计 killing test",
     "Q2: design killing tests for mutants 2/4/5/6", "exer-student.pdf", "p79",
     "D5 手算", "D5 hand-work"),
    ("变异测试", "Mutation testing", "Q1–Q2 的解答（含 RIP 条件与测试值）",
     "Solutions to Q1-Q2 (RIP conditions and test values)", "mutationTesting.pdf", "",
     "D5 对照", "D5 check"),
    ("延伸阅读", "Further reading", "Ammann & Offutt 第 1 章：测试基础",
     "Ammann & Offutt Ch.1: testing foundations", "chapter1.pdf", "",
     "按需", "as needed"),
]

NOTE_META_EN = {
    "01-测试基础与覆盖": ("01 · Testing basics & coverage",
                      "fault/error/failure drills, graph coverage and prime paths, data-flow criteria, instrumentation"),
    "02-自动化测试生成": ("02 · Automated test generation",
                      "JUnit and assertion strength, oracle, Randoop, symbolic execution, concolic, EvoSuite fitness"),
    "03-定位-变异-修复": ("03 · Localisation, mutation, repair",
                      "Tarantula / Ochiai row by row, mutation operators and scores, GenProg/SPR/SemFix/Prophet"),
    "04-LLM与Harness": ("04 · LLM & Harness",
                     "LLM limits and the two strategies, harness elements and components, CoALA memory, three layers"),
}
MOCK_META_EN = {
    "模拟卷A-题目": ("Mock paper A · Questions", "100 marks / 120 minutes, 11 questions across all modules"),
    "模拟卷A-答案与评分": ("Mock paper A · Answers & marking", "Model answers, marking points and common mistakes"),
}

NOTE_META = {
    "01-测试基础与覆盖": ("01 · 测试基础与覆盖",
                      "fault/error/failure 六小问、图覆盖五准则与 prime path、数据流 ADC/AUC/ADUP、插桩"),
    "02-自动化测试生成": ("02 · 自动化测试生成",
                      "JUnit 与断言强弱、oracle、Randoop、符号执行树、concolic 手算、EvoSuite fitness"),
    "03-定位-变异-修复": ("03 · 定位 · 变异 · 修复",
                      "Tarantula / Ochiai 逐行手算、变异算子与 mutation score、GenProg/SPR/SemFix/Prophet"),
    "04-LLM与Harness": ("04 · LLM 与 Harness",
                     "LLM 的局限与两大策略、harness 四要素与六组件、CoALA 四类记忆、三层对比"),
}
MOCK_META = {
    "模拟卷A-题目": ("模拟卷 A · 题目", "100 分 / 120 分钟，11 题覆盖全部模块，适合 D9 全真模拟"),
    "模拟卷A-答案与评分": ("模拟卷 A · 答案与评分", "逐题标答 + 评分点拆解 + 常见错误清单"),
}

SELF = {
    "Ex-Test1Q": ("fault / error / failure 六小问 × 4 个程序（课程自测）",
                  "fault / error / failure, six parts × 4 programs", "D0 摸底", "D0 baseline"),
    "Ex-Test1A": ("上面那份的参考答案（含完整 state 写法）",
                  "Answer key for the above (including full-state wording)", "批改", "marking"),
    "Ex-Test2": ("Graph coverage 练习与解答（Ammann & Offutt Ch.1–2）",
                 "Graph coverage exercises and solutions", "D1–D2", "D1–D2"),
}

problems = []
warnings = []


def err(msg):
    problems.append(msg)


def _fix_inline_math(html):
    """作者把公式写成了行内代码（`\\frac{a}{b}`），转成 KaTeX 行内公式。"""
    def convert(seg):
        def repl(m):
            inner = m.group(1)
            if re.search(r"\\[A-Za-z]{2,}", inner):
                return '<span class="math-inline">\\(%s\\)</span>' % inner
            return m.group(0)
        return re.sub(r"<code>(.*?)</code>", repl, seg, flags=re.S)

    parts = re.split(r"(<pre>.*?</pre>)", html, flags=re.S)
    return "".join(p if p.startswith("<pre>") else convert(p) for p in parts)


def md_to_html(md_text):
    protected, store = protect_math(md_text)
    html = markdown.markdown(
        protected,
        extensions=["tables", "fenced_code", "sane_lists", "md_in_html"],
    )
    html = _fix_inline_math(html)
    return restore_math(html, store)


def first_heading(md_text, fallback):
    m = re.search(r"^#\s+(.+)$", md_text, re.M)
    return m.group(1).strip() if m else fallback


def first_para(md_text):
    lines = [l.strip() for l in md_text.split("\n")]
    for l in lines:
        if l and not l.startswith(("#", ">", "|", "-", "*", "`", "$", "1.")):
            return re.sub(r"[`*_]", "", l)[:110]
    return ""


# ---------------------------------------------------------------- questions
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
    if "$" in json.dumps(q, ensure_ascii=False):
        err("%s contains LaTeX '$'" % where)

    if q["type"] in ("single", "multi"):
        opts = q.get("options")
        if not isinstance(opts, list) or len(opts) < 2:
            err("%s needs options" % where)
            return False
        ans = q.get("answer")
        if not isinstance(ans, list) or not ans:
            err("%s answer must be a non-empty list" % where)
            return False
        if any(not isinstance(i, int) or i < 0 or i >= len(opts) for i in ans):
            err("%s answer index out of range" % where)
        if q["type"] == "single" and len(ans) != 1:
            err("%s single must have exactly 1 answer" % where)
        if q["type"] == "multi" and not (2 <= len(ans) < len(opts)):
            err("%s multi should have 2..n-1 answers" % where)
    elif q["type"] == "numeric":
        if not isinstance(q.get("answer"), str):
            err("%s numeric answer must be a string" % where)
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
        got = obj.get("items") or []
        ok = 0
        for q in got:
            if q.get("id") in seen:
                err("%s: duplicate id %s" % (path.name, q.get("id")))
                continue
            if validate_q(q, path.name):
                seen.add(q["id"])
                items.append(q)
                ok += 1
        print("  %-30s %3d parsed / %3d" % (path.name, ok, len(got)))
    items.sort(key=lambda q: (ORDER.index(q["topic"]), q["id"]))
    return items


def load_cards():
    path = DATA / "cards.json"
    if not path.exists():
        warnings.append("cards.json not found — cards.js will be empty")
        return []
    cards = json.loads(path.read_text(encoding="utf-8")).get("cards") or []
    seen, out = set(), []
    for c in cards:
        cid = c.get("id")
        if not cid or cid in seen:
            err("cards: duplicate/missing id %r" % cid)
            continue
        seen.add(cid)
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


# ---------------------------------------------------------------- doc pages
PAGE = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARIN5305</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2317627f'/%3E%3Ctext x='16' y='22' font-size='16' font-family='monospace' fill='white' text-anchor='middle'%3EA%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="../assets/style.css">
<link rel="stylesheet" href="../assets/vendor/katex/katex.min.css">
</head>
<body>
<main class="container">
  <p class="small"><a href="../%%BACK%%">← %%BACKLABEL%%</a> <span class="muted">· %%SOURCE%%</span></p>
  <div class="page-head"><div><h1>%%TITLE%%</h1><p>%%SUBTITLE%%</p></div></div>
  <article class="sheet">
%%BODY%%
  </article>
</main>
<script src="../assets/vendor/katex/katex.min.js"></script>
<script src="../assets/vendor/katex/auto-render.min.js"></script>
<script src="../assets/math-render.js"></script>
</body>
</html>
"""


def fill(tpl, **kw):
    """PAGE 用 %%KEY%% 占位（KaTeX 脚本里的花括号不能走 str.format）"""
    out = tpl
    for k, v in kw.items():
        out = out.replace("%%%s%%" % k.upper(), v)
    return out


def build_doc_pages(folder, tab):
    """content/<folder>/*.md (+ *.en.md) -> <folder>/*.html ; returns card entries"""
    src_dir = BASE / "content" / folder
    out_dir = BASE / folder
    out_dir.mkdir(exist_ok=True)
    cards = []
    files = sorted(f for f in src_dir.glob("*.md") if not f.stem.endswith(".en")) if src_dir.exists() else []
    for f in files:
        md = f.read_text(encoding="utf-8")
        title = first_heading(md, f.stem)
        back = "tests.html#" + tab if folder == "mock" else "docs.html#" + tab
        backlabel = "测试" if folder == "mock" else "研发"
        html = fill(PAGE, title=title, back=back, backlabel=backlabel,
                    source="源文件 content/%s/%s" % (folder, f.name),
                    subtitle=first_para(md), body=md_to_html(md))
        (out_dir / (f.stem + ".html")).write_text(html, encoding="utf-8")

        en_file = src_dir / (f.stem + ".en.md")
        title_en, desc_en, href_en = title, first_para(md), ""
        if en_file.exists():
            md_en = en_file.read_text(encoding="utf-8")
            title_en = first_heading(md_en, f.stem)
            desc_en = first_para(md_en)
            html_en = fill(PAGE, title=title_en, back=back, backlabel="Tests" if folder == "mock" else "Docs",
                           source="English edition",
                           subtitle=desc_en, body=md_to_html(md_en))
            (out_dir / (f.stem + ".en.html")).write_text(html_en, encoding="utf-8")
            href_en = folder + "/" + f.stem + ".en.html"

        meta_map = NOTE_META if folder == "notes" else MOCK_META
        short_title, desc = meta_map.get(f.stem, (title, first_para(md)))
        lines = len(md.splitlines())
        # reading time: 1 Chinese char ≈ 1/1.6 of a word, ~200 words/min
        cjk = len(re.findall(r"[\u4e00-\u9fff]", md))
        ascii_words = len(re.findall(r"[A-Za-z0-9_]+", md))
        mins_zh = max(2, round(cjk / 1.6 / 200 + ascii_words / 200))
        md_en_text = md_en if en_file.exists() else ""
        mins_en = max(2, round(len(md_en_text.split()) / 200)) if md_en_text else mins_zh
        cards.append({
            "href": folder + "/" + f.stem + ".html",
            "hrefEn": href_en,
            "title": short_title,
            "titleEn": (NOTE_META_EN if folder == "notes" else MOCK_META_EN).get(f.stem, (short_title, desc_en))[0],
            "desc": desc,
            "descEn": (NOTE_META_EN if folder == "notes" else MOCK_META_EN).get(f.stem, (short_title, desc_en))[1],
            "meta": "%d 行 · 约 %d 分钟" % (lines, mins_zh),
            "metaEn": "~%d lines · ~%d min read" % (lines, mins_en),
            "file": f.name,
        })
    return cards


def slide_entries():
    out = []
    slide_dir = BASE / "materials" / "slides"
    files = sorted(slide_dir.glob("*.pdf")) if slide_dir.exists() else []
    if not files:
        warnings.append("materials/slides is empty — the Slides tab will be empty")
    for f in files:
        meta = SLIDES.get(f.stem)
        if meta:
            zh, en, week, scope = meta
        else:
            zh, en, week, scope = f.stem, f.stem, "—", False
        out.append({
            "code": f.stem,
            "title": zh, "titleEn": en,
            "week": week, "scope": scope,
            "size": round(f.stat().st_size / 1048576, 1),
            "href": "materials/slides/" + f.name,
        })
    return out


def self_entries():
    """自测题列表：只收录本地确实存在的文件"""
    d = BASE / "materials" / "self-assessment"
    out = []
    for topic_zh, topic_en, item_zh, item_en, file, page, use_zh, use_en in SELF_ROWS:
        if not (d / file).exists():
            warnings.append("self-assessment missing: %s" % file)
            continue
        out.append({
            "topic": topic_zh, "topicEn": topic_en,
            "title": item_zh, "titleEn": item_en,
            "page": page,
            "use": use_zh, "useEn": use_en,
            "code": file.replace(".pdf", ""),
            "href": "materials/self-assessment/" + file,
        })
    return out


def build_materials(note_cards, mock_cards):
    """data/materials.js — lists rendered at runtime in either language"""
    payload = {
        "slides": slide_entries(),
        "self": self_entries(),
        "mock": [{"href": c["href"], "hrefEn": c["hrefEn"], "title": c["title"], "titleEn": c["titleEn"],
                  "desc": c["desc"], "descEn": c["descEn"], "meta": c["meta"], "metaEn": c["metaEn"],
                  "file": c["file"]} for c in mock_cards],
        "notes": [{"href": c["href"], "hrefEn": c["hrefEn"], "title": c["title"], "titleEn": c["titleEn"],
                   "desc": c["desc"], "descEn": c["descEn"], "meta": c["meta"], "metaEn": c["metaEn"]}
                  for c in note_cards],
    }
    text = "window.MATERIALS = %s;\n" % json.dumps(payload, ensure_ascii=False, indent=1)
    (DATA / "materials.js").write_text(text, encoding="utf-8")
    return len(text), len(payload["slides"]), len(payload["self"])


def sheet_sections(path):
    p = BASE / "content" / path
    if not p.exists():
        return ""
    body = md_to_html(p.read_text(encoding="utf-8").replace("<!--PAGEBREAK-->", ""))
    parts = re.split(r"(?=<h2>)", body)
    out = []
    for part in parts:
        part = part.strip()
        if not part:
            continue
        out.append('<section class="sheet-sec">%s</section>' % part if part.startswith("<h2>") else part)
    return "\n".join(out)


def build_docs():
    tpl = (BASE / "templates" / "docs.tpl.html").read_text(encoding="utf-8")
    html = (tpl
            .replace("{{SHEET}}", sheet_sections("速查.md"))
            .replace("{{SHEET_EN}}", sheet_sections("速查.en.md")))
    (BASE / "docs.html").write_text(html, encoding="utf-8")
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
        print("  %-16s %3d  %s" % (t, sum(c.values()), " ".join("%s=%d" % (k, v) for k, v in sorted(c.items()))))

    qsize = write_js("questions.js", "QUESTIONS", questions)
    csize = write_js("cards.js", "CARDS", cards)

    note_cards = build_doc_pages("notes", "notes")
    mock_cards = build_doc_pages("mock", "mock")
    dsize = build_docs()
    msize, nslides, nself = build_materials(note_cards, mock_cards)

    print("\nWrote:")
    print("  data/questions.js        %4d questions (%.1f KB)" % (len(questions), qsize / 1024))
    print("  data/cards.js            %4d cards     (%.1f KB)" % (len(cards), csize / 1024))
    print("  docs.html                %d note + %d mock docs (%.1f KB)" % (len(note_cards), len(mock_cards), dsize / 1024))
    print("  notes/*.html             %d pages" % len(note_cards))
    print("  mock/*.html              %d pages" % len(mock_cards))
    print("  data/materials.js        %d slides, %d self-assessment docs (%.1f KB)" % (nslides, nself, msize / 1024))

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
