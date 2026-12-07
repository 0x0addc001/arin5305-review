#!/usr/bin/env python3
"""把 Markdown 渲染成可打印的 A4 PDF（Chrome headless）。

用法：
    python3 tools/build_pdf.py content/速查.md content/速查.pdf

依赖：python3 + markdown（pip install markdown）、Google Chrome。
"""
import html
import os
import re
import subprocess
import sys
import tempfile

import markdown

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def _brace(s: str, i: int):
    """从 s[i] 开始（s[i] == '{'）返回 (内容, 结束位置)。"""
    assert s[i] == "{"
    depth = 0
    for j in range(i, len(s)):
        if s[j] == "{":
            depth += 1
        elif s[j] == "}":
            depth -= 1
            if depth == 0:
                return s[i + 1 : j], j + 1
    raise ValueError("unbalanced braces")


def _frac(s: str) -> str:
    """递归地把 \\frac{a}{b} 变成 (a)/(b)。"""
    out = []
    i = 0
    while i < len(s):
        if s.startswith("\\frac", i):
            a, i = _brace(s, i + 5)
            b, i = _brace(s, i)
            out.append("(%s)/(%s)" % (_frac(a), _frac(b)))
        elif s.startswith("\\sqrt", i):
            a, i = _brace(s, i + 5)
            out.append("√(%s)" % _frac(a))
        else:
            out.append(s[i])
            i += 1
    return "".join(out)


SYMBOLS = [
    (r"\Rightarrow", "⇒"), (r"\Leftrightarrow", "⇔"), (r"\wedge", "∧"),
    (r"\neg", "¬"), (r"\sum", "Σ"), (r"\in", "∈"), (r"\times", "×"),
    (r"\geq", "≥"), (r"\leq", "≤"), (r"\neq", "≠"), (r"\pm", "±"),
    (r"\quad", "  "), (r"\qquad", "    "), (r"\,", ""), (r"\;", ""),
    (r"\!", ""), (r"\#", "#"), (r"\ ", " "),
]


def tex_to_text(tex: str) -> str:
    """把一小段 LaTeX 变成能在等宽字体里读的纯文本。"""
    t = tex
    t = _frac(t)
    for a, b in SYMBOLS:
        t = t.replace(a, b)
    t = re.sub(r"\\(?:textbf|textit|text|mathrm)\{([^{}]*)\}", r"\1", t)
    t = re.sub(r"\\left|\\right", "", t)
    t = re.sub(r"\\([A-Za-z]+)", r"\1", t)
    t = t.replace("{", "").replace("}", "")
    return re.sub(r"[ \t]+", " ", t).strip()


def replace_math(md: str) -> str:
    """$$...$$ 显示公式 → 代码块；$...$ 行内 → 反引号。"""
    md = re.sub(
        r"\$\$(.+?)\$\$",
        lambda m: "\n```\n" + tex_to_text(m.group(1)) + "\n```\n",
        md,
        flags=re.S,
    )
    md = re.sub(
        r"(?<!\$)\$(?!\$)(.+?)(?<!\$)\$(?!\$)",
        lambda m: "`" + tex_to_text(m.group(1)) + "`",
        md,
        flags=re.S,
    )
    return md


CSS = """
@page { size: A4; margin: 8mm 7mm 10mm 7mm; }
* { box-sizing: border-box; }
body {
  font-family: -apple-system, "PingFang SC", "Helvetica Neue", Arial, sans-serif;
  font-size: 8pt; line-height: 1.26; color: #111; margin: 0;
}
h1 { font-size: 12.5pt; margin: 0 0 3pt; color: #0b3d5c; letter-spacing: .3px; }
h2 {
  font-size: 10pt; margin: 6pt 0 2pt; padding: 2pt 5pt; color: #fff;
  background: #17627f; border-radius: 2px; page-break-after: avoid;
}
h3 { font-size: 9.6pt; margin: 6pt 0 2pt; color: #17627f; page-break-after: avoid; }
p { margin: 2pt 0; }
ul, ol { margin: 2pt 0 2pt 14pt; padding: 0; }
li { margin: 0.6pt 0; }
code {
  font-family: "SF Mono", Menlo, monospace; font-size: 7.9pt;
  background: #f2f4f6; padding: 0 1.5pt; border-radius: 2px;
}
pre {
  font-family: "SF Mono", Menlo, monospace; font-size: 6.9pt; line-height: 1.22;
  background: #f6f8fa; border-left: 2pt solid #17627f; margin: 3pt 0;
  padding: 3pt 5pt; white-space: pre-wrap; page-break-inside: avoid;
}
pre code { background: none; font-size: inherit; padding: 0; }
table {
  width: 100%; border-collapse: collapse; margin: 2pt 0 4pt; font-size: 7.2pt;
}
th, td { border: 0.4pt solid #b9c4cc; padding: 1.2pt 2.4pt; text-align: left;
         vertical-align: top; }
th { background: #e8eef2; font-weight: 600; }
tr { page-break-inside: avoid; }
blockquote {
  margin: 3pt 0; padding: 2pt 6pt; border-left: 2.5pt solid #e0a800;
  background: #fffbea; font-size: 8.3pt;
}
blockquote p { margin: 1pt 0; }
hr { border: none; border-top: 0.6pt solid #ccd; margin: 6pt 0; }
strong { color: #8a1c1c; }
h2 + p strong { color: inherit; }
.pagebreak { page-break-after: always; }
"""


def add_page_numbers(pdf_path: str) -> None:
    """页脚居中印 i/n（灰色小字）。"""
    try:
        import pymupdf
    except ImportError:
        print("pymupdf not installed - skipping page numbers")
        return
    doc = pymupdf.open(pdf_path)
    total = len(doc)
    for i, page in enumerate(doc, 1):
        label = "%d/%d" % (i, total)
        w = pymupdf.get_text_length(label, fontname="helv", fontsize=7.5)
        x = page.rect.width / 2 - w / 2
        y = page.rect.height - 17          # 距底边约 6mm
        page.insert_text((x, y), label, fontname="helv", fontsize=7.5,
                         color=(0.42, 0.42, 0.42))
    doc.saveIncr()
    doc.close()


def build(md_path: str, pdf_path: str) -> None:
    md = open(md_path, encoding="utf-8").read()
    md = md.replace("<!--PAGEBREAK-->", '<div class="pagebreak"></div>')
    md = replace_math(md)
    body = markdown.markdown(
        md, extensions=["tables", "fenced_code", "sane_lists", "md_in_html"]
    )
    doc = (
        "<!doctype html><html><head><meta charset='utf-8'>"
        "<style>%s</style></head><body>%s</body></html>" % (CSS, body)
    )
    tmp = tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8")
    tmp.write(doc)
    tmp.close()
    try:
        profile = os.path.join(os.path.dirname(os.path.abspath(pdf_path)), ".chrome-profile")
        os.makedirs(profile, exist_ok=True)
        subprocess.run(
            [
                CHROME,
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                "--disable-crash-reporter",
                "--disable-dev-shm-usage",
                "--user-data-dir=" + profile,
                "--no-pdf-header-footer",
                "--print-to-pdf=" + os.path.abspath(pdf_path),
                "file://" + tmp.name,
            ],
            check=True,
            capture_output=True,
        )
    finally:
        os.unlink(tmp.name)
    add_page_numbers(pdf_path)
    print("wrote %s" % pdf_path)


if __name__ == "__main__":
    build(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else sys.argv[1] + ".pdf")
