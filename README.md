# ARIN5305: Artificial Intelligence in Software Engineering

HKUST **ARIN5305 — Artificial Intelligence in Software Engineering**（2026 Fall）期末复习站。

纯静态站点，零依赖、零构建：双击 `index.html` 就能用，也可以直接部署到 GitHub Pages。

> 考试：**2026-12-10 19:00–21:00 · Rm 1527, Lift 22 · Section L1**（open hard-copy notes）
> 本站用于**复习与自测**；考场不能带电脑，所以另配了一份可打印的 6 页 A4 速查表。

---

## 结构：三个 section

导航只有三项，每项内部用子标签切换。

### 规格 — 现在到哪了

| 子标签 | 内容 |
|---|---|
| **总览** | 距考试天数、计划完成度、单测正确率、快测掌握度、今日任务（可直接勾）、最该补的模块、按模块的估计分值 × 正确率、最近集测成绩 |
| **计划** | D0–D11 每日三块任务 + 出口标准 + 当日备注；勾选即存，进度条实时更新 |
| **进度** | 各模块掌握度、错题本、集测记录、学习日历、导出 / 导入 JSON、重置 |

进度是**动态**的：勾一个任务、答一道题、翻一张卡，头部徽章与对应面板立刻更新。

### 研发 — 读的材料

| 子标签 | 内容 |
|---|---|
| **字典** | 全文速查表（与 PDF 同源），关键词搜索高亮、可打印 |
| **笔记** | 4 份整理笔记（每份 800–1400 行），点开是独立阅读页 |
| **课件** | 22 份原版 slide，标注"考试范围 / 附加阅读"、周次与大小 |

### 测试 — 所有"题目"都在这里

| 子标签 | 内容 |
|---|---|
| **快测** | 60 张记忆卡，Leitner 盒子（box 0–4）推进，按模块或掌握度筛选 |
| **单测** | 106 题单题练习，按模块 / 题型 / 错题本 / 没做过筛选；即时解析与快捷键 |
| **集测** | 限时 20/60/120 分钟、随机抽题、答题卡与标记、交卷自动判分、逐题回顾 |
| **模考** | 100 分 / 120 分钟模拟卷（题目与答案分开），用于手写练习 |
| **自测** | 课程 Self Assessment Center 的 testing 部分（含参考答案） |

> 模考卷与课程自测题里的题目，与单测/集测的题库有重叠：**自动判分版以单测/集测为准**，纸质卷只用于练手写速度与时间分配。

---

## 界面

| 规格 · 总览 | 规格 · 计划 |
|---|---|
| ![spec](docs/spec-overview.png) | ![plan](docs/spec-plan.png) |

| 测试 · 单测 | 测试 · 集测（限时 + 答题卡） |
|---|---|
| ![practice](docs/tests-practice.png) | ![exam](docs/tests-exam.png) |

| 研发 · 字典 | 研发 · 课件索引 |
|---|---|
| ![sheet](docs/docs-sheet.png) | ![slides](docs/docs-slides.png) |

| 规格 · 进度 | 测试 · 快测 |
|---|---|
| ![progress](docs/spec-progress.png) | ![cards](docs/tests-cards.png) |

## 本地运行

```bash
# 方式一：直接打开（进度仍然可用，但部分浏览器在 file:// 下会禁用 localStorage）
open index.html

# 方式二（推荐）：起一个本地服务器
python3 -m http.server 8000
# 然后访问 http://localhost:8000
```

## 进度存储

- 全部数据存在浏览器 `localStorage`（键名 `arin5305.v1`），不上传任何服务器。
- 换设备 / 换浏览器：在 **规格 → 进度 → 导出 JSON** 备份，新环境再导入。
- 隐私模式或 `file://` 下可能被禁用，页面顶部会提示"进度只保存在内存里"。

## 数据与内容来源

| 内容 | 位置 | 是否进仓库 |
|---|---|---|
| 题库源（4 个 JSON）+ 记忆卡 | `data/questions_*.json`、`data/cards.json` | 是 |
| 笔记、模拟卷、速查表、复习计划 | `content/**/*.md` | 是 |
| 原版 slide、课程自测题 | `materials/slides/*.pdf`、`materials/self-assessment/*.pdf` | **否**（版权 + 体积，已在 `.gitignore` 中排除） |

课件与自测题只在本地可用：线上打开时「课件」和「自测」两个标签会提示 PDF 不可用，其余功能不受影响。想让线上的课件也能打开，删掉 `.gitignore` 里那两行再提交（会公开课程材料，请自行确认是否符合课程要求）。

## 修改内容

```bash
# 改题库 / 记忆卡 / 笔记 / 模拟卷 / 速查表之后：
python3 tools/build_data.py
# -> 校验题目 schema、重算 data/questions.js、data/cards.js
# -> 重新生成 docs.html（速查表/笔记/模拟卷/课件/自测题）与 notes/、mock/ 下的阅读页
```

加一道题：写进 `data/questions_<group>.json`，然后跑上面的命令。

```json
{
  "id": "cov-031", "topic": "graph", "type": "single", "difficulty": 2,
  "stem": "题干（支持 `行内代码`、**加粗**）",
  "code": "可选：Java 代码，或以 | 开头的 markdown 表格（会渲染成真表格）",
  "options": ["A", "B", "C", "D"], "answer": [2],
  "explain": "解析", "tags": ["prime path"], "refs": "notes/01 §3.4"
}
```

`topic` 取值：`concepts` `graph` `dataflow` `instrumentation` `junit` `randoop` `symbolic` `concolic` `evosuite` `fl` `mutation` `apr` `llm` `harness`。

重新生成打印版速查表 PDF（需要本机 Chrome）：

```bash
python3 tools/build_pdf.py content/速查表.md content/速查表.pdf
```

## 部署到 GitHub Pages

仓库带 `.github/workflows/pages.yml`：推到 `main` 后自动发布整站（纯静态，无构建步骤）。

```bash
git init && git add . && git commit -m "ARIN5305 final review site"
git remote add origin git@github.com:<user>/arin5305-review.git
git push -u origin main
# Settings → Pages → Source: Deploy from a branch → main / (root)
```

## 开发自测（可选）

```bash
python3 -m http.server 8765 &
npm i puppeteer-core
node tests/smoke.cjs        # 三个 section 的渲染 / 判分 / 持久化 / 搜索 冒烟测试
```

## 目录结构

```
.
├── index.html                 # → spec.html
├── spec.html                  # 规格：总览 / 计划 / 进度
├── docs.html                  # 文档：速查表 / 笔记 / 模拟卷 / 课件 / 自测题（构建生成）
├── tests.html                 # 测试：刷题 / 机考 / 记忆卡
├── plan.html stats.html …     # 旧地址，全部 301 式跳转到上面的新结构
├── assets/                    # style.css、app.js、spec.js、docs.js、tests.js、三个工具模块
├── data/                      # topics/plan/materials + 题库源 JSON + 生成的 questions.js、cards.js
├── content/                   # 笔记、模拟卷、速查表、复习计划的 Markdown 源
├── notes/ mock/               # 由 content/ 生成的阅读页
├── materials/                 # 原版 slide 与自测题（gitignore，本地使用）
├── docs/                      # README 用的界面截图
├── templates/                 # docs.tpl.html
├── tools/                     # build_data.py、build_pdf.py、mdmath.py
└── tests/                     # smoke.cjs
```

## 版权与致谢

- 课程、课件、作业与考试内容的版权归 **HKUST / 授课教师（Shing-Chi Cheung）** 所有。仓库**不提交**课件 PDF 原文，只包含学习者的整理笔记、题目与解析。
- 题目分值权重是根据课件周数与复习课篇幅的**估计**，非官方。
- License：MIT（仅覆盖本仓库代码与整理文字）。
