#!/usr/bin/env python3
"""把 testing 部分的自测题与解答合并成一个可打印的 PDF。

    python3 tools/build_exercises_pdf.py

输出：materials/self-assessment/exercises-and-solutions.pdf
（源 PDF 是课程材料，只在本地保留，不进仓库）
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

from pypdf import PdfReader, PdfWriter

BASE = Path(__file__).resolve().parent.parent
SRC = BASE / "materials" / "self-assessment"
OUT = SRC / "exercises-and-solutions.pdf"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# (标题, 标题英文, 来源文件, 起始页, 结束页) —— 页码从 1 开始，含两端
SECTIONS = [
    ("第一部分 · 测试基础：fault / error / failure",
     "Part 1 · Basics: fault / error / failure", [
         ("题目（4 个程序，六小问 a–f）", "Ex-Test1Q.pdf", 1, 1),
         ("参考答案", "Ex-Test1A.pdf", 1, 4),
     ]),
    ("第二部分 · 图覆盖",
     "Part 2 · Graph coverage", [
         ("Ex-Test2：Q7 图的测试路径与覆盖", "Ex-Test2.pdf", 1, 1),
         ("A&O §2.2.3 习题与解答（四个图的 def/use、du-path）", "exer-student.pdf", 16, 20),
     ]),
    ("第三部分 · 数据流 / 代码覆盖",
     "Part 3 · Data-flow & code coverage", [
         ("A&O §2.3 习题与解答（含 Q6）", "exer-student.pdf", 21, 30),
     ]),
    ("第四部分 · 变异测试",
     "Part 4 · Mutation testing", [
         ("A&O §5.2 习题与解答（Q1、Q2：R/I/P 条件与 killing test）", "exer-student.pdf", 79, 81),
         ("Q1–Q2 参考答案", "mutationTesting.pdf", 1, 2),
     ]),
]

COVER = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<style>
  @page {{ size: A4; margin: 18mm 16mm; }}
  body {{ font-family: -apple-system, "PingFang SC", Helvetica, Arial, sans-serif;
         color: #111; font-size: 10.5pt; line-height: 1.55; }}
  h1 {{ font-size: 19pt; margin: 0 0 4pt; color: #17627f; letter-spacing: .2px; }}
  .sub {{ color: #555; font-size: 10pt; margin-bottom: 14pt; }}
  h2 {{ font-size: 11pt; margin: 14pt 0 4pt; color: #17627f;
        border-bottom: 1px solid #cfdde5; padding-bottom: 2pt; }}
  table {{ width: 100%; border-collapse: collapse; font-size: 9.6pt; }}
  td, th {{ border-bottom: 1px solid #e3eaef; padding: 3pt 4pt; text-align: left; vertical-align: top; }}
  th {{ color: #555; font-weight: 600; font-size: 9pt; }}
  td.pg {{ text-align: right; white-space: nowrap; color: #17627f; font-weight: 600; width: 42pt; }}
  .note {{ margin-top: 16pt; padding: 8pt 10pt; background: #f5f9fb;
           border-left: 3px solid #17627f; font-size: 9.2pt; color: #333; }}
  .note b {{ color: #17627f; }}
  .foot {{ margin-top: 18pt; font-size: 8.6pt; color: #777; }}
</style></head><body>
  <h1>ARIN5305 期末练习与解答</h1>
  <div class="sub">Artificial Intelligence in Software Engineering · 考试 2026-12-10 19:00–21:00 · Rm 1527, Lift 22<br>
  Exercises &amp; solutions for the testing part of the Self Assessment Center</div>

  <h2>目录 · Contents</h2>
  <table>
    <tr><th>内容</th><th style="text-align:right">页</th></tr>
{toc}
  </table>

  <div class="note">
    <b>用法</b>：每部分先给题目、再给解答；Ammann &amp; Offutt 的习题册本身是「题目与解答混排」，按原书顺序保留。
    部分小问标注 <i>Instructor Solution Only</i>，表示学生版没有给出答案，这部分请自己对答案或问 TA。<br>
    <b>How to use</b>: questions first, then answers. The A&amp;O exercise book interleaves questions and solutions;
    its original order is preserved. Some sub-parts are marked <i>Instructor Solution Only</i> — the student version
    withholds those answers.
  </div>

  <div class="foot">
    来源：课程 Self Assessment Center（testing 部分）· 仅供个人复习使用，请勿传播
  </div>
</body></html>
"""


def make_cover(toc_rows):
    html = COVER.format(toc="\n".join(toc_rows))
    tmp = tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8")
    tmp.write(html)
    tmp.close()
    out = tempfile.NamedTemporaryFile("wb", suffix=".pdf", delete=False).name
    profile = str(BASE / ".chrome-profile")
    os.makedirs(profile, exist_ok=True)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
                    "--disable-crash-reporter", "--no-pdf-header-footer",
                    "--user-data-dir=" + profile,
                    "--print-to-pdf=" + out, "file://" + tmp.name],
                   check=True, capture_output=True)
    os.unlink(tmp.name)
    return out


def main():
    if not SRC.exists():
        sys.exit("missing materials/self-assessment")

    # 先在内存里算好每张图源页数，得到目录页码
    readers = {}
    for _, _, items in SECTIONS:
        for _, f, _, _ in items:
            if f not in readers:
                readers[f] = PdfReader(str(SRC / f))

    toc, plan = [], []
    page = 1                  # 封面占第 1 页
    for zh, en, items in SECTIONS:
        page += 1             # 每部分一个分隔页
        toc.append('<tr><td colspan="2" style="padding-top:9pt;color:#17627f;font-weight:600">%s</td></tr>' % zh)
        for label, f, a, b in items:
            pages = readers[f].pages[a - 1:b]
            plan.append((zh, label, f, a, b))
            page += 1         # 该项的第一页
            toc.append('<tr><td>%s　<span style="color:#888;font-size:8.6pt">%s p.%s</span></td><td class="pg">%d</td></tr>'
                       % ("　" + label, f.replace(".pdf", ""), ("%d–%d" % (a, b)) if a != b else a, page))
            page += len(pages) - 1

    cover_path = make_cover(toc)

    writer = PdfWriter()
    for p in PdfReader(cover_path).pages:
        writer.add_page(p)
    os.unlink(cover_path)

    # 分隔页：只写一行标题（用封面生成器再渲染一次太重，这里直接复用一张空白 A4 + 书签）
    def divider(title):
        html = ('<!doctype html><meta charset="utf-8"><style>@page{size:A4;margin:0}'
                'body{margin:0;height:297mm;display:flex;align-items:center;justify-content:center;'
                'font-family:-apple-system,"PingFang SC",sans-serif;color:#17627f;font-size:20pt;'
                'border-top:6mm solid #17627f}</style><div>%s</div>' % title)
        tmp = tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8")
        tmp.write(html)
        tmp.close()
        prof = str(BASE / ".chrome-profile")
        out = tempfile.NamedTemporaryFile("wb", suffix=".pdf", delete=False).name
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
                        "--disable-crash-reporter", "--no-pdf-header-footer",
                        "--user-data-dir=" + prof, "--print-to-pdf=" + out, "file://" + tmp.name],
                       check=True, capture_output=True)
        os.unlink(tmp.name)
        return out

    start = len(writer.pages) + 1
    for zh, label, f, a, b in plan:
        pass

    # 按部分插入：分隔页 + 该部分的页
    for zh, en, items in SECTIONS:
        dpath = divider(zh)
        d = PdfReader(dpath)
        writer.add_page(d.pages[0])
        writer.add_outline_item(zh, len(writer.pages) - 1)
        os.unlink(dpath)
        for label, f, a, b in items:
            start_idx = len(writer.pages)
            for p in readers[f].pages[a - 1:b]:
                writer.add_page(p)
            writer.add_outline_item(label, start_idx)

    writer.add_metadata({"/Title": "ARIN5305 期末练习与解答",
                         "/Subject": "Self-assessment exercises and solutions (testing part)",
                         "/Creator": "ARIN5305 review site"})
    with open(OUT, "wb") as fh:
        writer.write(fh)
    print("wrote", OUT, "| pages:", len(writer.pages))


if __name__ == "__main__":
    main()
