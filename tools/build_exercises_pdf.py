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
    ("第一部分 · 测试基础：fault / error / failure", "Part 1 · Basics", [
        ("题目：4 个程序，六小问 a–f", "Ex-Test1Q.pdf", [1]),
        ("参考答案", "Ex-Test1A.pdf", [1, 2, 3, 4]),
    ]),
    ("第二部分 · 图覆盖", "Part 2 · Graph coverage", [
        ("Ex-Test2：Q7 图的测试路径与覆盖", "Ex-Test2.pdf", [1]),
        ("A&O §2.2.3：四个图的 def/use、du-path（p.16–20，跳过 2 张仅 "
         "“Instructor Solution Only” 的空白页）", "exer-student.pdf", [16, 17, 19]),
    ]),
    ("第三部分 · 数据流 / 代码覆盖", "Part 3 · Data-flow & code coverage", [
        ("A&O §2.3：含 Q6（statement / branch / condition 覆盖）", "exer-student.pdf", list(range(21, 31))),
    ]),
    ("第四部分 · 变异测试", "Part 4 · Mutation testing", [
        ("A&O §5.2：Q1（R/I/P 条件）、Q2（killing test）", "exer-student.pdf", [79, 80, 81]),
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

    out.set_metadata({"title": "ARIN5305 自测",
                      "subject": "ARIN5305 self-assessment: exercises and solutions (testing part)",
                      "creator": "ARIN5305 review site"})
    toc_entries = ([[1, "封面 · Contents", 1]] if WITH_COVER else []) + bookmarks
    out.set_toc(toc_entries)
    out.save(OUT, deflate=True, garbage=4)
    print("wrote", OUT, "| sheets:", len(out))
    print("scale range: text was cropped and re-fitted per page (no fixed scale)")


if __name__ == "__main__":
    main()
