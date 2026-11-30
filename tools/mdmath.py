"""LaTeX → 纯文本（等宽字体可读）的转换器，供 build_pdf.py / build_data.py 共用。

不是完整的 TeX 解析器，只求把课程笔记里常见的数学写法变成人能读的字符串：
分式、根式、组合数、上下标、希腊字母、集合/逻辑符号、\\text{} 等包装命令。
"""
import re

FRAC_CMDS = ("\\dfrac", "\\tfrac", "\\cfrac", "\\frac")
WRAPPERS = ("\\text", "\\textrm", "\\textbf", "\\textit", "\\texttt", "\\textsf",
            "\\mathrm", "\\mathbf", "\\mathit", "\\mathsf", "\\mathtt", "\\mathbb",
            "\\mathcal", "\\operatorname", "\\mbox")
DROPS = ("\\left", "\\right", "\\big", "\\Big", "\\bigg", "\\Bigg",
         "\\limits", "\\nolimits", "\\displaystyle", "\\textstyle", "\\,",
         "\\;", "\\:", "\\!", "\\quad", "\\qquad")


def _brace(s, i):
    """s[i] == '{' → (内容, '}' 之后的位置)"""
    if i >= len(s) or s[i] != "{":
        return "", i
    depth = 0
    for j in range(i, len(s)):
        if s[j] == "{":
            depth += 1
        elif s[j] == "}":
            depth -= 1
            if depth == 0:
                return s[i + 1:j], j + 1
    return s[i + 1:], len(s)


def _optional(s, i):
    """\\sqrt[n]{…} 里的 [n]"""
    if i < len(s) and s[i] == "[":
        j = s.find("]", i)
        if j != -1:
            return s[i + 1:j], j + 1
    return None, i


SYMBOLS = {
    r"\Rightarrow": "⇒", r"\Leftarrow": "⇐", r"\Leftrightarrow": "⇔",
    r"\rightarrow": "→", r"\to": "→", r"\leftarrow": "←", r"\gets": "←",
    r"\mapsto": "↦", r"\uparrow": "↑", r"\downarrow": "↓",
    r"\wedge": "∧", r"\land": "∧", r"\vee": "∨", r"\lor": "∨", r"\neg": "¬",
    r"\lnot": "¬", r"\forall": "∀", r"\exists": "∃",
    r"\in": "∈", r"\notin": "∉", r"\ni": "∋",
    r"\subseteq": "⊆", r"\subset": "⊂", r"\supseteq": "⊇", r"\supset": "⊃",
    r"\sqsupseteq": "⊒", r"\sqsubseteq": "⊑", r"\sqsupset": "⊐", r"\sqsubset": "⊏",
    r"\cup": "∪", r"\cap": "∩", r"\emptyset": "∅", r"\varnothing": "∅",
    r"\setminus": "∖", r"\oplus": "⊕", r"\otimes": "⊗", r"\circ": "∘",
    r"\le": "≤", r"\leq": "≤", r"\ge": "≥", r"\geq": "≥",
    r"\ne": "≠", r"\neq": "≠", r"\approx": "≈", r"\equiv": "≡", r"\sim": "∼",
    r"\ll": "≪", r"\gg": "≫", r"\propto": "∝", r"\perp": "⊥", r"\parallel": "∥",
    r"\pm": "±", r"\mp": "∓", r"\times": "×", r"\div": "÷", r"\cdot": "·",
    r"\ast": "∗", r"\star": "⋆", r"\infty": "∞",
    r"\sum": "Σ", r"\prod": "∏", r"\int": "∫", r"\partial": "∂", r"\nabla": "∇",
    r"\ldots": "…", r"\dots": "…", r"\cdots": "⋯", r"\vdots": "⋮", r"\ddots": "⋱",
    r"\langle": "⟨", r"\rangle": "⟩", r"\lfloor": "⌊", r"\rfloor": "⌋",
    r"\lceil": "⌈", r"\rceil": "⌉", r"\vert": "|", r"\mid": "|", r"\|": "‖",
    r"\prime": "′", r"\degree": "°", r"\ell": "ℓ", r"\hbar": "ℏ",
    r"\alpha": "α", r"\beta": "β", r"\gamma": "γ", r"\delta": "δ",
    r"\epsilon": "ε", r"\varepsilon": "ε", r"\zeta": "ζ", r"\eta": "η",
    r"\theta": "θ", r"\iota": "ι", r"\kappa": "κ", r"\lambda": "λ",
    r"\mu": "μ", r"\nu": "ν", r"\xi": "ξ", r"\pi": "π", r"\rho": "ρ",
    r"\sigma": "σ", r"\tau": "τ", r"\upsilon": "υ", r"\phi": "φ",
    r"\varphi": "φ", r"\chi": "χ", r"\psi": "ψ", r"\omega": "ω",
    r"\Gamma": "Γ", r"\Delta": "Δ", r"\Theta": "Θ", r"\Lambda": "Λ",
    r"\Xi": "Ξ", r"\Pi": "Π", r"\Sigma": "Σ", r"\Phi": "Φ",
    r"\Psi": "Ψ", r"\Omega": "Ω",
    r"\{": "{", r"\}": "}", r"\_": "_", r"\%": "%", r"\&": "&",
    r"\#": "#", r"\$": "$", r"\\": "; ",
}

# 命令越长越先替换，避免 "\to" 命中 "\top"、"\in" 命中 "\infty"
_SYMBOL_ORDER = sorted(SYMBOLS, key=len, reverse=True)
# 同理："\texttt" 必须先于 "\text"，否则会先吃掉 "\text" 再留下 "tt"
_WRAPPER_ORDER = sorted(WRAPPERS, key=len, reverse=True)


def _convert(s):
    out, i = [], 0
    while i < len(s):
        # \frac / \dfrac / \tfrac / \cfrac
        hit = next((c for c in FRAC_CMDS if s.startswith(c, i)), None)
        if hit:
            i += len(hit)
            a, i = _brace(s, i)
            b, i = _brace(s, i)
            out.append("(%s)/(%s)" % (_convert(a), _convert(b)))
            continue

        if s.startswith("\\sqrt", i):
            i += 5
            root, i = _optional(s, i)
            a, i = _brace(s, i)
            out.append("√(%s)" % _convert(a) if not root
                       else "(%s)^(1/%s)" % (_convert(a), root))
            continue

        # \binom{n}{k}
        if s.startswith("\\binom", i):
            i += 6
            a, i = _brace(s, i)
            b, i = _brace(s, i)
            out.append("C(%s, %s)" % (_convert(a), _convert(b)))
            continue

        # \text{…} 之类的包装：保留内容
        wrap = next((w for w in _WRAPPER_ORDER if s.startswith(w, i)), None)
        if wrap:
            i += len(wrap)
            a, i = _brace(s, i)
            out.append(_convert(a))
            continue

        # 反斜杠 + 空格 = 一个空格
        if s.startswith("\\ ", i):
            out.append(" ")
            i += 2
            continue

        # 只影响排版的命令：直接丢掉
        drop = next((d for d in DROPS if s.startswith(d, i)), None)
        if drop:
            i += len(drop)
            continue

        # 符号表
        sym = next((k for k in _SYMBOL_ORDER if s.startswith(k, i)), None)
        if sym:
            out.append(SYMBOLS[sym])
            i += len(sym)
            continue

        # 其它 \command：去掉反斜杠留下名字
        if s[i] == "\\" and i + 1 < len(s) and s[i + 1].isalpha():
            j = i + 1
            while j < len(s) and s[j].isalpha():
                j += 1
            out.append(s[i + 1:j])
            i = j
            continue

        out.append(s[i])
        i += 1

    text = "".join(out)
    # 上标/下标：x^{2} → x^2, x_i → xᵢ 无法完全还原，保留可读形式
    text = re.sub(r"\^\{([^{}]*)\}", r"^\1", text)
    text = re.sub(r"_\{([^{}]*)\}", r"_\1", text)
    text = text.replace("{", "").replace("}", "")
    return text


def tex_to_text(tex):
    t = _convert(tex)
    return re.sub(r"[ \t]+", " ", t).strip()


def replace_math(md):
    """$$…$$ → 代码块；$…$ → 行内代码；\\(…\\) / \\[…\\] 同样处理。"""
    md = re.sub(r"\$\$(.+?)\$\$", lambda m: "\n```\n" + tex_to_text(m.group(1)) + "\n```\n", md, flags=re.S)
    md = re.sub(r"\\\[(.+?)\\\]", lambda m: "\n```\n" + tex_to_text(m.group(1)) + "\n```\n", md, flags=re.S)
    md = re.sub(r"(?<!\$)\$(?!\$)(.+?)(?<!\$)\$(?!\$)", lambda m: "`" + tex_to_text(m.group(1)) + "`", md, flags=re.S)
    md = re.sub(r"\\\((.+?)\\\)", lambda m: "`" + tex_to_text(m.group(1)) + "`", md, flags=re.S)
    return md


# ---------------------------------------------------------------- 保留原始 TeX，交给 KaTeX
import html as _html

_TOKEN = "@@KMATH%d@@"


def _split_fences(md):
    """把 markdown 拆成 (是否在代码围栏内, 文本) 段，围栏内不做公式替换。"""
    out, buf, inside = [], [], False
    for line in md.split("\n"):
        if line.strip().startswith("```"):
            if buf:
                out.append((inside, "\n".join(buf)))
                buf = []
            inside = not inside
            out.append((True, line))          # 围栏行本身原样保留
            continue
        buf.append(line)
    if buf:
        out.append((inside, "\n".join(buf)))
    return out


def protect_math(md):
    """把 $…$ / $$…$$ / \\(…\\) / \\[…\\] 换成占位符，避免 markdown 破坏 TeX。"""
    store = []

    def keep(tex, display):
        store.append((tex, display))
        token = _TOKEN % (len(store) - 1)
        return ("\n\n" + token + "\n\n") if display else token

    segs = []
    for inside, text in _split_fences(md):
        if inside:
            segs.append(text)
            continue
        text = re.sub(r"\$\$(.+?)\$\$", lambda m: keep(m.group(1), True), text, flags=re.S)
        text = re.sub(r"\\\[(.+?)\\\]", lambda m: keep(m.group(1), True), text, flags=re.S)
        text = re.sub(r"(?<!\$)\$(?!\$)(.+?)(?<!\$)\$(?!\$)", lambda m: keep(m.group(1), False), text, flags=re.S)
        text = re.sub(r"\\\((.+?)\\\)", lambda m: keep(m.group(1), False), text, flags=re.S)
        segs.append(text)
    return "\n".join(segs), store


def restore_math(html, store):
    def sub(m):
        tex, display = store[int(m.group(1))]
        if not display:
            # 行内公式里 \dfrac 会撑高行距，降级成 \frac
            tex = tex.replace("\\dfrac", "\\frac").replace("\\tfrac", "\\frac")
        body = _html.escape(tex.strip(), quote=False)
        if display:
            return '<div class="math-display">\\[%s\\]</div>' % body
        return '<span class="math-inline">\\(%s\\)</span>' % body
    return re.sub(r"@@KMATH(\d+)@@", sub, html)
