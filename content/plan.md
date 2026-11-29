# ARIN5305 Final 复习计划（2026-11-29 → 2026-12-10）

> 考试：**2026-12-10（周四）19:00–21:00，Rm 1527, Lift 22，Section L1，instructor CHEUNG, Shing-Chi**
> 形式：2 小时，**open hard-copy notes**（可带纸质笔记/打印稿，不能用电脑、不能上网）
> 你的预算：**5–6 小时/天 × 11 天 ≈ 58 小时**
> 已为你备好的材料：本目录下 `notes/`（4 份主题笔记）、`materials/`（全部课件 PDF + 文字版）、`mock/`（模拟卷）
> **在线复习/机考站**：`~/Documents/GitHub/0x0addc001/arin5305-review`（含 106 题题库、限时机考、记忆卡、进度追踪；本地 `python3 -m http.server 8766` 打开）

---

## 0. 一页总览（先读这一页，其余按天执行）

### 这门课的考试长什么样
课程是"**AI/自动化技术如何解决 SE 问题**"，考试不考背定义，考的是**把技术用在具体程序上**：

| 题型 | 占比估计 | 你需要的动作 |
|---|---|---|
| **手算题**（图覆盖 TR、prime path、def-use、路径条件、Tarantula、mutation score） | ~55% | 记住**模板 + 中间值写法**，练到 15 分钟一题 |
| **代码分析题**（给程序问 fault/error/failure、给测试问断言强弱） | ~15% | 会写"完整 state（含 PC）"、会构造反例 |
| **论述/设计题**（APR overfitting、LLM 局限、harness 设计、三层对比） | ~30% | 背"机制 → 假设 → 反例/改进"三段式 |

### 五个"必须拿满"的点（性价比最高）
1. **Prime path / 图覆盖 TR**：几乎必考，且有固定算法，练 5 题就能稳拿。
2. **Tarantula / Ochiai 手算 + 排名**：公式 1 行，套矩阵即可，最容易满分。
3. **Mutation score**：注意分母要减 equivalent mutant，一步错全错。
4. **Concolic 手算**（路径条件 → 取反 → 解新输入）：模板化，3 步搞定。
5. **Loop / Graph / Harness 三层对比表 + CoALA 四类记忆**：纯记忆，背了就有分。

### 三个高风险点（最容易翻车）
- **数据流覆盖 ADC/AUC/ADUP**：定义相似，TR 写错就零分 → D2 专项。
- **等价变异体判定**：mutation score 分母算错 → D5 专项。
- **论述题写空话**：没有反例、没有数字 → 用 `notes/` 里的"三段式模板"。

### 每天怎么用我（辅导协议）
- 每天开始：告诉我"今天是 D_k"，我给你当天**开场 10 分钟要点串讲 + 3 道热身题**。
- 做题时：把你的手写答案（拍照转文字/直接打字）发我，我**按评分点批改**并指出"扣分的那一行"。
- 卡住时：直接问"这题的 TR 为什么是这两条路径"，我给**最小反例**，不给你整段讲义。
- 每天结束：把当天 3 个公式/结论发我确认，我帮你写进速查表草稿。

### 最重要的战略判断（open-notes 考试的核心）
**这场考试真正的准备工作是"造一张 6 页的速查表"**，不是"读 13 遍 slides"。
计划里每天最后 30 分钟都在往速查表里加东西 → 到 D10 你手上会有一张自己写的、按题型组织的 A4 双面（3 张纸 / 6 页）速查表，考试时按题号直接翻。

---

## 1. 考试范围判断（有依据，不是猜）

### 1.1 在范围内（`30-Review.pdf` 复习课覆盖 = 老师给的考试范围信号）
`materials/txt/30-Review.txt` 共 101 页，覆盖顺序：

| Review 页 | 主题 | 对应课件 |
|---|---|---|
| p3–p13 | static vs dynamic analysis、fault/error/failure、RIP、testing vs debugging | 10-Intro, 12-OverviewTesting |
| p14–p27 | 图覆盖（NC/EC/EPC/PPC/CPC）、prime path 算法、数据流覆盖、插桩、subsumption | 13-StructuralCoverage |
| p28–p37 | 随机/反馈导向生成（Randoop、Sapienz 工业部署） | 16-RandomTesting |
| p38–p54 | 符号执行、concolic、约束求解、挑战 | 17-SymbolicExecution |
| p55 | EvoSuite（搜索式 + 遗传算法 + mutation 造断言） | 20-EvoSuite |
| p56–p62 | 故障定位（Tarantula、GZoltar） | 18-FaultLocalization |
| p63–p75 | 变异算子、GenProg/SPR/SemFix/Prophet/SapFix/Repairnator | 19-Mutation, 21-APR |
| p76–p81 | LLM for SE（long tail、两大策略、Findings/Advice） | 40-LLM |
| p82–p98 | Harness engineering（四要素、六组件、CoALA、AGENTS.md/SKILL.md、三层对比、Cordis） | 41-Harness |

### 1.2 **不复习**（证据：review deck 完全没有，且课程页标注 "additional reading" 或整行被注掉）
`22-Regression`、`23-Pointer Analysis`、`24-Slicing & Taint`、`25-Vulnerability`、`26-MSR`、`27-Experimentation`、`28-Concurrency`、`11-Pattern-Based Static Analysis`。

> 例外：如果 D10 已全部完成且有余力，只读 `14-CodeCoverage`（statement/branch/condition coverage，与 D2 强相关，30 分钟）。
> **不要**为了"求全"去啃 pointer analysis 和 slicing —— 它们在复习课里一页都没有。

### 1.3 分值权重（我的估计，用于分配时间）

| 模块 | 估计分值 | 依据 | 投入时间 |
|---|---|---|---|
| 基本概念（fault/error/failure、RIP、oracle） | 10 | 每年必有的第一题 | 3h |
| 图覆盖 + 数据流覆盖 | 18 | review 用 14 页讲，且有 2 套自测题 | 9h |
| JUnit / 覆盖率 / 断言强度 | 7 | 课件 58 页 + 与 oracle 绑定 | 3h |
| 随机 & 反馈导向（Randoop） | 8 | 课件 62 页 + Sapienz 工业案例 | 4h |
| 符号执行 / concolic | 12 | review 用 17 页，且有完整手算例题 | 7h |
| 搜索式（EvoSuite） | 6 | 1 周课，但 review 只 1 页 | 3h |
| 故障定位（Tarantula/Ochiai） | 8 | 经典手算题 | 4h |
| 变异测试 | 8 | 与 EvoSuite 的 oracle、APR 的 mutant 串联 | 4h |
| 自动程序修复 | 8 | 课件 100 页，工具对比多 | 5h |
| LLM for SE | 7 | 新增重点，论述题 | 4h |
| Harness Engineering | 8 | 新增重点（2 周课 + 17 页 review） | 5h |
| 模考 + 错题 + 速查表 | — | — | 8h |

---

## 2. 11 天日程（总表）

| Day | 日期 | 主题 | 时长 | 产出物 |
|---|---|---|---|---|
| **D0** | 11/29 日 | 摸底 + 建骨架 | 3h | 摸底分数、速查表骨架 |
| **D1** | 11/30 一 | 基本概念 + 图覆盖（NC/EC/EPC/PPC、prime path） | 6h | 速查表 P1 |
| **D2** | 12/01 二 | 数据流覆盖 + subsumption + JUnit/覆盖率/断言 | 6h | 速查表 P2 |
| **D3** | 12/02 三 | 随机/反馈导向（Randoop）+ 符号执行 | 6h | 速查表 P2–P3 |
| **D4** | 12/03 四 | concolic 手算专项 + EvoSuite | 5h | 速查表 P3 |
| **D5** | 12/04 五 | 变异测试 + 故障定位（Tarantula） | 6h | 速查表 P3 |
| **D6** | 12/05 六 | Ochiai/排名 + 自动程序修复（GenProg/SPR/SemFix/Prophet/SapFix） | 6h | 速查表 P4 |
| **D7** | 12/06 日 | LLM for SE | 4h | 速查表 P4 |
| **D8** | 12/07 一 | Harness Engineering（四要素/六组件/CoALA/三层对比） | 6h | 速查表 P5 |
| **D9** | 12/08 二 | **模拟卷 A（计时 2h）+ 批改 + 错题归因** | 6h | 得分报告、错题本 |
| **D10** | 12/09 三 | 错题重做 + 速查表定稿 + 打印 + 口述自测 | 6h | **打印版速查表** |
| **D11** | 12/10 四 | 白天轻复习（只翻速查表）→ 19:00 考试 | 2h | — |

> 弹性规则：**任何一天落后，先砍 D7 的 LLM 深度，再砍 D4 的 EvoSuite**，绝不砍 D1/D2/D5（手算题的分数不能丢）。

---

## 3. 每日详细任务

### D0 · 11/29（日）· 摸底 + 建骨架 —— 3h

| 块 | 时间 | 做什么 |
|---|---|---|
| ① | 30min | 读完本计划 §0–§2；把 `notes/` 四份笔记的**目录**扫一遍（不读正文），知道每份有什么 |
| ② | 90min | **闭卷摸底**：做 `materials/txt/Ex-Test1Q.txt` 里 4 个程序（findLast / lastZero / countPositive / oddOrPos）的 (a)–(f) 六小问。**先别看答案**，写不出就写"不会" |
| ③ | 60min | 对照 `notes/01-测试基础与覆盖.md` 的完整答案，标出：①概念没懂 ②描述不完整（比如漏写 PC）③完全不会。把结论写进下面的"摸底结论" |

**出口标准**：能说出 `fault / error / failure` 的区别，且知道"执行了 fault 但没 error"需要举什么例子（`square(2)`：`x+x` 对 2 恰好等于 `x*x`）。
**摸底结论（自己填）**：______________________

---

### D1 · 11/30（一）· 基本概念 + 图覆盖 —— 6h

| 块 | 时长 | 材料 | 动作 |
|---|---|---|---|
| ① 概念 | 2h | `notes/01` §1–§2；`materials/12-OverviewTesting.pdf` p1–p20 | 背"fault/error/failure + RIP + reachability≠observability"；用 `numZero` 和 `square` 两个例子各造 1 个"有 fault 无 failure"的输入 |
| ② 图覆盖 | 2.5h | `notes/01` §3；`materials/13-StructuralCoverage.pdf` p1–p40 | 手写：NC/EC/EPC/PPC 的定义、**prime path 逐层扩展算法**（Len 0 → Len 1 → …，`!` 终止、`*` 循环）、subsumption 图 |
| ③ 手算 | 1.5h | `notes/01` 工作例题；`materials/txt/Ex-Test2.txt` | **不看答案**重算 review p14 的 0–6 号图：写 NC/EC/EPC 的 TR → 再算 PPC 的 9 条 prime path → 构造最小测试集 |

**出口标准**：给任意 5–8 节点 CFG，**20 分钟内**列出全部 prime path 并写出 PPC 的测试路径集。
**自测**：不看笔记，默写"为什么 PPC subsumes EPC/EC/NC，而 CPC 不可行"。

---

### D2 · 12/01（二）· 数据流覆盖 + JUnit/覆盖率 —— 6h

| 块 | 时长 | 材料 | 动作 |
|---|---|---|---|
| ① 数据流 | 2.5h | `notes/01` §4；`13-StructuralCoverage.pdf` p40–p70 | 背 def/use（c-use, p-use）/du-path/du(ni,nj)；**手算** review p20–p23 的 "All-defs / All-uses / All-du-paths for X" 三问，逐条写 TR |
| ② subsumption | 1h | `notes/01` §3.6 | 默画完整 subsumption 图（含 ADUP ⊒ AUC ⊒ ADC），并写出 3 个"不可比较"的反例 |
| ③ JUnit/覆盖率 | 2.5h | `notes/02` §2–§3；`materials/15-JUnit.pdf` | 写 1 个强断言 + 1 个弱断言（同一被测方法），说明弱断言为什么"永远通过"；statement vs branch vs condition coverage 的差别（用 `x>0 && y>0` 举例） |

**出口标准**：给一个 7 节点图和一个变量，**15 分钟**写出 ADC/AUC/ADUP 的 TR，并指出哪条 TR 需要"loop 执行 2 次"。
**输出**：速查表 P1 完成（覆盖部分全部公式 + 一个算例）。

---

### D3 · 12/02（三）· Randoop + 符号执行 —— 6h

| 块 | 时长 | 材料 | 动作 |
|---|---|---|---|
| ① Randoop | 2h | `notes/02` §4；`16-RandomTesting.pdf` | 背 5 条内建 oracle（contracts）；能解释"冗余输入/非法输入为什么丢弃"；说出 4 条局限（无 oracle、spurious failure…） |
| ② 符号执行 | 3h | `notes/02` §5；`17-SymbolicExecution.pdf` p1–p20 | 手推 `foo(x,y)` 交换三次的**完整符号执行树**：每步写 `⟨x→…, y→…, PC⟩`，最后得出 `a>b ∧ b-a>0` 为 **UNSAT**（assert 是死代码） |
| ③ 练习 | 1h | `notes/02` 模拟题 1 | 不给答案重做一遍，重点检查代数 |

**出口标准**：能回答"符号执行能证明 bug 不存在吗？"（能，若所有路径的 assert 条件 UNSAT）并说明它与随机测试的本质差别。
**易错点自查**：交换后是 `x=b, y=a`，判定是 `b-a>0`，**不是** `a-b>0`。

---

### D4 · 12/03（四）· concolic 专项 + EvoSuite —— 5h

| 块 | 时长 | 材料 | 动作 |
|---|---|---|---|
| ① concolic | 3h | `notes/02` §6；`17-SymbolicExecution.pdf` p25–p36 | 从 `foo(15,10)` 出发手算：收集 PC → 选一个条件取反 → 解约束 → 得新输入 `foo(15,21)` → **代回验证**是否走到 assert |
| ② EvoSuite | 1.5h | `notes/02` §7；`20-EvoSuite.pdf` | 背遗传算法 8 步；写 fitness 公式（分支距离 `d` + 已覆盖=0 / 未执行=1）；解释"为什么 EvoSuite 用 mutation 造断言"、"最后选哪个个体" |
| ③ 复盘 | 0.5h | — | 做 `notes/02` 的三方法对比表（默写） |

**出口标准**：给一段带 `if (z > 100 && y > 20)` 的程序 + 初始输入，**10 分钟**内写出 PC、取反后的约束、新输入。
**输出**：速查表 P2 完成。

---

### D5 · 12/04（五）· 变异测试 + Tarantula —— 6h

| 块 | 时长 | 材料 | 动作 |
|---|---|---|---|
| ① 变异 | 2.5h | `notes/03` §2；`19-Mutation.pdf` | 背 mutant / killed / alive / equivalent / MS 公式；对 `if (i > 0) return "Bar"; else return "Foo!";` 手写 5 个 mutant 并判等价性；说清 strong vs weak kill（RIP 三行） |
| ② mutation score 练 | 1.5h | `notes/03` 模拟题 | 给程序+测试+kill 矩阵，**手算 MS 并指出该给哪个 surviving mutant 加什么输入** |
| ③ Tarantula | 2h | `notes/03` §1；`18-FaultLocalization.pdf` | 用 review p56–p62 的 `mid()` 例子逐行算：`X=NEF/NF, Y=NES/NS, T=X/(X+Y)`，核对 0.5/0.625/0.714/0.833 |

**出口标准**：15 分钟内完成一张 8 行 × 6 列的覆盖矩阵 → Tarantula 打分 → 排名（含 ties 处理）。

---

### D6 · 12/05（六）· 排名进阶 + 程序修复 —— 6h

| 块 | 时长 | 材料 | 动作 |
|---|---|---|---|
| ① Ochiai | 1.5h | `notes/03` §1.5 | 背 Ochiai 公式，用同一张矩阵与 Tarantula 对比排名差异，解释为什么 |
| ② APR | 3h | `notes/03` §3；`21-APR.pdf` | 背通用流水线（localization → generate-and-validate → selection）；GenProg（insert/replace/delete + crossover，fitness=通过测试数）；SPR（potentially guarded control statement，38/69 vs GenProg 16 vs AE 25）；SemFix（符号执行 + 约束 → `bias = b + 100`）；Prophet（777 human fixes 学排序）；SapFix/Repairnator（templated fix、revert、CI bot） |
| ③ 论述模板 | 1.5h | `notes/03` §4 | 写"plausible fix ≠ correct fix"的三段式：机制 → 假设（测试够强）→ 反例（`if (x==3) return 9;` 通过所有测试但错） |

**出口标准**：能在 3 分钟内说清"GenProg / SPR / SemFix 的搜索空间分别是什么、为什么 SPR 修得更多"。

---

### D7 · 12/06（日）· LLM for SE —— 4h

| 块 | 时长 | 材料 | 动作 |
|---|---|---|---|
| ① 任务与局限 | 1.5h | `notes/04` §2；`40-LLM.pdf` | 背 LLM 能做的 SE 任务清单 + 三类局限（weak logical reasoning / long tail / hallucination）；**手写** `max_sublist_sum` 反例：输入 `[4,-5,2,1,-1,3]`，LLM 输出 2，期望 5，并说清缺了什么不变式 |
| ② 两大策略 | 1.5h | `notes/04` §2.4–2.6 | Strategy 1（任务变换 t → t1,t2…）与 Strategy 2（fine-tuning / context / prompt chaining+RAG / test-time compute & TTT），每种写"适用场景 + 代价" |
| ③ 论述 | 1h | `notes/04` §2.7 | 背 Findings/Advice（不单独用 LLM、只用于常见任务、永远验证、用 SE 技术增强） |

**出口标准**：被问"LLM 能不能判断程序正确"时，能在 2 分钟内给出反例 + 机制 + 应对（测试/形式化/SE 技术增强）。

---

### D8 · 12/07（一）· Harness Engineering —— 6h

| 块 | 时长 | 材料 | 动作 |
|---|---|---|---|
| ① 定义与四要素 | 1.5h | `notes/04` §3；`41-Harness.pdf` p1–p30 | 背 `Agent = LLM + Harness`；四要素（agent loop / context-memory / tool interface / control-guard）；六组件（Controller, Actions, Sandbox, State/Memory, Observations, Logger）**每个都要能答"没有它会怎样"** |
| ② CoALA + AGENTS/SKILL | 2h | `notes/04` §3.4–3.5 | 四类记忆做归类练习：`AGENTS.md`=semantic、`SKILL.md`=procedural、日志/轨迹=episodic、`latest observation`=working；KV cache 压缩对象=episodic；说清 AGENTS.md（durable policy）vs SKILL.md（task procedure）分工 |
| ③ 三层对比 + 设计题 | 2.5h | `notes/04` §3.6–3.7 | **默写 p98 的 Loop / Graph / Harness 三层对比表**（objective / scope / what it adds / does not mandate / typical failure）；然后写一份"强化弱断言 agent"的 harness 设计（组件 + 策略 + 停止条件 + 报告字段） |

**出口标准**：5 分钟内画出三层对比表 4 行内容，且能对"agent 死循环 / 乱改文件 / 倒日志"三个症状分别指出该修哪一层。

---

### D9 · 12/08（二）· 模拟卷 A —— 6h

| 块 | 时长 | 做什么 |
|---|---|---|
| ① | 120min | **严格计时 2 小时**做 `mock/模拟卷A-题目.md`，只允许翻自己的速查表（模拟真实条件） |
| ② | 90min | 对 `mock/模拟卷A-答案与评分.md` 批改，**按评分点给分**（不要只看得数） |
| ③ | 90min | 错题归因：分三类 —— (i) 公式记错 (ii) 中间步骤漏写 (iii) 概念不会。每类写一条"下次怎么防" |

**出口标准**：得分 ≥ 70/100；若 < 70，把失分最多的两个模块排到 D10 上午重做。

---

### D10 · 12/09（三）· 查漏 + 速查表定稿 + 打印 —— 6h

| 块 | 时长 | 做什么 |
|---|---|---|
| ① | 2h | 重做 D9 的所有错题（**不看答案**），再对一遍 |
| ② | 2h | 速查表定稿：按"题号顺序"重排，把 5 个必拿分点做成**模板卡**（见 §4.2），每张卡 ≤ 半页 |
| ③ | 1h | **打印**（双面、A4、2–3 张），并做"翻页测试"：随机指一个题型，10 秒内能翻到 |
| ④ | 1h | 口述自测：对着空速查表，把每个模块的"机制 → 假设 → 反例"讲一遍（讲不出就说明没记住） |

**出口标准**：打印稿在手，且"Tarantula 公式在第几页"你能 5 秒答出。

---

### D11 · 12/10（四）· 考试日 —— 2h + 考试

- 上午（2h）：**只翻速查表**，不做新题。重点看：prime path 算法、def-use 定义、concolic 三步、Tarantula、MS 分母、三层对比表。
- 考前 30 分钟：不看书，闭眼默写 5 个公式（Tarantula、Ochiai、MS、fitness、MS 的 equivalent 修正）。
- 考场策略（见 §5.3）。

---

## 4. open-notes 考试策略

### 4.1 速查表结构（已按此结构生成 `速查表.pdf`，共 6 页 A4 = 双面打印 3 张，按题型而非章节组织）
| 页 | 内容 | 对应题型 |
|---|---|---|
| **P1** | 概念表（fault/error/failure、RIP、oracle、coverage 形式化）+ 图覆盖五准则 + prime path 算法 + subsumption + **完整算例** | 第 1、2 题 |
| **P2** | 数据流（def/use/du-path/ADC/AUC/ADUP 算例）+ 三种插桩 + JUnit 强弱断言 + Randoop contracts + 符号执行 | 第 2、3、4 题 |
| **P3** | Concolic 五步 + 三方法对比表 + EvoSuite（GA 8 步 / fitness 公式）+ 变异（MS / 等价体 / 算子）+ Tarantula/Ochiai **填好的示例矩阵** | 第 5、6 题 |
| **P4** | APR 工具对比表 + LLM（long tail、5 手段、Findings）+ Harness（四要素/六组件/CoALA/**三层对比表**） | 论述题 |
| **P5** | 五张答题模板（图覆盖 / 数据流 / concolic / Tarantula-Mutation / 论述三段式） | 全卷 |
| **P6** | 数字清单（0.833、38/69、777、1.82 vs 0.273…） | 论述题论据 |

> 改完 → 运行 `python3 tools/build_pdf.py 速查表.md 速查表.pdf` 重新生成 PDF（需要 Chrome）。

### 4.2 五张模板卡（每张 ≤ 半页，直接照抄答题）
1. **Tarantula 卡**：矩阵模板 + `X=NEF/NF`、`Y=NES/NS`、`T=X/(X+Y)` + 一行"注意 NES 是执行过该行的通过测试**个数**，NS 是总数" + ties 处理。
2. **Mutation score 卡**：`MS = killed / (total − equivalent)` + "stillborn 不计入分母" + "weak vs strong kill 的 RIP 三行"。
3. **Concolic 卡**：①具体执行记录路径 ②每步记 `PC` ③选一个条件取反 ④解新输入 ⑤**代回验证**。
4. **Prime path 卡**：按长度分层；`!` 终止、`*` 循环（循环体首尾相同的 path 记一次）；PPC 测试集不唯一。
5. **论述三段卡**：`机制（做什么 + 为什么有效）→ 假设（它依赖什么前提）→ 反例/改进（前提不成立时怎么办）`。

### 4.3 考场时间分配（120 分钟）
| 阶段 | 时间 | 做什么 |
|---|---|---|
| 0–5 min | 5 | 通读全卷，标出"计算题"和"论述题"，决定做题顺序 |
| 5–75 min | 70 | **先做全部计算题**（它们有唯一答案，分值确定），每题限 15–20 分钟，超时先写公式拿步骤分再跳过 |
| 75–105 min | 30 | 论述题：每题先列 3 个要点（1 分钟），再展开；**每个论点必须带一个具体例子或数字** |
| 105–118 min | 13 | 回头补跳过的题，检查：单位/分母/排名 ties/最后一句结论 |
| 118–120 | 2 | 检查姓名学号、题号是否错位 |

> 手写要点：计算题**必须写出中间值**（`NEF=1, NF=1, X=1.000`），评分只看中间步骤；论述题**分点写、标号**，不要写成大段散文。

---

## 5. 每日打卡表（打印出来贴桌上）

| Day | 日期 | 主题 | 完成块 ①②③ | 出口标准达成 | 速查表更新 | 备注 |
|---|---|---|---|---|---|---|
| D0 | 11/29 | 摸底 | ☐☐☐ | ☐ | ☐ | |
| D1 | 11/30 | 概念+图覆盖 | ☐☐☐ | ☐ | ☐ | |
| D2 | 12/01 | 数据流+JUnit | ☐☐☐ | ☐ | ☐ | |
| D3 | 12/02 | Randoop+符号执行 | ☐☐☐ | ☐ | ☐ | |
| D4 | 12/03 | concolic+EvoSuite | ☐☐☐ | ☐ | ☐ | |
| D5 | 12/04 | 变异+Tarantula | ☐☐☐ | ☐ | ☐ | |
| D6 | 12/05 | Ochiai+APR | ☐☐☐ | ☐ | ☐ | |
| D7 | 12/06 | LLM | ☐☐☐ | ☐ | ☐ | |
| D8 | 12/07 | Harness | ☐☐☐ | ☐ | ☐ | |
| D9 | 12/08 | 模拟卷 A | ☐☐☐ | ☐（≥70） | ☐ | 得分：___ |
| D10 | 12/09 | 错题+定稿 | ☐☐☐☐ | ☐ | ☐（打印） | |

---

## 6. 材料索引

| 文件 | 内容 | 什么时候用 |
|---|---|---|
| [`notes/01-测试基础与覆盖.md`](notes/01-测试基础与覆盖.md) | 概念、图覆盖、数据流、插桩、Ex-Test1Q 全部答案 | D0–D2 |
| [`notes/02-自动化测试生成.md`](notes/02-自动化测试生成.md) | JUnit、oracle、Randoop、符号执行树、concolic、EvoSuite | D2–D4 |
| [`notes/03-定位-变异-修复.md`](notes/03-定位-变异-修复.md) | SBFL 逐行手算、变异算子与 MS、APR 全工具链 | D5–D6 |
| [`notes/04-LLM与Harness.md`](notes/04-LLM与Harness.md) | LLM 局限与策略、harness 六组件、CoALA、三层对比 | D7–D8 |
| `materials/*.pdf` | 全部课件（已重命名为 `序号-主题.pdf`） | 精读时对照 |
| `materials/txt/*.txt` | 课件的全文文字版（可搜索） | 查原话、抄定义 |
| `materials/txt/Ex-Test1Q.txt` / `Ex-Test2.txt` | 课程自测题（fault/error/failure + 图覆盖） | D0、D1 |
| `mock/模拟卷A-题目.md` + `模拟卷A-答案与评分.md` | 2 小时全真模拟 + 评分点 | D9 |
| `速查表.md` / `速查表.pdf` | 6 页 A4 速查表（已生成；每天往里加东西，D10 定稿打印） | 全程 + 考场 |

---

## 7. 风险预案

| 风险 | 触发信号 | 应对 |
|---|---|---|
| 进度落后 2 天以上 | D4 结束时 D3 还没完成 | 砍 EvoSuite 精读（只背 fitness + 对比表）、砍 LLM 的 long tail 细节（只背 5 手段清单） |
| 计算题反复算错 | 同一题型错 2 次 | 停止刷题，回到"模板卡"，把**中间值书写格式**固定下来，再刷 3 题同类 |
| 概念记不住 | 口述自测讲不出 | 改用"例子驱动记忆"：每个概念绑定一个程序（fault→`numZero`、concolic→`foo(15,10)`、MS→`foo(i)`） |
| 考前焦虑 | D10 还在开新内容 | **禁止**开新主题；只做错题 + 速查表 + 口述 |
| 考试时间不够 | 模拟卷 D9 超时 | 严格执行"15 分钟一题，超时写公式走人"；论述题先列 3 点再展开 |

---

*计划生成于 2026-11-29。执行中随时告诉我进度，我会按实际完成情况动态调整 D5 之后的安排。*
