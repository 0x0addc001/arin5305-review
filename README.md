# ARIN5305 Final Review

HKUST **ARIN5305 — Artificial Intelligence in Software Engineering**（2026 Fall）期末复习 / 机考练习站。

纯静态站点，零依赖、零构建：双击 `index.html` 就能用，也可以直接部署到 GitHub Pages。

> 考试信息：2026-12-10 19:00–21:00 · Rm 1527, Lift 22 · Section L1（open hard-copy notes）
> 本站用于**复习与自测**；考试现场不能用电脑，所以还配了一份可打印的 6 页 A4 速查表。

---

## 界面

| 总览（倒计时 / 今日任务 / 薄弱模块） | 刷题（即时解析） |
|---|---|
| ![dashboard](docs/dashboard.png) | ![practice](docs/practice.png) |

| 机考（限时 + 答题卡 + 标记） | 交卷后自动判分与逐题回顾 |
|---|---|
| ![exam](docs/exam-running.png) | ![result](docs/exam-result.png) |

| 记忆卡（Leitner 盒子） | 进度（模块掌握度 / 错题本 / 日历） |
|---|---|
| ![cards](docs/cards.png) | ![stats](docs/stats.png) |

---

## 功能

| 页面 | 作用 |
|---|---|
| **总览** `index.html` | 倒计时、计划完成度、正确率、记忆卡掌握度、今日任务、最该补的模块 |
| **11 天计划** `plan.html` | 2026-11-29 → 12-10 的每日三块任务，勾选即存，可写当日备注 |
| **刷题** `practice.html` | 按模块 / 题型 / 错题本 / 没做过筛选；单选、多选、计算、简答四类；即时解析 |
| **机考** `exam.html` | 限时（20/60/120 分钟）、随机抽题、答题卡与标记、交卷自动判分、逐题回顾 |
| **记忆卡** `cards.html` | 60 张卡片，Leitner 盒子（box 0–4）推进，按模块或掌握度筛选 |
| **进度** `stats.html` | 各模块掌握度、错题本、机考记录、学习日历、导出 / 导入 / 重置 |
| **速查表** `cheatsheet.html` | 与 PDF 同源的全文速查表，支持关键词搜索与打印 |

小细节：暗色模式、键盘快捷键（刷题 `1`–`5` 选项、`Enter` 检查/下一题；记忆卡 `空格` 翻面）、进度 JSON 导出备份。

## 本地运行

```bash
# 方式一：直接打开（进度仍然可用，但个别浏览器在 file:// 下会禁用 localStorage）
open index.html

# 方式二（推荐）：起一个本地服务器
python3 -m http.server 8000
# 然后访问 http://localhost:8000
```

## 进度存储

- 全部数据存在浏览器的 `localStorage`（键名 `arin5305.v1`），不上传任何服务器。
- 换设备 / 换浏览器：在 **进度 → 导出 JSON** 备份，在新环境 **导入**。
- 隐私模式或 `file://` 下可能被禁用，此时页面顶部会提示"进度只保存在内存里"。

## 题库

- 约 100 道题，覆盖 14 个模块；每题带 `refs` 字段指回原始材料（例如 `notes/02 §6.3`），方便追查。
- 题型：`single` / `multi` / `numeric`（计算，支持小数与分数匹配）/ `short`（简答，自评）。
- 来源：课程课件与复习课 slide 的整理笔记 + 课程自测题 + 原创改编题。**不含**课件原文或教师版 PDF。

### 加题格式

把新题写进 `data/questions_<group>.json`（结构见任意现有文件），然后：

```bash
python3 tools/build_data.py     # 校验 + 生成 data/questions.js、data/cards.js、cheatsheet.html
```

```json
{
  "id": "cov-031",
  "topic": "graph",
  "type": "single",
  "difficulty": 2,
  "stem": "题干（支持 `行内代码`、**加粗**）",
  "code": "可选：Java 代码或图的文本描述",
  "options": ["A", "B", "C", "D"],
  "answer": [2],
  "explain": "解析",
  "tags": ["prime path"],
  "refs": "notes/01 §3.4"
}
```

`topic` 取值：`concepts` `graph` `dataflow` `instrumentation` `junit` `randoop` `symbolic` `concolic` `evosuite` `fl` `mutation` `apr` `llm` `harness`。

改完速查表源文件 `content/速查表.md` 后重跑 `build_data.py` 即可刷新页面；若要重新生成打印版 PDF：

```bash
python3 tools/build_pdf.py content/速查表.md content/速查表.pdf   # 需要本机有 Chrome
```

## 部署到 GitHub Pages

仓库已带 `.github/workflows/pages.yml`：推到 `main` 后会自动发布整站（静态文件，无需构建步骤）。

也可以手动：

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
node tests/smoke.cjs          # 7 个页面的渲染 / 判分 / 持久化 / 搜索冒烟测试
```

## 目录结构

```
.
├── index.html · plan.html · practice.html · exam.html · cards.html · stats.html · cheatsheet.html
├── assets/            # style.css + 各页面脚本（原生 JS，无框架）
├── data/              # topics.js, plan.js + 题库源 JSON 与生成的 questions.js / cards.js
├── content/           # 速查表.md（源）与可下载的 PDF
├── docs/              # README 用的界面截图
├── templates/         # cheatsheet.tpl.html
├── tools/             # build_data.py（校验+生成）、build_pdf.py、mdmath.py
├── tests/             # smoke.cjs（浏览器冒烟测试）
└── .github/workflows/ # GitHub Pages 自动发布
```

## 版权与致谢

- 课程、课件、作业与考试内容的版权归 **HKUST / 授课教师（Shing-Chi Cheung）** 所有。仓库**不包含**课件 PDF 原文，仅包含学习者的整理笔记、题目与解析；如用于公开发布，请自行确认符合课程的学术诚信与版权要求。
- 题目分值权重是根据课件周数与复习课篇幅的**估计**，非官方。
- License：MIT（仅覆盖本仓库代码与整理文字）。
