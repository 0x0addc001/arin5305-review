/* 12-day study plan (2026-11-29 → 2026-12-10). Each entry carries zh + en text. */
window.PLAN = [
  {
    id: 'd0', date: '2026-11-29', day: 'D0', week: '周日', weekEn: 'Sun',
    title: '摸底 + 建骨架', titleEn: 'Baseline + scaffold',
    hours: 3, topics: ['concepts'],
    tasks: [
      { t: '读完复习计划 §0–§2，扫一遍 notes/ 四份笔记的目录', tEn: 'Read plan §0–§2; skim the contents of the four notes', m: '30min' },
      { t: '闭卷做 Ex-Test1Q 四个程序（findLast / lastZero / countPositive / oddOrPos）的 (a)–(f)', tEn: "Do Ex-Test1Q's four programs (findLast / lastZero / countPositive / oddOrPos), parts (a)–(f), closed book", m: '90min' },
      { t: '对照 notes/01 的完整答案，标出「概念没懂 / 描述不完整 / 完全不会」三类', tEn: 'Compare with the full answers in notes/01 and tag each gap: concept / incomplete / lost', m: '60min' }
    ],
    exit: '能说出 fault / error / failure 的区别，并举出「执行了 fault 却没有 error」的例子',
    exitEn: 'Explain fault vs error vs failure and give an input that executes a fault without producing an error'
  },
  {
    id: 'd1', date: '2026-11-30', day: 'D1', week: '周一', weekEn: 'Mon',
    title: '基本概念 + 图覆盖', titleEn: 'Concepts + graph coverage',
    hours: 6, topics: ['concepts', 'graph'],
    tasks: [
      { t: '概念：fault/error/failure、RIP、reachability ≠ observability，用 numZero 与 square 各造一个反例', tEn: 'Concepts: fault/error/failure, RIP, reachability ≠ observability — one counterexample each with numZero and square', m: '2h' },
      { t: '图覆盖：NC/EC/EPC/PPC/CPC 定义 + prime path 逐层扩展算法 + subsumption 图', tEn: 'Graph coverage: NC/EC/EPC/PPC/CPC, the layered prime-path algorithm, the subsumption graph', m: '2.5h' },
      { t: '手算：7 节点图写 NC/EC/EPC 的 TR，再算 9 条 prime path 与最小测试集', tEn: 'By hand: NC/EC/EPC TRs on the 7-node graph, then the 9 prime paths and a minimal test set', m: '1.5h' }
    ],
    exit: '给任意 5–8 节点 CFG，20 分钟内列出全部 prime path 并写出 PPC 测试路径集',
    exitEn: 'Given any 5–8 node CFG, list every prime path and a PPC test set within 20 minutes'
  },
  {
    id: 'd2', date: '2026-12-01', day: 'D2', week: '周二', weekEn: 'Tue',
    title: '数据流覆盖 + JUnit', titleEn: 'Data-flow coverage + JUnit',
    hours: 6, topics: ['dataflow', 'instrumentation', 'junit'],
    tasks: [
      { t: 'def / use（c-use, p-use）/ du-path / def-clear / reach 的定义', tEn: 'Definitions: def / use (c-use, p-use) / du-path / def-clear / reach', m: '2.5h' },
      { t: '手算 ADC / AUC / ADUP 三准则（review p20–p23 的三问，写出每条 TR）', tEn: 'By hand: ADC / AUC / ADUP on review p20–p23, writing every TR', m: '1.5h' },
      { t: 'JUnit 注解、断言强弱、oracle 来源；statement vs branch vs condition coverage', tEn: 'JUnit annotations, weak vs strong assertions, oracle sources; statement vs branch vs condition coverage', m: '2h' }
    ],
    exit: '给一个图与一个变量，15 分钟写出 ADC/AUC/ADUP 的 TR，并指出哪条需要 loop 执行 2 次',
    exitEn: 'Given a graph and a variable, write the ADC/AUC/ADUP TRs in 15 minutes and say which needs two loop iterations'
  },
  {
    id: 'd3', date: '2026-12-02', day: 'D3', week: '周三', weekEn: 'Wed',
    title: 'Randoop + 符号执行', titleEn: 'Randoop + symbolic execution',
    hours: 6, topics: ['randoop', 'symbolic'],
    tasks: [
      { t: 'Randoop：三机制、5 条内建契约、冗余/非法输入剪枝、4 条局限', tEn: 'Randoop: three mechanisms, five built-in contracts, pruning of illegal/redundant inputs, four limitations', m: '2h' },
      { t: '符号执行：手推 foo(x,y) 交换三语句的完整执行树，得出 a>b ∧ b-a>0 为 UNSAT', tEn: 'Symbolic execution: derive the full tree for foo(x,y) after the three swaps; conclude a>b ∧ b-a>0 is UNSAT', m: '3h' },
      { t: '对照 review p38–p54，确认每一步的 PC 写法', tEn: 'Check every PC against review p38–p54', m: '1h' }
    ],
    exit: '能回答「符号执行能证明 bug 不存在吗」并说明它与随机测试的本质差别',
    exitEn: 'Answer “can symbolic execution prove a bug is absent?” and contrast it with random testing'
  },
  {
    id: 'd4', date: '2026-12-03', day: 'D4', week: '周四', weekEn: 'Thu',
    title: 'Concolic + EvoSuite', titleEn: 'Concolic + EvoSuite',
    hours: 5, topics: ['concolic', 'evosuite'],
    tasks: [
      { t: 'concolic 五步：从 foo(15,10) 手算取反 → 解约束 → foo(15,21) → 代回验证', tEn: 'Concolic in five steps: from foo(15,10), negate → solve → foo(15,21) → validate', m: '3h' },
      { t: 'EvoSuite：遗传算法 8 步、fitness 公式与距离函数、mutation 造断言', tEn: 'EvoSuite: the 8 GA steps, the fitness formula and distance function, mutation-based assertions', m: '1.5h' },
      { t: '默写「随机 / 符号 / 搜索式」三方法对比表', tEn: 'Recite the comparison table for random / symbolic / search-based', m: '0.5h' }
    ],
    exit: '给一段带 if (z > 100 && y > 20) 的程序与初始输入，10 分钟内写出 PC、取反后约束、新输入',
    exitEn: 'With if (z > 100 && y > 20) and an initial input, write the PC, the negated constraint and the new input in 10 minutes'
  },
  {
    id: 'd5', date: '2026-12-04', day: 'D5', week: '周五', weekEn: 'Fri',
    title: '变异测试 + Tarantula', titleEn: 'Mutation testing + Tarantula',
    hours: 6, topics: ['mutation', 'fl'],
    tasks: [
      { t: 'mutant / killed / equivalent / MS 公式；对 foo(i) 手写 5 个 mutant 并判等价性', tEn: 'mutant / killed / equivalent / MS formula; write five mutants of foo(i) and decide equivalence', m: '2.5h' },
      { t: 'kill 矩阵手算 mutation score，并指出该给哪个 surviving mutant 补什么输入', tEn: 'Compute the mutation score from a kill matrix; say which input kills each survivor', m: '1.5h' },
      { t: 'Tarantula：mid() 例子逐行算 X、Y、T，核对 0.5 / 0.625 / 0.714 / 0.833', tEn: 'Tarantula: row by row on the mid() example, reproducing 0.5 / 0.625 / 0.714 / 0.833', m: '2h' }
    ],
    exit: '15 分钟内完成 8 行 × 6 列覆盖矩阵 → 打分 → 排名（含 ties 处理）',
    exitEn: 'Score and rank an 8×6 coverage matrix in 15 minutes, handling ties'
  },
  {
    id: 'd6', date: '2026-12-05', day: 'D6', week: '周六', weekEn: 'Sat',
    title: 'Ochiai + 程序修复', titleEn: 'Ochiai + program repair',
    hours: 6, topics: ['fl', 'apr'],
    tasks: [
      { t: 'Ochiai 公式，与 Tarantula 在同一张矩阵上对比排名差异并解释原因', tEn: 'Ochiai formula; rank the same matrix and explain where it differs from Tarantula', m: '1.5h' },
      { t: 'GenProg / SPR / SemFix / Prophet / SapFix / Repairnator 的机制与关键数字', tEn: 'Mechanisms and key numbers for GenProg / SPR / SemFix / Prophet / SapFix / Repairnator', m: '3h' },
      { t: '写「plausible fix ≠ correct fix」三段式论述模板', tEn: 'Draft the three-part argument for “plausible ≠ correct”', m: '1.5h' }
    ],
    exit: '3 分钟内说清 GenProg / SPR / SemFix 的搜索空间与为什么 SPR 修得更多',
    exitEn: 'Explain the search spaces of GenProg / SPR / SemFix and why SPR fixes more, in 3 minutes'
  },
  {
    id: 'd7', date: '2026-12-06', day: 'D7', week: '周日', weekEn: 'Sun',
    title: 'LLM for SE', titleEn: 'LLM for SE',
    hours: 4, topics: ['llm'],
    tasks: [
      { t: 'LLM 能做的 SE 任务、三类局限；手写 max_sublist_sum 反例与错因', tEn: 'SE tasks LLMs can do, the three limitations; write the max_sublist_sum counterexample and why it fails', m: '1.5h' },
      { t: 'long tail 与两大策略（任务变换 / 五种知识增强手段），每种写适用场景与代价', tEn: 'The long tail and the two strategies (task transformation / five knowledge-injection means), with use case and cost', m: '1.5h' },
      { t: 'Findings / Advice + 一道论述题练习', tEn: 'Findings / Advice plus one essay question', m: '1h' }
    ],
    exit: '被问「LLM 能不能判断程序正确」时，2 分钟内给出反例 + 机制 + 应对',
    exitEn: 'Answer “can an LLM judge correctness?” with a counterexample, the mechanism and a mitigation, in 2 minutes'
  },
  {
    id: 'd8', date: '2026-12-07', day: 'D8', week: '周一', weekEn: 'Mon',
    title: 'Harness Engineering', titleEn: 'Harness engineering',
    hours: 6, topics: ['harness'],
    tasks: [
      { t: 'Agent = LLM + Harness；四要素、六组件与「没有它会怎样」', tEn: 'Agent = LLM + Harness; the four elements, the six components and what breaks without each', m: '1.5h' },
      { t: 'CoALA 四类记忆 + 载体；AGENTS.md vs SKILL.md 分工', tEn: "CoALA's four memory types and their carriers; AGENTS.md vs SKILL.md", m: '2h' },
      { t: '默写 Loop / Graph / Harness 三层对比表；写一份「强化弱断言」的 harness 设计', tEn: 'Recite the Loop / Graph / Harness comparison table; design a harness that strengthens a weak assertion', m: '2.5h' }
    ],
    exit: '5 分钟内画出三层对比表 4 行内容，并针对三个症状指出该修哪一层',
    exitEn: 'Reproduce the three-layer table in 5 minutes and map three symptoms to the layer to fix'
  },
  {
    id: 'd9', date: '2026-12-08', day: 'D9', week: '周二', weekEn: 'Tue',
    title: '模拟卷 A（机考）', titleEn: 'Mock paper A (timed)',
    hours: 6, topics: [],
    tasks: [
      { t: '严格计时 120 分钟做模拟卷 A（只用本站「集测」或纸质卷）', tEn: 'Sit mock paper A under a strict 120-minute clock (timed exam or paper)', m: '2h' },
      { t: '按评分点批改，不要只看得数', tEn: 'Mark against the rubric, not just the final numbers', m: '1.5h' },
      { t: '错题归因：公式记错 / 中间步骤漏写 / 概念不会，各写一条防线', tEn: 'Classify each miss (wrong formula / missing step / unknown concept) and write one guard for each', m: '1.5h' }
    ],
    exit: '得分 ≥ 70 / 100；若低于 70，把失分最多的两个模块排到 D10 上午重做',
    exitEn: 'Score ≥ 70/100; otherwise redo the two weakest modules on D10 morning'
  },
  {
    id: 'd10', date: '2026-12-09', day: 'D10', week: '周三', weekEn: 'Wed',
    title: '查漏 + 速查表定稿', titleEn: 'Gaps + finalise the cheat sheet',
    hours: 6, topics: [],
    tasks: [
      { t: '重做全部错题（不看答案），再核对一遍', tEn: 'Redo every missed question without looking, then check', m: '2h' },
      { t: '速查表定稿：按题号顺序排版，5 个必拿分点做成模板卡', tEn: 'Finalise the cheat sheet: order by question type, turn the five must-score points into template cards', m: '2h' },
      { t: '口述自测 + 翻页测试：随机指一个题型，10 秒内翻到', tEn: 'Oral self-test and flip test: reach any question type within 10 seconds', m: '1h' },
      { t: '双面打印 3 张，装订好', tEn: 'Print three sheets double-sided and bind them', m: '1h' }
    ],
    exit: '打印稿在手，且「Tarantula 公式在第几页」5 秒内答出',
    exitEn: 'Printed copy in hand; locate the Tarantula formula within 5 seconds'
  },
  {
    id: 'd11', date: '2026-12-10', day: 'D11', week: '周四', weekEn: 'Thu',
    title: '考试日', titleEn: 'Exam day',
    hours: 2, topics: [],
    tasks: [
      { t: '上午只翻速查表，不做新题', tEn: 'Morning: only flip through the cheat sheet, no new questions', m: '2h' },
      { t: '考前 30 分钟闭眼默写 5 个公式（Tarantula / Ochiai / MS / fitness / 等价体修正）', tEn: 'Thirty minutes before: write the five formulas from memory (Tarantula / Ochiai / MS / fitness / equivalent correction)', m: '30min' },
      { t: '19:00 考试（Rm 1527, Lift 22）', tEn: '19:00 exam (Rm 1527, Lift 22)', m: '120min' }
    ],
    exit: '五个公式全部默写正确，答题顺序按「先计算题、再论述题」',
    exitEn: 'All five formulas correct; answer calculation questions before essays'
  }
];
