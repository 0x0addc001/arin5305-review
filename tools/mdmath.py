"""LaTeX → 纯文本（等宽字体可读）的小转换器，供 build_pdf.py / build_data.py 共用。"""
import re


def _brace(s, i):
    assert s[i] == "{", s[i:i + 12]
    depth = 0
    for j in range(i, len(s)):
        if s[j] == "{":
            depth += 1
        elif s[j] == "}":
            depth -= 1
            if depth == 0:
                return s[i + 1:j], j + 1
    raise ValueError("unbalanced braces")


def _frac(s):
    out, i = [], 0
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


def tex_to_text(tex):
    t = _frac(tex)
    for a, b in SYMBOLS:
        t = t.replace(a, b)
    t = re.sub(r"\\(?:textbf|textit|text|mathrm)\{([^{}]*)\}", r"\1", t)
    t = re.sub(r"\\left|\\right", "", t)
    t = re.sub(r"\\([A-Za-z]+)", r"\1", t)
    t = t.replace("{", "").replace("}", "")
    return re.sub(r"[ \t]+", " ", t).strip()


def replace_math(md):
    md = re.sub(r"\$\$(.+?)\$\$", lambda m: "\n```\n" + tex_to_text(m.group(1)) + "\n```\n", md, flags=re.S)
    md = re.sub(r"(?<!\$)\$(?!\$)(.+?)(?<!\$)\$(?!\$)", lambda m: "`" + tex_to_text(m.group(1)) + "`", md, flags=re.S)
    return md
