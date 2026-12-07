#!/usr/bin/env python3
"""把 testing 部分的自测题与解答合并成一个「能少打印几页」的 PDF。

排版策略
  * A4 横向，每张纸并排放 2 页原稿（2-up），缩放约 0.65，中间一条细线分隔
  * 不插分隔页；原书中只有 "Instructor Solution Only" 的整页直接省略
  * 第 1 页是横向封面 + 目录（页码与输出页一致）

    python3 tools/build_exercises_pdf.py

输出：materials/self-assessment/自测.pdf（仅本地，不入仓库）
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import pymupdf
from pypdf import PdfReader

BASE = Path(__file__).resolve().parent.parent
SRC = BASE / "materials" / "self-assessment"
OUT = SRC / "自测.pdf"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

WITH_COVER = False                   # 是否插入封面 + 目录页（默认不要，直接上内容）
A4_W, A4_H = 841.89, 595.28          # A4 横向
GAP = 10                             # 两页之间留白
MARGIN = 8
PAD = 8                              # 裁掉原稿白边时保留的余量

SECTIONS = [
    # 只收课程 Self Assessment Center 明确指派的题：Q1 p16 / Q6 p25 / Q1–Q2 p79
    ("第一部分 · 测试基础：fault / error / failure", "Part 1 · Basics", [
        ("题目：4 个程序，六小问 a–f", "Ex-Test1Q.pdf", [1]),
        ("参考答案", "Ex-Test1A.pdf", [1, 2, 3, 4]),
    ]),
    ("第二部分 · 图覆盖", "Part 2 · Graph coverage", [
        ("Ex-Test2：Q7 图的测试路径与覆盖", "Ex-Test2.pdf", [1]),
        ("A&O §2.2.3 Q1：四个图的 def/use、du-path（p.16–19）", "exer-student.pdf", [16, 17, 19]),
    ]),
    ("第三部分 · 代码覆盖", "Part 3 · Code coverage", [
        ("A&O §2.3 Q6：fmtRewrap()（题干 p.25、代码 p.26、解答 p.27–28）", "exer-student.pdf", [25, 26, 27, 28]),
    ]),
    ("第四部分 · 变异测试", "Part 4 · Mutation testing", [
        ("A&O §5.2 Q1（R/I/P 条件）、Q2（killing test）", "exer-student.pdf", [79]),
        ("Q1–Q2 参考答案", "mutationTesting.pdf", [1, 2]),
    ]),
]

COVER = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<style>
  @page {{ size: 297mm 210mm; margin: 13mm 15mm; }}
  html, body {{ margin: 0; }}
  body {{ font-family: -apple-system, "PingFang SC", Helvetica, Arial, sans-serif;
         color: #111; font-size: 10.5pt; line-height: 1.5; }}
  h1 {{ font-size: 20pt; margin: 0 0 3pt; color: #17627f; }}
  .sub {{ color: #555; font-size: 9.6pt; margin-bottom: 10pt; }}
  table {{ width: 100%; border-collapse: collapse; font-size: 9.4pt; }}
  td, th {{ padding: 3pt 5pt; border-bottom: 1px solid #e3eaef; text-align: left; vertical-align: top; }}
  th {{ color: #555; font-size: 8.6pt; font-weight: 600; border-bottom: 1px solid #cfdde5; }}
  td.pg {{ text-align: right; white-space: nowrap; color: #17627f; font-weight: 700; width: 40pt; }}
  tr.sec td {{ padding-top: 8pt; color: #17627f; font-weight: 600; border-bottom: none; }}
  .note {{ margin-top: 10pt; padding: 6pt 9pt; background: #f5f9fb;
           border-left: 3px solid #17627f; font-size: 8.8pt; color: #333; }}
  .foot {{ margin-top: 8pt; font-size: 8.2pt; color: #777; }}
</style></head><body>
  <h1>ARIN5305 自测</h1>
  <div class="sub">Artificial Intelligence in Software Engineering · 考试 2026-12-10 19:00–21:00 · Rm 1527, Lift 22<br>
  Exercises &amp; solutions for the testing part · 每张纸并排 2 页（A4 横向），共 {pages} 张</div>

  <table>
    <tr><th>内容</th><th style="text-align:right">页</th></tr>
{toc}
  </table>

  <div class="note">
    <b>说明</b>：只保留了有实际内容的页——原书中仅印 “Instructor Solution Only” 的整页已省略（约 2 页），
    也不再插入部分分隔页；题目与解答按原书顺序相邻。部分小问在学生版里没有答案，需自行推导或问 TA。<br>
    <b>Note</b>: near-blank pages that only said “Instructor Solution Only” were dropped (2 pages) and no section
    divider pages are used, so questions and answers sit side by side as in the original book.
  </div>

  <div class="foot">来源：课程 Self Assessment Center（testing 部分）· 仅供个人复习使用，请勿传播</div>
</body></html>
"""


def chrome_pdf(html: str) -> str:
    tmp = tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8")
    tmp.write(html)
    tmp.close()
    out = tempfile.NamedTemporaryFile("wb", suffix=".pdf", delete=False).name
    profile = str(BASE / ".chrome-profile")
    os.makedirs(profile, exist_ok=True)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
                    "--disable-crash-reporter", "--no-pdf-header-footer",
                    "--user-data-dir=" + profile, "--print-to-pdf=" + out,
                    "file://" + tmp.name], check=True, capture_output=True)
    os.unlink(tmp.name)
    return out


def content_rect(page):
    """原稿页面里真正有内容的区域（文字块 + 图片），用来裁掉四周白边。"""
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



APPENDIX = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<style>
  @page { size: 297mm 210mm; margin: 11mm 13mm; }
  html, body { margin: 0; }
  body { font-family: -apple-system, "PingFang SC", Helvetica, Arial, sans-serif;
         color: #111; font-size: 9.4pt; line-height: 1.4; }
  h1 { font-size: 14pt; color: #17627f; margin: 0 0 3pt; }
  h2 { font-size: 10.6pt; color: #17627f; margin: 9pt 0 4pt; }
  .lead { color: #555; font-size: 8.8pt; margin-bottom: 6pt; }
  table { border-collapse: collapse; width: 100%; margin: 4pt 0 6pt; font-size: 9pt; }
  th, td { border: 1px solid #cfdde5; padding: 2pt 4pt; text-align: left; vertical-align: top; }
  th { background: #f2f7fa; color: #333; font-weight: 600; }
  td.n { width: 16pt; text-align: center; color: #17627f; font-weight: 600; }
  code { font-family: "SF Mono", Menlo, monospace; font-size: 8.4pt; }
  .ans { margin: 2pt 0 4pt; }
  .warn { background: #f5f9fb; border-left: 3px solid #17627f; padding: 5pt 8pt; font-size: 8.8pt; }
  .pb { page-break-before: always; }
</style></head><body>

<h1>补充：§2.2.3 Q1 的 Graph II / Graph IV 答案</h1>
<div class="lead">原书学生版把这两个图的解答印成 “Instructor Solution Only”（p.18、p.20）。下面是我按 A&amp;O 的定义补的推导，
写法和 p.17（Graph I）/ p.19（Graph III）的官方解答一致，供核对，<b>不是官方答案</b>。</div>

<div class="warn">
<b>用到的两个约定</b>：① du-path = 从 def 到 use 的<b>简单</b>路径，且中间不经过 x 的其它 def（def-clear）；
② 题目注明 “the use of x at node k precedes the def”，因此 <code>k</code> 处的 def 可以被<b>下一次</b>经过 <code>k</code> 的 use 使用
—— 这会产生 (k,k) 型的 du-path（Graph II 的节点 3、Graph IV 的节点 5）。
</div>

<h2>Graph II　N={1…6}, N0={1}, Nf={6}, E={(1,2),(2,3),(2,6),(3,4),(3,5),(4,5),(5,2)}, def={1,3}, use={3,6}（3 处 use 先于 def）</h2>

<b>(a) 图</b>：<code>1→2</code>，<code>2→{3,6}</code>，<code>3→{4,5}</code>，<code>4→5</code>，<code>5→2</code>；只有一个初始节点 1、一个终止节点 6。

<b>(b) 关于 x 的 du-paths</b>（6 条）
<table>
  <tr><th></th><th>du-path</th><th>def → use</th><th>为什么没有更多</th></tr>
  <tr><td class="n">i</td><td>[1,2,3]</td><td>1→3</td><td>唯一一条 def 1 到 use 3 的 def-clear 简单路径</td></tr>
  <tr><td class="n">ii</td><td>[1,2,6]</td><td>1→6</td><td>经 3 的路径都被 3 处的 def 打断</td></tr>
  <tr><td class="n">iii</td><td>[3,5,2,6]</td><td>3→6</td><td>从 3 到 6，经 5</td></tr>
  <tr><td class="n">iv</td><td>[3,4,5,2,6]</td><td>3→6</td><td>从 3 到 6，经 4</td></tr>
  <tr><td class="n">v</td><td>[3,5,2,3]</td><td>3→3</td><td>下一圈回到 3 时用上一圈 def（经 5）</td></tr>
  <tr><td class="n">vi</td><td>[3,4,5,2,3]</td><td>3→3</td><td>同上（经 4）</td></tr>
</table>

<b>(c) 每条测试路径 tour 了哪些 du-path</b>
<table>
  <tr><th>测试路径</th><th>direct tour</th><th>with sidetrip</th></tr>
  <tr><td><code>t1=[1,2,6]</code></td><td>ii</td><td>—</td></tr>
  <tr><td><code>t2=[1,2,3,4,5,2,3,5,2,6]</code></td><td>i, iii, vi</td><td>iv（在 2 与 6 之间绕 3,5,2）</td></tr>
  <tr><td><code>t3=[1,2,3,5,2,3,4,5,2,6]</code></td><td>i, iv, v</td><td>iii（在 2 与 6 之间绕 3,4,5,2）</td></tr>
  <tr><td><code>t4=[1,2,3,5,2,6]</code></td><td>i, iii</td><td>—</td></tr>
</table>

<div class="ans"><b>(d) all-defs（只算 direct tour，并用给定测试路径）</b>：<b>{t2}</b>（或 {t3}、{t4}）。
t2 直接 tour 了 i（覆盖 def 1）与 iii（覆盖 def 3），一个测试即可满足所有 def。</div>
<div class="ans"><b>(e) all-uses</b>：<b>{t1, t2}</b>（或 {t1, t3}）。
(1,3) 靠 i、(1,6) 只有 t1 的 ii、(3,6) 靠 iii、(3,3) 靠 vi；ii 只有 t1 tour，所以 t1 必需。</div>
<div class="ans"><b>(f) all-du-paths</b>：<b>{t1, t2, t3}</b>。
iv 只有 t3 tour，v 只有 t3 tour，vi 只有 t2 tour，ii 只有 t1 tour → 三条都必须选。</div>

<h2 class="pb">Graph IV　N={1…6}, N0={1}, Nf={6}, E={(1,2),(2,3),(2,6),(3,4),(3,5),(4,5),(5,2)}, def={1,5}, use={5,6}（5 处 use 先于 def）</h2>

<b>(a) 图</b>：<code>1→2</code>，<code>2→{3,6}</code>，<code>3→{4,5}</code>，<code>4→5</code>，<code>5→2</code>。
与 Graph II 的边集完全相同，区别只在 def/use 的位置（def 在 1 和 5，use 在 5 和 6）。

<b>(b) 关于 x 的 du-paths</b>（6 条）
<table>
  <tr><th></th><th>du-path</th><th>def → use</th><th>说明</th></tr>
  <tr><td class="n">i</td><td>[1,2,3,5]</td><td>1→5</td><td>到 5 时先 use 再 def，所以路径可以在 5 结束</td></tr>
  <tr><td class="n">ii</td><td>[1,2,3,4,5]</td><td>1→5</td><td>同上，绕 4</td></tr>
  <tr><td class="n">iii</td><td>[1,2,6]</td><td>1→6</td><td>唯一不经过 5 的路径</td></tr>
  <tr><td class="n">iv</td><td>[5,2,6]</td><td>5→6</td><td>5 的 def 到 6 的 use</td></tr>
  <tr><td class="n">v</td><td>[5,2,3,5]</td><td>5→5</td><td>下一圈回到 5 时 use 上一圈 def（经 3）</td></tr>
  <tr><td class="n">vi</td><td>[5,2,3,4,5]</td><td>5→5</td><td>同上（经 4）</td></tr>
</table>

<b>(c) 每条测试路径 tour 了哪些 du-path</b>
<table>
  <tr><th>测试路径</th><th>direct tour</th><th>with sidetrip</th></tr>
  <tr><td><code>t1=[1,2,6]</code></td><td>iii</td><td>—</td></tr>
  <tr><td><code>t2=[1,2,3,4,5,2,3,5,2,6]</code></td><td>ii, iv, v</td><td>i（3 与 5 之间插 4）、iii（2 与 6 之间绕一圈）</td></tr>
  <tr><td><code>t3=[1,2,3,5,2,3,4,5,2,6]</code></td><td>i, iv, vi</td><td>iii、v（在 3 与 5 之间插 4）</td></tr>
</table>

<div class="ans"><b>(d) all-defs</b>：<b>{t2}</b>（或 {t3}）。
t2 直接 tour ii（def 1）与 iv、v（def 5）；t3 直接 tour i 与 iv、vi。两者都只要一个测试。</div>
<div class="ans"><b>(e) all-uses</b>：<b>{t1, t2}</b>（或 {t1, t3}）。
(1,5) 需 i 或 ii、(1,6) 只有 iii（只有 t1）、(5,6) 需 iv、(5,5) 需 v 或 vi；iii 独占 t1，所以 t1 必需。</div>
<div class="ans"><b>(f) all-du-paths</b>：<b>{t1, t2, t3}</b>。ii 只有 t2，v 只有 t2，vi 只有 t3，iii 只有 t1 → 三条全要。</div>

</body></html>
"""


def make_appendix():
    return chrome_pdf(APPENDIX)


def main():
    srcdocs = {}
    for _, _, items in SECTIONS:
        for _, f, _ in items:
            if f not in srcdocs:
                srcdocs[f] = pymupdf.open(str(SRC / f))

    # 目录页码：有封面时内容从第 2 页开始，否则从第 1 页
    base_page = 2 if WITH_COVER else 1
    placed, toc, bookmarks = 0, [], []
    for zh, en, items in SECTIONS:
        toc.append('<tr class="sec"><td colspan="2">%s</td></tr>' % zh)
        for label, f, pages in items:
            out_page = base_page + placed // 2
            span = ("p." + ",".join(map(str, pages))) if len(pages) < 10 else ("p.%d–%d" % (pages[0], pages[-1]))
            toc.append('<tr><td>%s　<span style="color:#888;font-size:8.4pt">%s %s</span></td>'
                       '<td class="pg">%d</td></tr>' % (label, f.replace(".pdf", ""), span, out_page))
            bookmarks.append([1, label, out_page])
            placed += len(pages)

    total = (1 if WITH_COVER else 0) + (placed + 1) // 2

    out = pymupdf.open()
    if WITH_COVER:
        cover_path = chrome_pdf(COVER.format(toc="\n".join(toc), pages=total))
        out.insert_pdf(pymupdf.open(cover_path))
        os.unlink(cover_path)

    half_w = (A4_W - 2 * MARGIN - GAP) / 2
    box_h = A4_H - 2 * MARGIN
    sheet, slot = None, 0
    for zh, en, items in SECTIONS:
        for label, f, pages in items:
            for pno in pages:
                if slot == 0:
                    sheet = out.new_page(width=A4_W, height=A4_H)
                area = pymupdf.Rect(
                    MARGIN + slot * (half_w + GAP), MARGIN,
                    MARGIN + slot * (half_w + GAP) + half_w, MARGIN + box_h)
                src = srcdocs[f]
                page = src[pno - 1]
                r = content_rect(page)
                s = min(area.width / r.width, area.height / r.height)
                w, h = r.width * s, r.height * s
                dst = pymupdf.Rect(area.x0 + (area.width - w) / 2, area.y0 + (area.height - h) / 2,
                                   area.x0 + (area.width + w) / 2, area.y0 + (area.height + h) / 2)
                sheet.show_pdf_page(dst, src, pno - 1, clip=r)
                slot = (slot + 1) % 2

    app_pdf = pymupdf.open(make_appendix())
    out.insert_pdf(app_pdf)
    appendix_start = len(out) - len(app_pdf) + 1

    out.set_metadata({"title": "ARIN5305 自测",
                      "subject": "ARIN5305 self-assessment: exercises and solutions (testing part)",
                      "creator": "ARIN5305 review site"})
    toc_entries = ([[1, "封面 · Contents", 1]] if WITH_COVER else []) + bookmarks
    toc_entries.append([1, "补充：Graph II / Graph IV 答案（自推，非官方）", appendix_start])
    out.set_toc(toc_entries)
    out.save(OUT, deflate=True, garbage=4)
    print("wrote", OUT, "| sheets:", len(out))
    print("scale range: text was cropped and re-fitted per page (no fixed scale)")


if __name__ == "__main__":
    main()
