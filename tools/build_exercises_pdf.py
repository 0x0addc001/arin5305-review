#!/usr/bin/env python3
"""把 testing 部分的自测题与解答排成一份可打印的 PDF（A4 横向、2-up）。

特点
  * 每张纸并排 2 页原稿；裁掉原稿白边后重新贴合，字更大
  * 原书留白页（只有 "Instructor Solution Only"）用自推解答原位替换
  * (a) "Draw the graph" 这类只写了 "see the graph tool" 的，补上真正的图
  * 目录/分隔页一律不要，内容顺序即原书顺序

    python3 tools/build_exercises_pdf.py

输出：materials/self-assessment/自测.pdf（仅本地，不入仓库）
"""
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import pymupdf

BASE = Path(__file__).resolve().parent.parent
SRC = BASE / "materials" / "self-assessment"
OUT = SRC / "自测.pdf"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

A4_W, A4_H = 841.89, 595.28          # A4 横向
SRC_W, SRC_H = 612, 792              # 原稿 Letter
GAP = 10
MARGIN = 8                           # 左右留白
MARGIN_TOP = 8
MARGIN_BOTTOM = 20                   # 底部多留一点给页脚页码
PAD = 8


# ------------------------------------------------------------------ Chrome 渲染
def chrome_pdf(html: str, w_mm: float = 216, h_mm: float = 279) -> str:
    tmp = tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8")
    tmp.write(html.replace("__PAGE__", "%gmm %gmm" % (w_mm, h_mm)))
    tmp.close()
    out = tempfile.NamedTemporaryFile("wb", suffix=".pdf", delete=False).name
    prof = str(BASE / ".chrome-profile")
    os.makedirs(prof, exist_ok=True)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
                    "--disable-crash-reporter", "--no-pdf-header-footer",
                    "--user-data-dir=" + prof, "--print-to-pdf=" + out,
                    "file://" + tmp.name], check=True, capture_output=True)
    os.unlink(tmp.name)
    return out


# ------------------------------------------------------------------ 四个图
GW, GH, GR = 345, 235, 13

GRAPHS = {
    "I": dict(
        nodes={0: (25, 110), 1: (90, 110), 7: (90, 55), 2: (160, 110),
               3: (160, 55), 4: (160, 175), 5: (250, 175), 6: (310, 110)},
        edges=[(0, 1), (1, 2), (1, 7), (2, 3), (3, 2), (2, 4), (4, 5), (4, 6), (5, 6), (6, 1)],
        curves={(6, 1): (200, 22)},
        defs={0, 3}, uses={5, 7},
        meta="N={0…7}, N0={0}, Nf={7}, def(0)=def(3)=use(5)=use(7)={x}"),
    "II": dict(
        nodes={1: (25, 120), 2: (90, 120), 3: (155, 80), 4: (240, 45),
               5: (155, 175), 6: (250, 120)},
        edges=[(1, 2), (2, 3), (2, 6), (3, 4), (3, 5), (4, 5), (5, 2)],
        curves={},
        defs={1, 3}, uses={3, 6},
        meta="N={1…6}, N0={1}, Nf={6}, def(x)={1,3}, use(x)={3,6}（3 的 use 先于 def）"),
    "III": dict(
        nodes={1: (25, 120), 2: (90, 120), 3: (160, 120), 4: (240, 80),
               5: (240, 175), 6: (90, 45)},
        edges=[(1, 2), (2, 3), (3, 4), (3, 5), (4, 5), (5, 2), (2, 6)],
        curves={(5, 2): (165, 218)},
        defs={1, 4}, uses={3, 5, 6},
        meta="N={1…6}, N0={1}, Nf={6}, def(x)={1,4}, use(x)={3,5,6}"),
    "IV": dict(
        nodes={1: (25, 120), 2: (90, 120), 3: (155, 80), 4: (240, 45),
               5: (155, 175), 6: (250, 120)},
        edges=[(1, 2), (2, 3), (2, 6), (3, 4), (3, 5), (4, 5), (5, 2)],
        curves={},
        defs={1, 5}, uses={5, 6},
        meta="N={1…6}, N0={1}, Nf={6}, def(x)={1,5}, use(x)={5,6}（5 的 use 先于 def）"),
}


def svg_graph(g) -> str:
    nodes, edges, curves = g["nodes"], g["edges"], g["curves"]
    out = ['<svg viewBox="0 0 %d %d" width="100%%" xmlns="http://www.w3.org/2000/svg">' % (GW, GH),
           '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" '
           'markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#444"/></marker></defs>']
    seen = set()
    for a, b in edges:
        x1, y1 = nodes[a]
        x2, y2 = nodes[b]
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy) or 1
        ux, uy = dx / L, dy / L
        ex, ey = x2 - ux * (GR + 3), y2 - uy * (GR + 3)
        sx, sy = x1 + ux * GR, y1 + uy * GR
        if (a, b) in curves:
            cx, cy = curves[(a, b)]
            out.append('<path d="M %.1f,%.1f Q %d,%d %.1f,%.1f" fill="none" stroke="#444" '
                       'stroke-width="1.3" marker-end="url(#a)"/>' % (sx, sy, cx, cy, ex, ey))
        else:
            off = 0
            if (b, a) in edges:
                off = 6 if (a, b) not in seen else -6
            px, py = -uy * off, ux * off
            out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#444" '
                       'stroke-width="1.3" marker-end="url(#a)"/>'
                       % (sx + px, sy + py, ex + px, ey + py))
        seen.add((a, b))
    for n, (x, y) in nodes.items():
        fill = "#dcebf4" if n in g["defs"] else "#ffffff"
        stroke = "#b5761f" if n in g["uses"] else "#333"
        sw = 2.4 if n in g["uses"] else 1.3
        out.append('<circle cx="%d" cy="%d" r="%d" fill="%s" stroke="%s" stroke-width="%s"/>'
                   % (x, y, GR, fill, stroke, sw))
        out.append('<text x="%d" y="%d" text-anchor="middle" font-family="Helvetica" '
                   'font-size="12" fill="#111">%s</text>' % (x, y + 4, n))
    out.append("</svg>")
    return "".join(out)


def graphs_page() -> str:
    cells = []
    for name in ("I", "II", "III", "IV"):
        g = GRAPHS[name]
        cells.append(
            '<div class="cell"><div class="cap">Graph %s</div>%s<div class="meta">%s</div></div>'
            % (name, svg_graph(g), g["meta"]))
    html = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
@page { size: __PAGE__; margin: 9mm 8mm; }
html,body { margin:0; }
body { font-family:-apple-system,"PingFang SC",Helvetica,Arial,sans-serif; font-size:9.2pt; color:#111; }
h1 { font-size:13pt; color:#17627f; margin:0 0 2pt; }
.lead { color:#555; font-size:9.2pt; margin-bottom:6pt; line-height:1.45; }
.grid { display:grid; grid-template-columns:1fr 1fr; gap:7pt 10pt; }
.cell { border:1px solid #dbe6ec; border-radius:4pt; padding:4pt 6pt 5pt; }
.cap { font-weight:700; color:#17627f; font-size:10pt; margin-bottom:2pt; }
.meta { font-size:8.8pt; color:#444; margin-top:3pt; line-height:1.4; }
.legend { margin-top:8pt; font-size:9.2pt; color:#333; line-height:1.5; }
.sw { display:inline-block; width:10pt; height:10pt; border-radius:50%; vertical-align:-2pt; }
</style></head><body>
<h1>(a) 四个图的画法</h1>
<div class="lead">原书对 (a) 只写 “See the graph tool at http://www.introsoftwaretesting.com”，并没有真画图。下面按题目给的
N / N0 / Nf / E 画出四个图（有向边，箭头指向后继节点），可以直接抄到答题纸上。</div>
<div class="grid">__CELLS__</div>
<div class="legend">
<span class="sw" style="background:#dcebf4;border:1.3px solid #333"></span> 蓝底 = def(x)　
<span class="sw" style="border:2.4px solid #b5761f;background:#fff"></span> 橙圈 = use(x)　
每个图都只有一个初始节点（入度为 0）、一个终止节点（出度为 0）。
</div></body></html>"""
    return html.replace("__CELLS__", "".join(cells))


# ------------------------------------------------------------------ 补充解答
SOL_HEAD = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
@page { size: __PAGE__; margin: 10mm 11mm; }
html,body { margin:0; }
body { font-family:-apple-system,"PingFang SC",Helvetica,Arial,sans-serif; font-size:10.2pt; color:#111; line-height:1.45; }
h1 { font-size:13pt; color:#17627f; margin:0 0 3pt; }
h2 { font-size:10.4pt; color:#17627f; margin:9pt 0 3pt; }
.lead { color:#555; font-size:8.6pt; margin-bottom:6pt; }
table { border-collapse:collapse; width:100%%; margin:3pt 0 6pt; font-size:9.8pt; }
th,td { border:1px solid #cfdde5; padding:2.5pt 4pt; text-align:left; vertical-align:top; }
th { background:#f2f7fa; font-weight:600; }
td.n { width:16pt; text-align:center; color:#17627f; font-weight:600; }
code { font-family:"SF Mono",Menlo,monospace; font-size:9.2pt; }
.ans { margin:3pt 0; }
.warn { background:#f5f9fb; border-left:3px solid #17627f; padding:5pt 8pt; font-size:8.6pt; margin-bottom:6pt; }
</style></head><body>"""

SOL_II = SOL_HEAD + """
<h1>Graph II · 补充解答</h1>
<div class="lead">原书 p.18 只印了 “Instructor Solution Only”。以下按 A&amp;O 的定义推导，写法与 p.17（Graph I）、p.19（Graph III）的官方解答一致；<b>不是官方答案</b>。</div>
<div class="warn">关键约定：题目注明 “the use of x at node 3 precedes the def”，所以 node 3 的 def 会在<b>下一次</b>经过 node 3 时被 use —— 这才产生 (3,3) 型的 du-path。</div>

<h2>(a) 图</h2>
<p>边集：<code>1→2</code>，<code>2→{3,6}</code>，<code>3→{4,5}</code>，<code>4→5</code>，<code>5→2</code>。画法见前面的“四个图的画法”页（Graph II 那格）。</p>

<h2>(b) 关于 x 的 du-paths（6 条）</h2>
<table>
<tr><th></th><th>du-path</th><th>def → use</th><th>说明</th></tr>
<tr><td class="n">i</td><td>[1,2,3]</td><td>1→3</td><td>唯一的 def 1 到 use 3 的 def-clear 简单路径</td></tr>
<tr><td class="n">ii</td><td>[1,2,6]</td><td>1→6</td><td>经过 3 的路径都被 3 处的 def 打断</td></tr>
<tr><td class="n">iii</td><td>[3,5,2,6]</td><td>3→6</td><td>从 3 到 6，经 5</td></tr>
<tr><td class="n">iv</td><td>[3,4,5,2,6]</td><td>3→6</td><td>从 3 到 6，经 4</td></tr>
<tr><td class="n">v</td><td>[3,5,2,3]</td><td>3→3</td><td>下一圈回到 3 时 use 上一圈 def（经 5）</td></tr>
<tr><td class="n">vi</td><td>[3,4,5,2,3]</td><td>3→3</td><td>同上（经 4）</td></tr>
</table>

<h2>(c) 每条测试路径 tour 了哪些 du-path</h2>
<table>
<tr><th>测试路径</th><th>direct tour</th><th>with sidetrip</th></tr>
<tr><td><code>t1=[1,2,6]</code></td><td>ii</td><td>—</td></tr>
<tr><td><code>t2=[1,2,3,4,5,2,3,5,2,6]</code></td><td>i, iii, vi</td><td>iv（在 2 与 6 之间绕 3,5,2）</td></tr>
<tr><td><code>t3=[1,2,3,5,2,3,4,5,2,6]</code></td><td>i, iv, v</td><td>iii（在 2 与 6 之间绕 3,4,5,2）</td></tr>
<tr><td><code>t4=[1,2,3,5,2,6]</code></td><td>i, iii</td><td>—</td></tr>
</table>

<h2>(d) all-defs（只算 direct tour）</h2>
<div class="ans"><b>{t2}</b>（或 {t3}、{t4}）。t2 直接 tour 了 i（覆盖 def 1）与 iii（覆盖 def 3），一个测试即可满足所有 def。</div>

<h2>(e) all-uses</h2>
<div class="ans"><b>{t1, t2}</b>（或 {t1, t3}）。(1,3) 靠 i；(1,6) 只有 t1 的 ii；(3,6) 靠 iii；(3,3) 靠 vi。ii 只有 t1 tour，所以 t1 必需。</div>

<h2>(f) all-du-paths</h2>
<div class="ans"><b>{t1, t2, t3}</b>。iv 只有 t3、v 只有 t3、vi 只有 t2、ii 只有 t1 → 这三条都必须选。</div>
</body></html>"""

SOL_IV = SOL_HEAD + """
<h1>Graph IV · 补充解答</h1>
<div class="lead">原书 p.20 只印了 “Instructor Solution Only”。以下按 A&amp;O 的定义推导，<b>不是官方答案</b>。</div>
<div class="warn">关键约定：题目注明 “the use of x at node 5 precedes the def”，所以 (5,5) 型 du-path 存在；node 5 的 def 在 use 之后才发生。</div>

<h2>(a) 图</h2>
<p>边集：<code>1→2</code>，<code>2→{3,6}</code>，<code>3→{4,5}</code>，<code>4→5</code>，<code>5→2</code>（与 Graph II 完全相同，只是 def/use 位置不同）。画法见“四个图的画法”页（Graph IV 那格）。</p>

<h2>(b) 关于 x 的 du-paths（6 条）</h2>
<table>
<tr><th></th><th>du-path</th><th>def → use</th><th>说明</th></tr>
<tr><td class="n">i</td><td>[1,2,3,5]</td><td>1→5</td><td>到 5 时先 use 再 def，路径可在 5 结束</td></tr>
<tr><td class="n">ii</td><td>[1,2,3,4,5]</td><td>1→5</td><td>同上，经 4</td></tr>
<tr><td class="n">iii</td><td>[1,2,6]</td><td>1→6</td><td>唯一不经过 5 的路径</td></tr>
<tr><td class="n">iv</td><td>[5,2,6]</td><td>5→6</td><td>5 的 def 到 6 的 use</td></tr>
<tr><td class="n">v</td><td>[5,2,3,5]</td><td>5→5</td><td>下一圈回到 5 时 use 上一圈 def（经 3）</td></tr>
<tr><td class="n">vi</td><td>[5,2,3,4,5]</td><td>5→5</td><td>同上（经 4）</td></tr>
</table>

<h2>(c) 每条测试路径 tour 了哪些 du-path</h2>
<table>
<tr><th>测试路径</th><th>direct tour</th><th>with sidetrip</th></tr>
<tr><td><code>t1=[1,2,6]</code></td><td>iii</td><td>—</td></tr>
<tr><td><code>t2=[1,2,3,4,5,2,3,5,2,6]</code></td><td>ii, iv, v</td><td>i（3 与 5 之间插 4）、iii（2 与 6 之间绕一圈）</td></tr>
<tr><td><code>t3=[1,2,3,5,2,3,4,5,2,6]</code></td><td>i, iv, vi</td><td>iii、v（在 3 与 5 之间插 4）</td></tr>
</table>

<h2>(d) all-defs</h2>
<div class="ans"><b>{t2}</b>（或 {t3}）。t2 直接 tour ii（def 1）与 iv、v（def 5）；t3 直接 tour i 与 iv、vi。两者都只要一个测试。</div>

<h2>(e) all-uses</h2>
<div class="ans"><b>{t1, t2}</b>（或 {t1, t3}）。(1,5) 需 i 或 ii；(1,6) 只有 iii（只有 t1）；(5,6) 需 iv；(5,5) 需 v 或 vi。iii 独占 t1，所以 t1 必需。</div>

<h2>(f) all-du-paths</h2>
<div class="ans"><b>{t1, t2, t3}</b>。ii 只有 t2、v 只有 t2、vi 只有 t3、iii 只有 t1 → 三条全要。</div>
</body></html>"""



# ------------------------------------------------------------------ Figure 5.1
FIG51 = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
@page { size: __PAGE__; margin: 11mm 12mm; }
html,body { margin:0; }
body { font-family:-apple-system,"PingFang SC",Helvetica,Arial,sans-serif; font-size:9.6pt; color:#111; line-height:1.4; }
h1 { font-size:13pt; color:#17627f; margin:0 0 2pt; }
.sub { color:#555; font-size:8.8pt; margin-bottom:8pt; }
table.fig { border-collapse:collapse; width:100%; }
table.fig td { padding:1.2pt 4pt; vertical-align:top; }
td.mk { width:30pt; text-align:right; color:#b5761f; font-weight:700; font-size:9.4pt; }
td.code { font-family:"SF Mono",Menlo,monospace; font-size:9.8pt; white-space:pre; }
td.note { color:#555; font-size:9pt; font-style:italic; }
tr.orig td.code { color:#8a8a8a; font-style:italic; }
tr.orig td.mk { color:#c0392b; font-size:8.6pt; }
tr.mut td.code { background:#fdf6e9; }
tr.mut td.code b { color:#17627f; }
.gap td { height:5pt; }
.legend { margin-top:10pt; border-top:1px solid #cfdde5; padding-top:6pt; font-size:8.8pt; }
.legend b { color:#17627f; }
.legend table { border-collapse:collapse; margin-top:4pt; }
.legend td { padding:1.5pt 6pt 1.5pt 0; font-size:8.6pt; }
</style></head><body>
<h1>Figure 5.1　Min() 与内嵌的 6 个 mutants</h1>
<div class="sub">§5.2 的题目问的是 “kill mutants 2, 4, 5, and 6 in Figure 5.1” —— 原书这一页没有图，下面是这门课 19-Mutation 讲义里的 Figure 5.1：原程序用灰色斜体 + 红字「原」标出被替换的行，橙色 Δk 是第 k 个 mutant。</div>

<table class="fig">
<tr><td class="mk"></td><td class="code">int Min (int A, int B)</td><td></td></tr>
<tr><td class="mk"></td><td class="code">{</td><td></td></tr>
<tr><td class="mk"></td><td class="code">    int minVal;</td><td></td></tr>
<tr class="orig"><td class="mk">原</td><td class="code">    minVal = A;</td><td class="note">原语句</td></tr>
<tr class="mut"><td class="mk">Δ1</td><td class="code">    minVal = <b>B</b>;</td><td class="note">换成另一个变量</td></tr>
<tr class="orig"><td class="mk">原</td><td class="code">    if (B &lt; A)</td><td class="note">原语句</td></tr>
<tr class="mut"><td class="mk">Δ2</td><td class="code">    if (B <b>&gt;</b> A)</td><td class="note">换关系运算符</td></tr>
<tr class="mut"><td class="mk">Δ3</td><td class="code">    if (B &lt; <b>minVal</b>)</td><td class="note">换变量（与 Δ2 同一行的不同变异）</td></tr>
<tr><td class="mk"></td><td class="code">    {</td><td></td></tr>
<tr class="orig"><td class="mk">原</td><td class="code">        minVal = B;</td><td class="note">原语句（Δ4、Δ5、Δ6 都替换这一行）</td></tr>
<tr class="mut"><td class="mk">Δ4</td><td class="code">        <b>Bomb ()</b>;</td><td class="note">被执行到就立即崩溃</td></tr>
<tr class="mut"><td class="mk">Δ5</td><td class="code">        minVal = <b>A</b>;</td><td class="note">换成另一个变量（与 Δ1 同一想法）</td></tr>
<tr class="mut"><td class="mk">Δ6</td><td class="code">        minVal = <b>failOnZero (B)</b>;</td><td class="note">B==0 时立即崩溃，否则什么都不做</td></tr>
<tr><td class="mk"></td><td class="code">    }</td><td></td></tr>
<tr><td class="mk"></td><td class="code">    return (minVal);</td><td></td></tr>
<tr><td class="mk"></td><td class="code">} // end Min</td><td></td></tr>
</table>

<div class="legend">
<b>六个 mutant 的语义</b>（和 mutationTesting.pdf 的解答对得上）：
<table>
<tr><td>Δ1</td><td>把 <code>minVal = A</code> 换成 <code>minVal = B</code> —— 两个变量不同值时才“感染”</td></tr>
<tr><td>Δ2</td><td>把 <code>B &lt; A</code> 换成 <code>B &gt; A</code> —— 整个谓词结果变反，必然传播</td></tr>
<tr><td>Δ3</td><td>把 <code>B &lt; A</code> 换成 <code>B &lt; minVal</code>，而上一句刚把 A 赋给 minVal ⇒ 与原文等价（杀不死）</td></tr>
<tr><td>Δ4</td><td><code>Bomb()</code> —— 只要执行到就抛运行时异常（等价于“立刻失败”）</td></tr>
<tr><td>Δ5</td><td>把 <code>minVal = B</code> 换成 <code>minVal = A</code> —— 依赖进入 if 体前 minVal 已经被改过</td></tr>
<tr><td>Δ6</td><td><code>failOnZero(B)</code> —— B 为 0 才失败，否则返回 B（弱变异里要看它的返回值）</td></tr>
</table>
</div>
</body></html>"""


# ------------------------------------------------------------------ 页面计划
# ("src", 文件, 页号) 或 ("syn", 标题, HTML)
PAGES = [
    ("src", "Ex-Test1Q.pdf", 1),
    ("src", "Ex-Test1A.pdf", 1), ("src", "Ex-Test1A.pdf", 2),
    ("src", "Ex-Test1A.pdf", 3), ("src", "Ex-Test1A.pdf", 4),

    ("src", "Ex-Test2.pdf", 1),

    ("src", "exer-student.pdf", 16),
    ("syn", "附图：(a) 四个图怎么画", None),          # None = graphs_page()
    ("src", "exer-student.pdf", 17),
    ("syn", "Graph II 补充解答（原书 p.18 未给）", SOL_II),
    ("src", "exer-student.pdf", 19),
    ("syn", "Graph IV 补充解答（原书 p.20 未给）", SOL_IV),

    ("src", "exer-student.pdf", 25), ("src", "exer-student.pdf", 26),
    ("src", "exer-student.pdf", 27), ("src", "exer-student.pdf", 28),

    ("syn", "Figure 5.1：Min() 的 6 个 mutants", FIG51),
    ("src", "exer-student.pdf", 79),
    ("src", "mutationTesting.pdf", 1), ("src", "mutationTesting.pdf", 2),
]


def content_rect(page):
    rects = [pymupdf.Rect(b[:4]) for b in page.get_text("blocks")]
    for img in page.get_images(full=True):
        try:
            rects.extend(page.get_image_rects(img[0]))
        except Exception:
            pass
    if not rects:
        return page.rect
    box = rects[0]
    for r in rects[1:]:
        box |= r
    return (box + (-PAD, -PAD, PAD, PAD)) & page.rect


def main():
    docs, synths = {}, {}
    for item in PAGES:
        if item[0] == "src" and item[1] not in docs:
            docs[item[1]] = pymupdf.open(str(SRC / item[1]))
        if item[0] == "syn":
            html = graphs_page() if item[2] is None else item[2]
            doc = pymupdf.open(chrome_pdf(html))
            if len(doc) != 1:
                raise SystemExit("synthetic page %r spilled onto %d pages" % (item[1], len(doc)))
            synths[item[1]] = doc

    half_w = (A4_W - 2 * MARGIN - GAP) / 2
    box_h = A4_H - MARGIN_TOP - MARGIN_BOTTOM
    out = pymupdf.open()
    sheet, slot = None, 0
    bookmarks = []

    for idx, item in enumerate(PAGES):
        if item[0] == "src":
            src, pno = docs[item[1]], item[2] - 1
            page, crop = src[pno], True
        else:
            src, pno = synths[item[1]], 0
            page, crop = src[0], True

        if slot == 0:
            sheet = out.new_page(width=A4_W, height=A4_H)
        area = pymupdf.Rect(MARGIN + slot * (half_w + GAP), MARGIN_TOP,
                            MARGIN + slot * (half_w + GAP) + half_w, MARGIN_TOP + box_h)
        r = content_rect(page) if crop else page.rect
        s = min(area.width / r.width, area.height / r.height)
        w, h = r.width * s, r.height * s
        dst = pymupdf.Rect(area.x0 + (area.width - w) / 2, area.y0 + (area.height - h) / 2,
                           area.x0 + (area.width + w) / 2, area.y0 + (area.height + h) / 2)
        sheet.show_pdf_page(dst, src, pno, clip=r)
        if item[0] == "syn":
            bookmarks.append([1, item[1], 1 + idx // 2])
        slot = (slot + 1) % 2

    # 页脚居中页码  i/n
    total = len(out)
    for i, page in enumerate(out, 1):
        label = "%d/%d" % (i, total)
        w = pymupdf.get_text_length(label, fontname="helv", fontsize=8.5)
        page.insert_text((A4_W / 2 - w / 2, A4_H - 10), label,
                         fontname="helv", fontsize=8.5, color=(0.42, 0.42, 0.42))

    out.set_metadata({"title": "ARIN5305 自测",
                      "subject": "ARIN5305 self-assessment: exercises and solutions (testing part)",
                      "creator": "ARIN5305 review site"})
    out.set_toc(bookmarks)
    out.save(OUT, deflate=True, garbage=4)
    print("wrote", OUT, "| sheets:", len(out))
    for b in bookmarks:
        print("   ", b[2], b[1])


if __name__ == "__main__":
    main()
