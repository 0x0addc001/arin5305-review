window.QUESTIONS = [
 {
  "id": "cov-001",
  "topic": "concepts",
  "type": "single",
  "difficulty": 1,
  "stem": "下列关于 fault / error / failure 以及 testing / debugging 的说法，哪一个是正确的？",
  "options": [
   "fault 只在程序运行时才存在，程序不运行就没有 fault",
   "error 是 fault 在运行中的表现，指某一时刻不正确的内部 state（含 PC）",
   "failure 是代码里的静态缺陷，error 是它对外可见的表现",
   "testing 的方向是从 failure 出发找 fault，debugging 的方向是从输入出发找 failure"
  ],
  "answer": [
   1
  ],
  "explain": "正确项对应幻灯片定义：error 是 an incorrect internal state that is the manifestation of some fault，而且 state 要含程序计数器 PC。选项 A 把 fault 说成运行期产物，但 fault 是 static defect，不运行程序也存在于代码里。选项 C 把 failure 与 fault 对调：failure 是 observable incorrect behavior，静态缺陷才是 fault。选项 D 把两者的方向说反：testing 是 input→failure，debugging 是 failure→fault。",
  "tags": [
   "fault",
   "error",
   "failure",
   "debugging"
  ],
  "refs": "notes/01 §2.1"
 },
 {
  "id": "cov-002",
  "topic": "concepts",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于 RIP 模型（Reachability–Infection–Propagation），下列哪些说法正确？（多选）",
  "options": [
   "R、I、P 三个条件同时成立时才会出现 failure，缺任一都不会有 failure",
   "执行到 fault 但内部 state 与 golden version 完全一致时，仍然算发生了 error",
   "描述 infection 时必须给出完整 state，程序计数器 PC 是 state 的一部分",
   "failure 一旦出现，说明之前一定发生过 error（错误的内部 state）",
   "只要覆盖率达到 100%，就一定同时满足 infection 与 propagation"
  ],
  "answer": [
   0,
   2,
   3
  ],
  "explain": "正确项：RIP 是 failure 发生的三个必要条件，缺一不可；infection 要求 state 与 golden 不同，而 state 含 PC，漏写 PC 就描述不出 infection；failure 是感染后的 state 传播到输出，所以必然先有 error。选项 B 错在把 coincidental correctness 误判成 error：square(2) 里 x+x 与 x*x 都得 4，state 完全相同，连 infection 都没有。选项 E 错在混淆 R 与 I/P：覆盖率只保证 R（执行到 TR），既不保证 state 变错，也不保证传播到输出。",
  "tags": [
   "RIP",
   "infection",
   "coincidental correctness"
  ],
  "refs": "notes/01 §2.2"
 },
 {
  "id": "cov-003",
  "topic": "concepts",
  "type": "single",
  "difficulty": 2,
  "stem": "下面的方法有一个 fault（第 2 行应为 `x * x`）。对测试 `square(2)`，R、I、P 三个条件各自是否成立？",
  "code": "public static int square (int x) {\n  int result = x + x;   // fault: 应为 x * x\n  return result;\n}\n// test: square(2)",
  "options": [
   "R 成立，I 成立，P 不成立 —— 有 error 但没有 failure",
   "R 成立，I 不成立，P 不成立 —— 连 error 都没有（coincidental correctness）",
   "R 不成立 —— 执行不到 fault 所在行",
   "R、I、P 全部成立 —— 属于 failure"
  ],
  "answer": [
   1
  ],
  "explain": "x = 2 时 faulty 的 x+x 与 golden 的 x*x 都等于 4，返回前的 state（x、result、PC）与 golden 完全一致，所以没有 infection，也就没有 propagation，属于 coincidental correctness。选项 A 描述的是 numZero([2,7,0]) 那种「有 error、无 failure」的情形，本题 state 根本没变错，不能这样答。选项 C 错：fault 所在行确实被执行了。选项 D 错：返回值 4 与期望 4 相同，没有可见的错误行为。",
  "tags": [
   "coincidental correctness",
   "RIP",
   "square"
  ],
  "refs": "notes/01 §2.2"
 },
 {
  "id": "cov-004",
  "topic": "concepts",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 static analysis 与 dynamic analysis，下列说法哪一个是正确的？",
  "options": [
   "code inspection、FindBugs 这类不执行程序的检查属 static analysis，可能有较高的 false positive",
   "单元测试与随机测试属 static analysis，因为它们在编译之后才运行",
   "static analysis 最多只能发现 5–10% 的质量问题，所以实践中应当完全放弃",
   "dynamic analysis 可以通过执行程序证明程序里不再有 bug"
  ],
  "answer": [
   0
  ],
  "explain": "正确项：static analysis 是 validate without program execution（软件审查、FindBugs），幻灯片给出它最多抓 5–10% 的质量问题且 false positive 高。选项 B 把 testing 归为 static，但 testing 用真实输入执行程序，属 dynamic analysis。选项 C 由「最多 5–10%」推出「完全放弃」是过度推论，课程只是说它覆盖面有限。选项 D 违背 Dijkstra 的结论：testing 只能显示 bug 的存在，不能显示其不存在。",
  "tags": [
   "static analysis",
   "dynamic analysis"
  ],
  "refs": "notes/01 §2.4"
 },
 {
  "id": "cov-005",
  "topic": "concepts",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 test oracle（测试预言），下列说法哪一个是正确的？",
  "options": [
   "oracle 是判定「本次执行的实际结果是否符合预期」的机制，assertEquals(expected, actual) 就是一种 oracle",
   "oracle 只能由被测程序自身的源代码提供，不能来自规格或契约",
   "只要覆盖率足够高就不需要 oracle，测试仍然能发现结果算错",
   "没有 oracle 的测试不仅会发现 crash，也能发现返回值算错的问题"
  ],
  "answer": [
   0
  ],
  "explain": "正确项：oracle 的作用是把实际结果与预期比较，JUnit 里 compare results 的那一步（assertEquals 等断言）就是 oracle。选项 B 错：oracle 可以来自规格、断言、内建契约（Randoop）、回归对比或变异生成（EvoSuite）。选项 C 错：覆盖率只保证执行到，不能判断结果对不对，没有 oracle 时结果算错不会被发现。选项 D 与事实相反：没有 oracle 时通常只能发现 crash / 抛异常这类明显问题。",
  "tags": [
   "oracle",
   "assertion"
  ],
  "refs": "速查表 §1 + 15-JUnit p10"
 },
 {
  "id": "cov-006",
  "topic": "concepts",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于覆盖准则的形式化定义（TR、test criterion、coverage），下列哪些说法正确？（多选）",
  "options": [
   "coverage(T, C) = 被 T 满足的 TR 个数 / |TR_C|，是一个分数而不是布尔值",
   "若 TR_C 中存在 infeasible TR，则 100% 覆盖率不可达，但计算时这些 TR 仍留在分母里",
   "recognizer（测量已有测试集的覆盖率）比 generator（自动生成满足 TR 的测试）容易实现，所以覆盖率工具多、自动生成器少",
   "TR 就是「生成 TR 集合的规则」，给定 criterion 就得到该规则",
   "满足更强 criterion 的测试集一定能发现更弱 criterion 的测试集所发现的 bug"
  ],
  "answer": [
   0,
   1,
   2
  ],
  "explain": "正确项：覆盖率是 covered TR 占全部 TR 的比例；infeasible TR（dead code、矛盾条件）使 100% 往往不可达，而分母不剔除它们；课程明确说 recognizer 比 generator 容易得多，因此工具多、生成器少。选项 D 把 TR 与 criterion 说反了：criterion 才是描述一组 TR 的规则，TR 是需要被满足的具体元素。选项 E 错：subsumption 只保证覆盖关系，不保证 fault detection，弱 criterion 的测试集可能恰好踩中 bug。",
  "tags": [
   "TR",
   "test criterion",
   "infeasible",
   "recognizer"
  ],
  "refs": "notes/01 §2.6"
 },
 {
  "id": "cov-007",
  "topic": "concepts",
  "type": "numeric",
  "difficulty": 2,
  "stem": "某图的 PPC 共有 |TR_PPC| = 9 条 prime path，其中 1 条因方法契约要求 n ≥ 1 而 semantic 不可达（infeasible），其余 8 条都被测试集 T 覆盖。按定义计算 coverage(T, PPC)，保留 3 位小数。",
  "answer": "0.889",
  "accept": [
   "0.889",
   "0.89",
   "8/9"
  ],
  "explain": "coverage = 被满足的 TR 数 / |TR| = 8/9 ≈ 0.889。infeasible 的那条仍计入分母，所以该 criterion 下覆盖率上限就是 8/9，不可能到 1.000。若把 infeasible 从分母剔除会得到 8/8 = 1.000，这是最常见错法：分母是 TR_C 的定义，不能因为不可行而改写。",
  "tags": [
   "coverage",
   "infeasible"
  ],
  "refs": "notes/01 §2.6、§9.1"
 },
 {
  "id": "cov-008",
  "topic": "concepts",
  "type": "short",
  "difficulty": 3,
  "stem": "以 numZero（循环写成 `for (int i = 1; ...)`，应为 `i = 0`）为例，说明 fault、error、failure 三者的区别；并解释为什么「覆盖率达到 100%」不能证明程序没有 bug。请分点作答（3–5 点）。",
  "answer": [
   "fault 是代码里的静态缺陷：`for (int i = 1; ...)` 应为 `i = 0`，不运行程序也存在于代码中。",
   "error 是运行中某一时刻不正确的内部 state，且必须写完整，含 x、count、i 与 PC，例如 (x=[2,7,0], count=0, i=1, PC=if) 与 golden 的 i=0 不同。",
   "failure 是传播到输出的可见错误行为，只有 R 且 I 且 P 同时成立才发生；numZero([2,7,0]) 有 error 却返回正确的 1，属 error but no failure。",
   "100% 覆盖率只保证 RIP 中的 R（执行到 TR），不保证 I 与 P，因此 coincidental correctness 会让 bug 被覆盖却不被检出（如 square(2)）。",
   "此外 infeasible TR 使 100% 常常不可达，且 Dijkstra 指出 testing 只能显示 bug 的存在、不能显示其不存在。"
  ],
  "explain": "评分点：写出 fault 的静态性（1 分）；error 的完整 state 含 PC 并与 golden 对比（1.5 分）；用 R/I/P 解释 error but no failure 并给出具体返回值 1（1.5 分）；指出覆盖率只对应 R，给出 coincidental correctness 反例（1 分）；提到 infeasible TR 或 Dijkstra（1 分）。",
  "tags": [
   "fault",
   "error",
   "failure",
   "RIP",
   "coverage"
  ],
  "refs": "notes/01 §2.1–2.3、§2.6"
 },
 {
  "id": "cov-009",
  "topic": "graph",
  "type": "single",
  "difficulty": 1,
  "stem": "对下面的图（N0 = {0}，Nf = {3}），下列哪一条是 prime path？",
  "code": "N = {0,1,2,3}, N0 = {0}, Nf = {3}\nE = {(0,1), (1,2), (2,1), (1,3)}",
  "options": [
   "[0,1]",
   "[1,3]",
   "[0,1,2]",
   "[0,1,2,1]"
  ],
  "answer": [
   2
  ],
  "explain": "[0,1,2] 节点不重复、首尾不同；左边 0 没有前驱，右边 2 的唯一后继 1 已在 path 中（且不是首节点），无法扩展成更长的 simple path，所以它是 prime。选项 A 可右扩展成 [0,1,2] 或 [0,1,3]。选项 B 的末节点 3 确实是 final、右端接不上，但可左扩展成 [0,1,3] 或 [2,1,3]，「终止」不等于 prime。选项 D 里节点 1 在中间重复出现，不满足 simple path 的定义。",
  "tags": [
   "prime path",
   "simple path"
  ],
  "refs": "notes/01 §3.3"
 },
 {
  "id": "cov-010",
  "topic": "graph",
  "type": "numeric",
  "difficulty": 2,
  "stem": "对下面的图，EPC（Edge-Pair Coverage）的 TR 条数是多少？（只填数字）",
  "code": "N = {1,2,3,4,5,6}, N0 = {1}, Nf = {6}\nE = {(1,2), (1,3), (2,4), (3,4), (2,5), (4,6), (5,6), (6,5)}",
  "answer": "9",
  "accept": [
   "9"
  ],
  "explain": "规则是对每条边 (u,v) 把 v 的每个后继 w 拼成 [u,v,w]，条数 = Σ|succ(v)|。succ(2) = {4,5} 给出 2 条（[1,2,4]、[1,2,5]）；(1,3)、(2,4)、(3,4)、(2,5)、(4,6)、(5,6)、(6,5) 各给 1 条（[1,3,4]、[2,4,6]、[3,4,6]、[2,5,6]、[4,6,5]、[5,6,5]、[6,5,6]），合计 2 + 7 = 9。常见错法：把 EPC 当成 EC 去数边得 8；漏掉环上的 [5,6,5] 与 [6,5,6]；或把 edge pair 当成两条边来数而导致重复。",
  "tags": [
   "EPC",
   "TR count"
  ],
  "refs": "notes/01 §3.2"
 },
 {
  "id": "cov-011",
  "topic": "graph",
  "type": "single",
  "difficulty": 1,
  "stem": "图如下（N0 = {0}，Nf = {4}）。下列候选 path 中哪一条是合法的 test path？",
  "code": "N = {0,1,2,3,4}, N0 = {0}, Nf = {4}\nE = {(0,1), (0,2), (1,2), (2,3), (3,1), (3,4)}",
  "options": [
   "[2,3,4]",
   "[0,2,3,1]",
   "[0,1,2,3,4]",
   "[0,2,3,1,4]"
  ],
  "answer": [
   2
  ],
  "explain": "test path 要同时满足三点：起点 ∈ N0、终点 ∈ Nf、每对相邻节点都是图中的边，[0,1,2,3,4] 三点都满足。选项 A 起点是 2，不在 N0；选项 B 终点是 1，不在 Nf；选项 D 含边 (1,4)，而 1 的后继只有 2，这条边不存在。",
  "tags": [
   "test path"
  ],
  "refs": "notes/01 §2.7"
 },
 {
  "id": "cov-012",
  "topic": "graph",
  "type": "numeric",
  "difficulty": 3,
  "stem": "对下面的图，prime path 一共有多少条？（只填数字）",
  "code": "N = {0,1,2,3,4}, N0 = {0}, Nf = {4}\nE = {(0,1), (0,2), (1,2), (2,3), (3,1), (3,4)}",
  "answer": "6",
  "accept": [
   "6"
  ],
  "explain": "按长度逐层扩展后保留「!」与「*」，再做 proper subpath 过滤，得 6 条：[0,2,3,1]、[0,2,3,4]、[1,2,3,1]、[2,3,1,2]、[3,1,2,3]、[0,1,2,3,4]。易错点：[2,3,4] 的末节点 4 是 final、右端接不上，但它是 [0,2,3,4] 的 proper subpath，所以不是 prime；[3,1] 是 [0,2,3,1] 的 subpath，也不是；而 [0,2,3,4] 确实是 prime，因为 0 没有前驱、4 没有后继，左右都接不上。",
  "tags": [
   "prime path",
   "enumeration"
  ],
  "refs": "notes/01 §3.4"
 },
 {
  "id": "cov-013",
  "topic": "graph",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于各覆盖准则之间的 subsumption（包含）关系，下列哪些说法正确？（多选）",
  "options": [
   "EC subsumes EPC",
   "PPC subsumes EPC，因此也 subsumes EC 与 NC",
   "ADUP subsumes AUC，AUC subsumes ADC",
   "NC subsumes EC",
   "EC subsumes NC"
  ],
  "answer": [
   1,
   2,
   4
  ],
  "explain": "正确项：PPC tour 每个 prime path 就 tour 了所有长度 0/1/2 的 path，故 subsumes NC、EC、EPC；数据流侧是 ADUP ⊒ AUC ⊒ ADC，因为 ADUP 要每条 du-path、AUC 只要每个 pair 一条、ADC 只要每个 def 一条；EC ⊒ NC 靠「length up to 1」，使单节点无边图的 EC 退化为 {[n]}。选项 A 错：EC 100% 的测试集仍可能漏掉长度 2 的 path（如漏 [5,4,5]）。选项 D 错：方向反了，NC 的测试集可能访问所有 node 却漏掉某条边（if-else 里的 (0,2)）。",
  "tags": [
   "subsumption"
  ],
  "refs": "notes/01 §3.5"
 },
 {
  "id": "cov-014",
  "topic": "graph",
  "type": "single",
  "difficulty": 3,
  "stem": "仍用图 N = {0,1,2,3,4}、N0 = {0}、Nf = {4}、E = {(0,1), (0,2), (1,2), (2,3), (3,1), (3,4)}。下列哪一条是 prime path？",
  "code": "N = {0,1,2,3,4}, N0 = {0}, Nf = {4}\nE = {(0,1), (0,2), (1,2), (2,3), (3,1), (3,4)}",
  "options": [
   "[1,2,3,4]",
   "[2,3,1]",
   "[0,2,3,1]",
   "[3,1]"
  ],
  "answer": [
   2
  ],
  "explain": "[0,2,3,1] 是 simple path，且 0 没有前驱、1 的唯一后继 2 已在 path 中，左右都接不上，所以是 prime。选项 A 是 [0,1,2,3,4] 的 proper subpath（左边可接 0）；选项 B 是 [0,2,3,1] 的 proper subpath（左边可接 0）；选项 D 同时是 [0,2,3,1] 与 [3,1,2,3] 的 subpath，可左可右扩展。这三条都属「自己右端或左端还能接上」的典型误判。",
  "tags": [
   "prime path",
   "left extension"
  ],
  "refs": "notes/01 §3.3"
 },
 {
  "id": "cov-015",
  "topic": "graph",
  "type": "single",
  "difficulty": 2,
  "stem": "图 G 为 N = {1,2,3,4,5,6}、N0 = {1}、Nf = {6}、E = {(1,2), (1,3), (2,4), (3,4), (2,5), (4,6), (5,6), (6,5)}。对测试集 T = { [1,2,4,6], [1,3,4,6], [1,2,5,6] }，NC 与 EC 的覆盖率分别是多少？",
  "code": "N = {1,2,3,4,5,6}, N0 = {1}, Nf = {6}\nE = {(1,2), (1,3), (2,4), (3,4), (2,5), (4,6), (5,6), (6,5)}\nT = { [1,2,4,6], [1,3,4,6], [1,2,5,6] }",
  "options": [
   "NC = 100%，EC = 100%",
   "NC = 100%，EC = 7/8 = 87.5%",
   "NC = 6/8 = 75%，EC = 87.5%",
   "NC = 100%，EC = 6/8 = 75%"
  ],
  "answer": [
   1
  ],
  "explain": "NC 的 6 个 node 全被访问（1、2、3、4、5、6）⇒ 6/6 = 100%。EC 共 8 条边，三条 test path 合起来覆盖 7 条，唯一没走的是环上的 (6,5)：所有 test 都在 6 结束，没有在 6 之后继续走到 5 ⇒ 7/8 = 87.5%。选项 A 漏了 (6,5)；选项 C 把 NC 的分母错用成边数；选项 D 把 7 条算成 6 条，通常漏数 (3,4) 或 (2,5)。",
  "tags": [
   "NC",
   "EC",
   "coverage"
  ],
  "refs": "notes/01 §3.2、§6 例 3"
 },
 {
  "id": "cov-016",
  "topic": "graph",
  "type": "short",
  "difficulty": 3,
  "stem": "课程把 EC 定义成「每条 length up to 1 的 path」、EPC 定义成「length up to 2」，而不是「exactly 1 / exactly 2」。说明为什么要用 up to；并给出一个「EC 100% 却不满足 EPC」的反例，说明它证明了什么。请分点作答（3–5 点）。",
  "answer": [
   "若 EC 写成 exactly length 1，则只有 1 个 node 且没有 edge 的图会得到空 TR 集，任何测试集都「满足」EC，于是 EC 不再 subsumes NC；EPC 同理，只有一条边的图会被漏掉。",
   "subsumption 要求在每一个 test set 上都成立，所以退化图（单节点、单边）必须由 up to k 覆盖，这就是 up to 的由来。",
   "反例一：图 E = {(1,2),(1,3),(2,4),(3,4),(2,5),(4,6),(5,6),(6,5)}，T = { [1,2,4,6], [1,3,4,6], [1,2,5,6] } 使 EC 达 7/8，但漏掉以 6 为中间节点的 [5,6,5] 与 [6,5,6]。",
   "反例二：在 0..6 图上 T = { [0,1,2,3,6], [0,2,4,5,4,6] } 覆盖全部 9 条边（EC 100%），EPC 只有 7/11，缺 [1,2,3]、[1,2,4]、[2,4,5]、[5,4,5]。",
   "结论：EC ⊒ NC 成立，但 EC 不 subsumes EPC，弱 criterion 的测试集无法自动补齐强 criterion 的 TR。"
  ],
  "explain": "评分点：说出单节点/单边退化图会破坏 subsumption（1.5 分）；点明 subsumption 要求对所有测试集成立（1 分）；给出具体反例并列出缺失的 TR（1.5 分）；方向写对（EC ⊒ NC，但 EC 不 ⊒ EPC，1 分）。只写「为了兼容退化图」而不解释为什么会导致不 subsumes，扣一半。",
  "tags": [
   "subsumption",
   "up to",
   "EC",
   "EPC"
  ],
  "refs": "notes/01 §3.5、§6 例 3"
 },
 {
  "id": "cov-017",
  "topic": "graph",
  "type": "single",
  "difficulty": 2,
  "stem": "有同学枚举图 N = {1,2,3,4,5,6}、N0 = {1}、Nf = {6}、E = {(1,2), (1,3), (2,4), (3,4), (2,5), (4,6), (5,6), (6,5)} 的 prime path，写了 5 条，其中混进了一条不是 prime path 的。是哪一条？",
  "code": "N = {1,2,3,4,5,6}, N0 = {1}, Nf = {6}\nE = {(1,2), (1,3), (2,4), (3,4), (2,5), (4,6), (5,6), (6,5)}",
  "options": [
   "[1,2,5,6]",
   "[5,6,5]",
   "[1,2,4,6]",
   "[1,3,4,6,5]"
  ],
  "answer": [
   2
  ],
  "explain": "本图真正的 5 条 prime path 是 [5,6,5]、[6,5,6]、[1,2,5,6]、[1,2,4,6,5]、[1,3,4,6,5]。[1,2,4,6] 的末节点 6 有不在 path 里的后继 5，可右扩展成 [1,2,4,6,5]，所以它是 proper subpath、不是 prime，这正是「末节点不是 final、还能扩展」的典型误判。选项 A、B、D 都接不上：A 的 6 的后继 5 已在 path 中，B 是闭环，D 的 1 无前驱且 6 的后继 5 已在 path 中，因此都是 prime。",
  "tags": [
   "prime path",
   "right extension"
  ],
  "refs": "notes/01 §3.4"
 },
 {
  "id": "cov-018",
  "topic": "dataflow",
  "type": "single",
  "difficulty": 1,
  "stem": "一个 basic block（单个 node）里依次执行 `x = 3;` 与 `y = x;`。关于该 node 上变量 x 的 (node, node) 是否构成 DU pair，下列说法正确的是？",
  "code": "// 同一个 node\nx = 3;\ny = x;",
  "options": [
   "构成 DU pair，同一节点内的 def 与 use 总是构成 DU pair",
   "不构成 DU pair，因为同一节点内 def 出现在 use 之前",
   "不构成 DU pair，因为 x 与 y 的作用域不同",
   "构成 DU pair，只要该 node 出现在循环里"
  ],
  "answer": [
   1
  ],
  "explain": "幻灯片原话是 defs come before uses, do not count as DU pairs：同一节点内 def 在 use 之前时，这条 def 的取值不会流到该 use，因而不构成 DU pair。选项 A 忽略了这条限制。选项 C 与本题无关，x、y 处在同一作用域。选项 D 方向对但场合错：「def 在 use 之后且在循环中」才算（如 sum += numbers[i] 的 (4,4)），本题 def 在 use 之前。",
  "tags": [
   "DU pair",
   "def/use"
  ],
  "refs": "notes/01 §4.1"
 },
 {
  "id": "cov-019",
  "topic": "dataflow",
  "type": "numeric",
  "difficulty": 2,
  "stem": "图如下（N0 = {1}，Nf = {7}），只讨论变量 x：node 1 有 `x = 0`，node 3 有 `x = 100`，node 5 有 `s = s + x`，node 6 有 `t = t + x`。AUC（All-Uses）的 TR 条数是多少？（只填数字）",
  "code": "N = {1,2,3,4,5,6,7}, N0 = {1}, Nf = {7}\nE = {(1,2), (1,3), (2,4), (3,4), (4,5), (4,6), (5,7), (6,7)}\nnode 1: x = 0      node 3: x = 100\nnode 5: s = s + x  node 6: t = t + x",
  "answer": "4",
  "accept": [
   "4"
  ],
  "explain": "AUC 的 TR 数 = DU pair 数 = 4：(1,5)、(1,6)、(3,5)、(3,6)。注意 (1,5) 与 (1,6) 只能走 1→2→4→...，因为 1→3→4→... 上 x 在 node 3 被重新定义、不 def-clear，所以不产生额外 du-path；对应 du-path 为 [1,2,4,5]、[1,2,4,6]、[3,4,5]、[3,4,6]。常见错法：只数 def 得 2（那是 ADC）、只数 use 得 2、或按 def × use 数成 8（其中 4 组不 def-clear）。",
  "tags": [
   "AUC",
   "DU pair"
  ],
  "refs": "notes/01 §4.3"
 },
 {
  "id": "cov-020",
  "topic": "dataflow",
  "type": "numeric",
  "difficulty": 3,
  "stem": "图如下（N0 = {0}，Nf = {6}），只讨论变量 x：node 0 有 `x = 0`，node 4 有 `z = x - 8`，node 5 有 `w = x * 2`。ADUP（All-DU-Paths）的 TR 条数是多少？（只填数字）",
  "code": "N = {0,1,2,3,4,5,6}, N0 = {0}, Nf = {6}\nE = {(0,1), (0,2), (1,3), (2,3), (3,4), (4,5), (3,5), (5,6)}\nnode 0: x = 0    node 4: z = x - 8    node 5: w = x * 2",
  "answer": "6",
  "accept": [
   "6"
  ],
  "explain": "ADUP 的 TR 数 = du-path 总数。du(0,4,x) = { [0,1,3,4], [0,2,3,4] } 两条；du(0,5,x) = { [0,1,3,5], [0,2,3,5], [0,1,3,4,5], [0,2,3,4,5] } 四条（node 4 只 use 不 def x，所以绕经 4 的路径仍 def-clear）⇒ 共 6 条。对照：ADC = 1（只有一个 def 节点）、AUC = 2（两个 DU pair）。只数出 4 条通常是漏掉绕经 node 4 的两条，只数出 2 条是把 ADUP 当成 AUC。",
  "tags": [
   "ADUP",
   "du-path"
  ],
  "refs": "notes/01 §4.2、§4.3"
 },
 {
  "id": "cov-021",
  "topic": "dataflow",
  "type": "single",
  "difficulty": 2,
  "stem": "用图 N = {0,1,2,3,4,5,6}、N0 = {0}、Nf = {6}、E = {(0,1), (0,2), (1,3), (2,3), (3,4), (4,5), (3,5), (5,6)}；node 0 定义 x，node 4、5 使用 x。下列哪一条是 du(0, 5, x) 中的一条 du-path？",
  "code": "N = {0,1,2,3,4,5,6}, N0 = {0}, Nf = {6}\nE = {(0,1), (0,2), (1,3), (2,3), (3,4), (4,5), (3,5), (5,6)}\nnode 0: x = 0    node 4: z = x - 8    node 5: w = x * 2",
  "options": [
   "[0,1,3,4,5]",
   "[0,1,3,4,5,6]",
   "[1,3,5]",
   "[0,1,3,4,5,3,5]"
  ],
  "answer": [
   0
  ],
  "explain": "du-path 三要素：从 def 节点出发、到 use 节点结束、且既 simple 又 def-clear。[0,1,3,4,5] 从 node 0（def x）到 node 5（use x），节点不重复、途中没有重定义 x，合法。选项 B 终点是 6 而不是 use 位置，它只是 test path，不是 du-path。选项 C 起点是 1，不是 def 节点。选项 D 中 3、5 都重复出现，不是 simple path。",
  "tags": [
   "du-path",
   "simple",
   "def-clear"
  ],
  "refs": "notes/01 §4.2"
 },
 {
  "id": "cov-022",
  "topic": "dataflow",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于 ADC / AUC / ADUP 三个数据流准则，下列哪些说法正确？（多选）",
  "options": [
   "ADC 要求每个 (def, use) pair 至少被一条 du-path 覆盖",
   "AUC 的 TR 数等于 DU pair 的个数",
   "ADUP 的 TR 数一定严格大于 AUC 的 TR 数",
   "du-path 必须同时满足 simple 与 def-clear，且从 def 节点出发、到 use 结束",
   "ADC 的 TR 数等于 (def 节点, 变量) 对的个数"
  ],
  "answer": [
   1,
   3,
   4
  ],
  "explain": "正确项：AUC 对每个 du(ni, nj, v) 至少取一条，所以 TR 数 = DU pair 数；du-path 的定义就是 simple + def-clear + 从 def 到 use；ADC 对每个 du(n, v) 取一条，所以 TR 数 = (def 节点, 变量) 对数。选项 A 描述的是 AUC 而不是 ADC，ADC 只要求每个 def 到达某一个 use。选项 C 错：当每个 pair 只有一条 du-path 时 ADUP 与 AUC 的 TR 数相等，正确关系是 ADUP ≥ AUC，不是严格大于。",
  "tags": [
   "ADC",
   "AUC",
   "ADUP"
  ],
  "refs": "notes/01 §4.3"
 },
 {
  "id": "cov-023",
  "topic": "dataflow",
  "type": "single",
  "difficulty": 2,
  "stem": "图 N = {1,2,3,4,5,6,7}、N0 = {1}、Nf = {7}、E = {(1,2), (1,3), (2,4), (3,4), (4,5), (4,6), (5,7), (6,7)}；node 1 与 node 3 都定义 x，node 5、6 使用 x。对测试路径 [1,3,4,5]，它是否 du-tour 了 DU pair (1,5) 的 du-path？",
  "code": "N = {1,2,3,4,5,6,7}, N0 = {1}, Nf = {7}\nE = {(1,2), (1,3), (2,4), (3,4), (4,5), (4,6), (5,7), (6,7)}\nnode 1: x = 0      node 3: x = 100\nnode 5: s = s + x  node 6: t = t + x",
  "options": [
   "du-tour 了，因为路径经过了 def 节点 1 和 use 节点 5",
   "没有 du-tour，因为路径经过 node 3、x 在那里被重新定义，所走的这一段不是 def-clear 的",
   "du-tour 了，因为 node 3 只对 x 做计算而不改变 x",
   "没有 du-tour，因为 [1,3,4,5] 不是 simple path"
  ],
  "answer": [
   1
  ],
  "explain": "du-tour 要求 test path 所走的那一段既包含 du-path 又对该变量 def-clear。这里 node 3 重定义 x，从 1 到 5 的取值不是 node 1 那个 def 传过去的，du(1,5,x) 的真正 du-path 是 [1,2,4,5]。选项 A 只看「经过」不看 def-clear，这正是 tour 与 du-tour 的区别。选项 C 与代码矛盾，node 3 执行 x = 100。选项 D 判错，[1,3,4,5] 节点不重复，本身是 simple path。",
  "tags": [
   "def-clear",
   "du-tour"
  ],
  "refs": "notes/01 §4.2"
 },
 {
  "id": "cov-024",
  "topic": "dataflow",
  "type": "single",
  "difficulty": 3,
  "stem": "图 N = {0,1,2,3,4,5,6}、N0 = {0}、Nf = {6}、E = {(0,1), (0,2), (1,3), (2,3), (3,4), (4,5), (3,5), (5,6)}；node 0 定义 x，node 4、5 使用 x。取 T = { [0,1,3,4,5,6], [0,2,3,4,5,6] }，此时 ADUP 的覆盖率是多少？",
  "code": "N = {0,1,2,3,4,5,6}, N0 = {0}, Nf = {6}\nE = {(0,1), (0,2), (1,3), (2,3), (3,4), (4,5), (3,5), (5,6)}\nnode 0: x = 0    node 4: z = x - 8    node 5: w = x * 2\nT = { [0,1,3,4,5,6], [0,2,3,4,5,6] }",
  "options": [
   "100%（6/6）",
   "4/6 ≈ 66.7%",
   "2/6 ≈ 33.3%",
   "3/4 = 75%"
  ],
  "answer": [
   1
  ],
  "explain": "6 条 du-path 中 T 覆盖了 [0,1,3,4]、[0,2,3,4]、[0,1,3,4,5]、[0,2,3,4,5] 这 4 条，漏掉直接走 (3,5) 的两条 [0,1,3,5] 与 [0,2,3,5] ⇒ 4/6 ≈ 66.7%。选项 A 是把 AUC 当成 ADUP：两个 DU pair (0,4)、(0,5) 都已被覆盖，AUC 才是 2/2 = 100%。选项 C 只数了到 use 4 的两条。选项 D 把分母错用成 DU pair 数。",
  "tags": [
   "ADUP",
   "AUC",
   "coverage"
  ],
  "refs": "notes/01 §4.3"
 },
 {
  "id": "cov-025",
  "topic": "instrumentation",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 statement（node）coverage 的插桩，下列哪一句是正确的？",
  "options": [
   "给每个 node 一个唯一 id，在每个 node 的入口插入 nodeCover[i]++；跑完测试后 nodeCover[i] == 0 的 i 就是未被覆盖的 node",
   "只需在方法入口插入一条 nodeCover[0]++，即可判断所有 node 是否被覆盖",
   "插桩语句应当放在每条边上，而不是放在 node 入口",
   "nodeCover 必须是 int 数组，不能用 boolean 数组"
  ],
  "answer": [
   0
  ],
  "explain": "正确项就是幻灯片给出的四步：每个 node 给唯一 id、建以 id 为下标的数组、每个 node 插一条计数语句、每次执行后保存数组，最后 nodeCover[i] == 0 即未覆盖。选项 B 只能知道方法被调用过，无法区分各 node。选项 C 描述的是 edge coverage 的插桩（把 ec[e]++ 放在边上）。选项 D 错：我们只关心「是否 ≥ 1」，所以数组可以退化成 boolean（幻灯片原话 the arrays could be boolean）。",
  "tags": [
   "instrumentation",
   "NC"
  ],
  "refs": "notes/01 §5.2"
 },
 {
  "id": "cov-026",
  "topic": "instrumentation",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于三种覆盖率插桩（statement/node、edge、all-uses），下列哪些说法正确？（多选）",
  "options": [
   "计数数组可以退化为 boolean 数组，因为我们只关心某元素是否被覆盖过（≥ 1 次）",
   "all-uses 的插桩可以直接判定 ADUP 是否满足",
   "插桩结果必须在多个 test case 之间累积（每次执行后保存数组）",
   "只要最终覆盖率数值准确，插桩可以删除或改变程序原有的功能",
   "edge 插桩把 edgeCover[e]++ 放在边 (u, v) 上"
  ],
  "answer": [
   0,
   2,
   4
  ],
  "explain": "正确项：覆盖率只记录「覆盖过没有」，数组可用 boolean；幻灯片强调 Save nodeCover[] after each execution，必须跨测试累积；edge 插桩就是每条边插 ec[e]++，判定 edgeCover[e] == 0 即该边未覆盖。选项 B 错：all-uses 只记录 (use 位置, 变量, 当前 def 位置)，得到的是 AUC，拿不到「走的是哪条 du-path」，所以测不出 ADUP。选项 D 错：插桩 must not affect the behavior，只能增加功能，不能改变或删除功能（可以影响 timing）。",
  "tags": [
   "instrumentation",
   "AUC",
   "boolean"
  ],
  "refs": "notes/01 §5.5"
 },
 {
  "id": "cov-027",
  "topic": "instrumentation",
  "type": "single",
  "difficulty": 3,
  "stem": "下面是为 all-uses coverage 设计的插桩框架（def(1) = {x, y}、def(2) = {y}、use(4) = {x}、use(5) = {x}、use(6) = {y}）。为了正确记录「哪个 def 到达了哪个 use」，应当选哪一种写法？",
  "code": "int[] defCover = new int[NUM_VARS];                 // 每个变量当前 def 的 location id\nint[][][] useCover = new int[N+1][NUM_VARS][N+1];   // [use 位置][变量][def 位置]\n\n// node 1:  def(1) = {x, y}\n// node 2:  def(2) = {y}\n// node 4:  use(4) = {x}\n// node 5:  use(5) = {x}\n// node 6:  use(6) = {y}",
  "options": [
   "在 node 4、5、6 处分别写 useCover[4][x][4]++、useCover[5][x][5]++、useCover[6][y][6]++（用 use 位置冒充 def 位置）",
   "在 def 处写 defCover[id(x)] = 1、defCover[id(y)] = 2，在 use 处写 useCover[4][id(x)][defCover[id(x)]]++ 等",
   "只在每个 use 处写 useCount[4]++、useCount[5]++、useCount[6]++",
   "在 use 处写 defCover[id(x)] = 4，把当前 use 位置记成新的 def 位置"
  ],
  "answer": [
   1
  ],
  "explain": "幻灯片的核心思想是：为每个变量维护「当前 def 是哪个 location」，在每个 use 处按 (use 位置, 变量, 那个 def 位置) 三元组计数。选项 A 用 use 位置冒充 def 位置，永远只得到对角线上的计数，无法区分 def 1 与 def 2 到达同一个 use。选项 C 只记 use 被执行的次数，丢掉 def 信息，连 AUC 都测不了。选项 D 把 use 当成 def 写回，会污染后续所有计数。",
  "tags": [
   "instrumentation",
   "all-uses",
   "defCover"
  ],
  "refs": "notes/01 §5.4"
 },
 {
  "id": "cov-028",
  "topic": "junit",
  "type": "single",
  "difficulty": 1,
  "stem": "下面测试类中 setUp()、beforeAll() 与 tearDown() 各被执行多少次？",
  "code": "public class StackTest {\n  @BeforeAll\n  static void beforeAll() { /* ... */ }\n\n  @BeforeEach\n  void setUp() { /* ... */ }\n\n  @AfterEach\n  void tearDown() { /* ... */ }\n\n  @Test void testPush() { /* ... */ }\n  @Test void testPop()  { /* ... */ }\n  @Test void testPeek() { /* ... */ }\n}",
  "options": [
   "setUp() 3 次，beforeAll() 1 次，tearDown() 3 次",
   "setUp() 1 次，beforeAll() 1 次，tearDown() 1 次",
   "setUp() 3 次，beforeAll() 3 次，tearDown() 3 次",
   "setUp() 0 次，beforeAll() 3 次，tearDown() 0 次"
  ],
  "answer": [
   0
  ],
  "explain": "@BeforeEach / @AfterEach 在每个 test case 前后各执行一次，3 个测试 ⇒ setUp 与 tearDown 各 3 次；@BeforeAll / @AfterAll 必须声明为 static，整个类只执行一次。执行顺序是 setUp → test1 → tearDown → setUp → test2 → tearDown …，这也是「测试之间必须独立」的原因。选项 B 把 @BeforeEach 当成只跑一次，选项 C 把 @BeforeAll 当成每个测试跑一次，选项 D 完全错位。",
  "tags": [
   "@BeforeEach",
   "@BeforeAll",
   "fixture"
  ],
  "refs": "15-JUnit p13–p14 + 速查表 §5"
 },
 {
  "id": "cov-029",
  "topic": "junit",
  "type": "single",
  "difficulty": 2,
  "stem": "被测方法 `maxSublistSum(int[] a)` 返回数组 a 中最大连续子数组之和。下列关于四个断言强弱判断，哪一条正确？",
  "code": "@Test void t1() { assertNotNull(maxSublistSum(new int[]{4,-5,2,1,-1,3})); }\n@Test void t2() { assertTrue(maxSublistSum(new int[]{4,-5,2,1,-1,3}) > 0); }\n@Test void t3() { assertEquals(5, maxSublistSum(new int[]{4,-5,2,1,-1,3})); }\n@Test void t4() { assertTrue(maxSublistSum(new int[]{1,2,3}) >= 0); }",
  "options": [
   "t1 最强，因为非空结果是硬性要求",
   "t2 最强，因为它检查了结果的符号",
   "t3 最强，因为它给出了具体期望值 5，能杀死返回 2 这类错误实现",
   "t4 最强，因为输入的答案显而易见"
  ],
  "answer": [
   2
  ],
  "explain": "判断标准是「是否存在一个合理但错误的实现会通过这个断言」。t3 给出精确期望值 5（由 [2,1,-1,3] 这一段得到），而只维护 max_sum、缺少 cur_max 的错误实现会返回 2，在 t3 下失败 ⇒ 最强。t1 只查非 null、t2 只查符号、t4 的 >= 0 对任何非负结果恒真，这三者对返回 2 的错误实现都通过，属弱断言，没有检错力。",
  "tags": [
   "assertion",
   "weak assertion"
  ],
  "refs": "速查表 §5 + 15-JUnit p9"
 },
 {
  "id": "cov-030",
  "topic": "junit",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 JUnit 的异常测试（assertThrows），下列说法哪一个是正确的？",
  "options": [
   "JUnit 5 的 assertThrows 可以在语句级别断言某段代码抛出指定异常，并返回该异常对象以便进一步检查消息",
   "assertThrows 用来断言某段代码不抛异常",
   "JUnit 4 只能用 assertThrows，不能用 @Test(expected = SomeException.class)",
   "assertThrows 一旦失败，说明被测代码没有执行"
  ],
  "answer": [
   0
  ],
  "explain": "幻灯片 p31：JUnit 4 支持方法级的 exception testing（@Test(expected = SomeException.class)），JUnit 5 引入 assertThrows 支持语句级的异常测试，并能检查异常类型/消息。选项 B 把「断言抛出异常」说成「断言不抛」，语义相反。选项 C 把两个版本的能力对调了。选项 D 错：断言失败只说明没有抛出期望的异常（或抛了别的类型），被测代码通常已经执行。",
  "tags": [
   "assertThrows",
   "exception testing"
  ],
  "refs": "15-JUnit p31 + 速查表 §5"
 },
 {
  "id": "tg-025",
  "topic": "junit",
  "type": "single",
  "difficulty": 1,
  "stem": "下面 t7 中的断言属于强断言还是弱断言？为什么？",
  "code": "class C {\n  static int sq(int x) { return x * x; }\n  static int foo(int x, int y) { int z = sq(x); return y * z; }\n}\n\n@Test void t7() { int r = C.foo(-37, 0); assertEquals(0, r); }",
  "options": [
   "强断言：它把期望值精确锁定为 0",
   "弱断言：y=0 使返回值 y*z 恒等于 0，与 sq(x) 是否正确无关；把 sq 改成 return x+x 甚至 return 0，它都通过",
   "弱断言：因为 assertEquals 的两个参数顺序写反了",
   "强断言：只要覆盖到 sq 与 foo，就能发现 sq 中的错误"
  ],
  "answer": [
   1
  ],
  "explain": "sq(-37)=1369，但 0*1369=0，返回值与 z 无关 ⇒ 断言没有把被测计算的正确性暴露到可观测输出上（reachability 不等于 observability）。判据是“存在合理但错误的实现也能通过它吗”：mutant sq→x+x 下 foo(-37,1) 得 -74，原程序得 1369，所以强断言要用 y≠0 的输入，如 assertEquals(1369, C.foo(-37,1))。",
  "tags": [
   "weak assertion",
   "observability"
  ],
  "refs": "notes/02 §2.4, §3.3"
 },
 {
  "id": "tg-026",
  "topic": "junit",
  "type": "single",
  "difficulty": 2,
  "stem": "关于 test oracle 的来源与强度，下列哪项正确？",
  "options": [
   "只要 CUT 无异常地返回，就说明输出正确",
   "回归 oracle 把当前输出固化成期望值，能捕捉版本回归，但不能判断现状本身是否正确",
   "Randoop 的 5 条内建契约是功能规格，任何错误的返回值都会被它检出",
   "分支覆盖率达到 100% 就说明 oracle 已经足够强"
  ],
  "answer": [
   1
  ],
  "explain": "oracle 是判定“这次执行结果对不对”的机制：隐式（crash/exception）、显式（generic 契约、regression、functional/non-functional）。回归断言只固化行为，P 本身有 bug 时会把 bug 一起固化成“规格”，因此必须人工判读。0 混淆了“能跑”与“正确”，2 夸大了 5 条通用契约（抓不到“结果错但不违约”的 bug），3 混淆了 reachability 与 observability（buggy 代码被覆盖时也只有约 40% 被检出）。",
  "tags": [
   "oracle",
   "regression"
  ],
  "refs": "notes/02 §3.1, §3.3"
 },
 {
  "id": "tg-001",
  "topic": "randoop",
  "type": "single",
  "difficulty": 1,
  "stem": "与纯随机测试相比，Randoop 被称为反馈导向（feedback-directed）的。下列哪项最准确地说明它的“反馈”来自哪里、以及为什么能生成更长的调用序列？",
  "options": [
   "它用遗传算法对 test suite 做 crossover 与 mutation，按 fitness 选择更优个体",
   "它维护对象仓库 C，每步从 C 中随机取已执行成功的 term 拼接方法调用，并把违反前置条件或与已有对象 equals 的候选丢弃，因此合法序列能持续接长",
   "它用约束求解器对路径条件求解，把模型当作新的具体输入",
   "它从输入池里完全随机地取参数与调用顺序，不丢弃任何候选，只靠堆执行次数取胜"
  ],
  "answer": [
   1
  ],
  "explain": "“反馈”指的是执行结果（是否抛异常、是否与库中对象等价）决定候选 term 能否进入仓库；违规与等价输入被剪枝，于是后续生成偏向可执行、可组合的输入，链可以越接越长。选项 0 是 EvoSuite 的搜索式机制，2 是符号执行/concolic，3 恰好是纯随机的做法（16-p51/52 的结论：链短、把预算花在失败率最低的浅层操作上）。",
  "tags": [
   "feedback-directed",
   "repository",
   "pruning"
  ],
  "refs": "notes/02 §4.2"
 },
 {
  "id": "tg-002",
  "topic": "randoop",
  "type": "multi",
  "difficulty": 2,
  "stem": "Randoop 的 5 条内建契约（generic oracle）中，下列哪些是它实际检查的契约？多选。",
  "options": [
   "o.equals(o) 为 true，o.equals(null) 为 false，且不抛异常",
   "o1.equals(o2) 为 true 时，o1.hashCode() 必须等于 o2.hashCode()",
   "toString() 不返回 null，且不抛异常",
   "x.compareTo(y) == 0 时必须有 x.equals(y)，且符号反对称：sgn(x→y) = -sgn(y→x)",
   "被测方法的返回值不得为负数，出现负值即视为 bug",
   "clone() 必须返回深拷贝，返回浅拷贝即视为违约"
  ],
  "answer": [
   0,
   1,
   2,
   3
  ],
  "explain": "口诀“等、哈、串、克、比”：equals / hashCode / toString / clone / compareTo。clone 的契约只是“不抛异常（含 CloneNotSupportedException）”，并不检查深浅拷贝；返回值范围属于 functional oracle，需要规格，而 Randoop 没有规格可依，所以 4、5 都是编造的，这正是它“只有弱 oracle”的根源。",
  "tags": [
   "contract",
   "oracle"
  ],
  "refs": "notes/02 §4.3"
 },
 {
  "id": "tg-003",
  "topic": "randoop",
  "type": "single",
  "difficulty": 1,
  "stem": "某类 Mono 的构造器要求 den != 0 且 exp >= 0。Randoop 的对象仓库里已有 Mono(1,2,1)，而按 equals 它等价于 Mono(2,4,1)。现有两个候选 term：① Mono(1,0,1)；② Mono(2,4,1)。Randoop 会怎么处理？",
  "options": [
   "两者都保留并回填仓库，因为 Randoop 不做任何输入剪枝",
   "① 因违反前置条件被丢弃（illegal），② 因与仓库已有对象 equals 而被丢弃（redundant）",
   "① 因与已有对象 equals 被丢弃，② 因违反前置条件被丢弃",
   "两者都保留，只把它们拿去生成回归断言"
  ],
  "answer": [
   1
  ],
  "explain": "Randoop 靠“前置条件 + equals 等价性”剪枝输入空间：den=0 违反文档中的前置条件 ⇒ illegal；Mono(2,4,1) 与 Mono(1,2,1) 表示同一个数 ⇒ redundant。剪枝让预算花在“新”输入上，也是它比纯随机更容易接长序列的原因。选项 0 否认了剪枝机制，2 把两类理由对调，3 混淆了剪枝与回归断言。",
  "tags": [
   "pruning",
   "redundant",
   "illegal input"
  ],
  "refs": "notes/02 §4.2"
 },
 {
  "id": "tg-004",
  "topic": "randoop",
  "type": "single",
  "difficulty": 2,
  "stem": "Randoop 生成的失败里有一部分是 spurious failure（假阳性）。其根本原因是什么？",
  "options": [
   "生成的测试本身 flaky：同一程序与配置下有时通过、有时失败",
   "它不了解代码中未文档化的隐式前置条件（implicit precondition），把“合法但没写进文档”的调用判成违约，报成 bug",
   "它用了过强的断言（例如断言具体返回值），导致正确实现也失败",
   "它生成的序列太短，覆盖不到 bug 所在的代码"
  ],
  "answer": [
   1
  ],
  "explain": "spurious failure 源于隐式前置条件的缺失：契约检查只能看到 equals/hashCode 这类通用性质，不知道“这组参数本来就不该这样调用”，于是把合法调用报成 bug（后续工作 PAF 用推断出的前置条件给失败排序）。选项 0 描述的是 flaky（环境导致，EvoSuite 用 mock 缓解），2 说反了（Randoop 的断言恰恰很弱），3 是纯随机的毛病。",
  "tags": [
   "spurious failure",
   "implicit precondition"
  ],
  "refs": "notes/02 §4.4"
 },
 {
  "id": "tg-005",
  "topic": "randoop",
  "type": "short",
  "difficulty": 2,
  "stem": "列出 Randoop 的四条主要局限，并解释为什么它在 Android app / GUI 这类 reactive 程序上的覆盖率常常低于 50%。",
  "answer": [
   "① 会产生 spurious failure（不懂隐式前置条件 ⇒ 假阳性）；② 内建断言弱，只有 5 条通用契约；③ 对 reactive 程序（Android/GUI）覆盖率低；④ 生成的测试与重复失败需要人工判读、筛选",
   "覆盖率低的原因：它不是 coverage-driven，不用覆盖率或分支距离做引导，也不建模 GUI 的事件序列与界面状态；它只能在“可执行的成功短链”上随机增量拼接，长交互序列与深层状态很难到达",
   "所以它的定位是便宜地产出大量合法序列、抓契约违约与 crash，既不能证明无 bug，也不能替代手写测试"
  ],
  "explain": "评分点：4 条局限各 1 分，必须点到 spurious failure 与“只有 5 条契约”两个关键词；覆盖率原因必须写出“非 coverage-driven / 无覆盖引导”，只答“跑得不够久 / 用例不够多”不给分。",
  "tags": [
   "limitation",
   "reactive",
   "coverage"
  ],
  "refs": "notes/02 §4.4"
 },
 {
  "id": "tg-006",
  "topic": "randoop",
  "type": "numeric",
  "difficulty": 1,
  "stem": "在 Microsoft .NET 版的 Randoop 案例中，人工投入 15 小时、CPU 150 小时，生成约 400 万条不同方法序列，发现 30 个新错误。按“平均每发现 1 个新错误所需的人工小时”计算（保留 2 位小数），结果是多少？",
  "answer": "0.50",
  "accept": [
   "0.50",
   "0.5",
   ".5",
   "0.500"
  ],
  "explain": "15 / 30 = 0.5 人工小时/错误，即每 0.5 个人工小时一个新错误；而原开发团队约为每 100 人工小时 1 个，所以才有“15 小时发现的错误多于团队 1 人年”的说法。注意分母是 30 个新错误，别把 150 CPU 小时或 400 万条序列当分母。",
  "tags": [
   "industrial data"
  ],
  "refs": "notes/02 §4.5"
 },
 {
  "id": "tg-007",
  "topic": "symbolic",
  "type": "single",
  "difficulty": 1,
  "stem": "关于符号执行中的符号状态（symbolic state），下列哪项描述正确？",
  "options": [
   "σ 把每个变量映射到一个具体值，PC 记录已经执行过的语句编号",
   "状态写成 ⟨σ, PC⟩：σ 把变量映射到符号表达式，PC 是到达该点所经过的所有分支判定的合取，是一个一阶无量词公式",
   "PC 是一阶谓词，可以含量词与二阶变量，因此不需要约束求解器",
   "符号执行必须先给定一个具体输入才能初始化 σ"
  ],
  "answer": [
   1
  ],
  "explain": "幻灯片把状态写成 ⟨σ, PC⟩：σ 是 Var 到 SymbolicExpr 的映射，PC 是路径条件的合取，属一阶无量词公式，可交给（线性）约束求解器判可满足性。选项 0 把符号值与具体值混淆（具体值是 concolic 的起点），2 加了量词，3 描述的“需要种子”是 concolic 而非符号执行。",
  "tags": [
   "symbolic state",
   "path condition"
  ],
  "refs": "notes/02 §5.1"
 },
 {
  "id": "tg-008",
  "topic": "symbolic",
  "type": "single",
  "difficulty": 3,
  "stem": "取符号值 x=a、y=b，对下面的 foo 做符号执行（L2–L4 三条语句交换 x 与 y）。L6 所在路径的路径条件是 PC = ⟨a>b, b-a>0⟩。关于这条路径，下列哪项正确？",
  "code": "void foo(int x, int y) {\n  if (x > y) {          // L1\n    x = x + y;          // L2\n    y = x - y;          // L3\n    x = x - y;          // L4\n    if (x - y > 0)      // L5\n      assert(false);    // L6\n  }\n}",
  "options": [
   "SAT：取 a=5、b=3 即可触发 L6",
   "UNSAT：b-a>0 等价于 a<b，与 a>b 矛盾，所以该 assert 是不可达的 dead code；a=0、b=1 只满足 b-a>0 却违反 a>b",
   "SAT：取 a=0、b=1 即可触发 L6",
   "UNSAT，因为交换后 x-y 恒等于 0"
  ],
  "answer": [
   1
  ],
  "explain": "L2–L4 把 x、y 交换：x←a+b，y←(a+b)-b=a，x←(a+b)-a=b，所以 L5 的谓词是 x-y=b-a，不是 a-b。a>b 与 b-a>0（即 a<b）互为否定，合取 UNSAT ⇒ 断言不可达。选项 0 把 x-y 误算成 a-b 才会得到 >0（实际 (5,3) 交换后 x-y=3-5=-2），2 是只解最后一条子约束的 what-if 陷阱，3 结论对但理由错。",
  "tags": [
   "swap",
   "unsat",
   "dead code"
  ],
  "refs": "notes/02 §5.3"
 },
 {
  "id": "tg-009",
  "topic": "symbolic",
  "type": "single",
  "difficulty": 3,
  "stem": "把上一题 foo 的 L5 改成 if (y - x > 0)，其余不变。此时 L6 所在路径的完整路径条件是什么？结论如何？",
  "code": "void foo(int x, int y) {\n  if (x > y) {          // L1\n    x = x + y;          // L2\n    y = x - y;          // L3\n    x = x - y;          // L4\n    if (y - x > 0)      // L5 改为 y-x\n      assert(false);    // L6\n  }\n}",
  "options": [
   "PC = ⟨a>b, b-a>0⟩，仍然 UNSAT，改动不影响结论",
   "PC = ⟨a>b, a-b>0⟩，化简后就是 a>b，SAT；例如 (a,b)=(5,3)：交换后 x=3、y=5，y-x=2>0，L6 触发",
   "PC = ⟨a>b, a-b>0⟩，UNSAT，因为 a>b 与 a-b>0 互相矛盾",
   "无法判断，必须给定一个具体输入再执行一次才知道"
  ],
  "answer": [
   1
  ],
  "explain": "交换后 x=b、y=a，所以 y-x=a-b；新条件 a-b>0 与 a>b 是同一个不等式，PC 化简为 a>b，处处可满足。验证 (5,3)：x←8，y←8-3=5，x←8-5=3 ⇒ y-x=5-3=2>0 ⇒ assert 触发。选项 0 是“条件改成了 y-x 但符号表达式没跟着换”的典型错，2 误以为两个不等式矛盾（其实等价），3 忽略了符号执行本来就能判定可行性。",
  "tags": [
   "swap",
   "path condition",
   "sat"
  ],
  "refs": "notes/02 §5.3"
 },
 {
  "id": "tg-010",
  "topic": "symbolic",
  "type": "multi",
  "difficulty": 2,
  "stem": "下列哪些是符号执行在实践中面临的固有困难？多选。",
  "options": [
   "路径爆炸：每个分支都分叉，循环与递归使路径数指数增长甚至无穷",
   "非线性约束（乘法、平方、浮点）使线性求解器失效，SMT 求解也可能不终止",
   "外部调用与库函数（native、I/O、Date、第三方 jar）无法符号化，约束里出现黑盒函数",
   "别名与指针：两个符号变量可能指向同一内存位置，赋值会同时改变两者，需要内存模型",
   "缺少多样化的具体种子",
   "生成的断言太弱，无法判定输出对错"
  ],
  "answer": [
   0,
   1,
   2,
   3
  ],
  "explain": "四条经典困难即 0–3：路径爆炸、约束不可解（非线性/浮点）、外部或库调用、别名指针。4 是 concolic 需要好 seed 的问题，纯符号执行不依赖种子；5 是 Randoop / EvoSuite 的 oracle 弱点，而符号执行的机制只负责“造输入”，属另一维度。",
  "tags": [
   "path explosion",
   "non-linear",
   "aliasing"
  ],
  "refs": "notes/02 §5.4"
 },
 {
  "id": "tg-011",
  "topic": "symbolic",
  "type": "single",
  "difficulty": 2,
  "stem": "关于符号执行中的别名（aliasing）问题，下列哪项正确？",
  "options": [
   "只要参数类型是基本类型 int，别名问题就不存在，无需特别处理",
   "若两个符号变量可能指向同一内存位置，对其中一个赋值会同时改变两者的值，符号状态需借助内存模型（如 select/store）来表达",
   "别名只会影响执行性能，不影响路径条件与结论的正确性",
   "别名问题可以用“把输入具体化”彻底解决，所以符号执行不必建模内存"
  ],
  "answer": [
   1
  ],
  "explain": "符号执行把变量绑定到符号表达式，但别名让“名字”不再一一对应内存位置：*p 与 x 指向同一处时，写一个就等于改两个，必须用带 select/store 的内存模型（或靠别名分析限制指向）。选项 0 只看类型不看引用/指针（17 的 int& 场景就是引用别名），2 低估了它对 PC 正确性的破坏，3 是 concolic 的具体化缓解手段，会牺牲完备性，并不能“彻底解决”。",
  "tags": [
   "aliasing",
   "memory model"
  ],
  "refs": "notes/02 §5.4"
 },
 {
  "id": "tg-012",
  "topic": "symbolic",
  "type": "short",
  "difficulty": 3,
  "stem": "对“x、y 交换三语句后再判断 x-y>0 就 assert(false)”的 foo：说明为什么符号执行能给出“这个 assert 永远不可达”的结论，而随机测试做不到；并说明幻灯片 17-p26 里由 b-a>0 解出的 a=0、b=1 是什么、能否当作触发输入。",
  "answer": [
   "符号执行一次沿所有分支展开，得到每条叶子的完整 PC（FAIL 叶子为 ⟨a>b, b-a>0⟩），再用求解器判可满足性：该 PC 化简为 a<b ∧ a>b，UNSAT ⇒ 该路径不可行，assert 是死代码——这是对“不存在”的证明",
   "随机测试只能采样具体输入，失败只说明“这一次没触发”，无法排除任何一条窄路径；而 a>b 这类结构性约束下，采样再多也进不了 assert 所在路径，因此得不出结论（只能试，不能证）",
   "a=0、b=1 只是对最后一个子约束 b-a>0 做局部 what-if 求解得到的模型，它违反了前缀 a>b（0>1 为假）；符号执行/concolic 必须把整条 PC 一起求解，所以它不是可触发 bug 的输入，答案仍是不可达"
  ],
  "explain": "评分点：① 完整 PC + 求解结论 UNSAT、判为死代码（3 分）；② 说明随机测试只能证“存在”、不能证“不存在”（2 分）；③ 指出 a=0,b=1 违反前缀 a>b、是局部求解（2 分）。只写“跑了很多次都没崩，所以没有 bug”不给分。",
  "tags": [
   "unsat",
   "what-if",
   "random vs symbolic"
  ],
  "refs": "notes/02 §5.3"
 },
 {
  "id": "tg-013",
  "topic": "concolic",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 concolic（动态符号执行）的基本做法，下列哪项正确？",
  "options": [
   "用具体输入真实执行程序，同时收集符号路径条件 PC，然后取反 PC 中的某一个分支条件、保留其前缀，求解得到新输入后再执行",
   "必须把整条 PC 的每个条件同时取反，才能保证新路径可达",
   "全程只用符号值、不需要真实执行，因此也不需要具体种子",
   "它的作用是替代 oracle：只要执行走到 assert 所在语句就能判定程序有 bug"
  ],
  "answer": [
   0
  ],
  "explain": "concolic = concrete + symbolic：真实执行拿到具体值（顺带能发现 crash），同步收集 PC，每轮只取反一个分支判定并保留前缀，于是新路径与当前执行共享很长的前缀，剩余约束通常线性可解。选项 1 同时取反会让新约束与前缀几乎必然矛盾（不可达），2 是纯符号执行，3 混淆了 reachability 与 observability——走到 buggy 行不等于能判定输出错。",
  "tags": [
   "negate",
   "prefix",
   "seed"
  ],
  "refs": "notes/02 §6.1"
 },
 {
  "id": "tg-014",
  "topic": "concolic",
  "type": "single",
  "difficulty": 2,
  "stem": "初始种子取 h(4, 7)。对下面的 h 做一次具体执行并同步收集符号路径条件，得到的 PC 是下列哪一个？",
  "code": "int h(int x, int y) {\n  int z = sq(x);              // z = x * x\n  if (z > 120 && y % 3 == 0)  // && 为短路求值\n    assert(false);\n  return z + y;\n}",
  "options": [
   "PC = ⟨¬(sq(X)>120), ¬(Y%3==0)⟩",
   "PC = ⟨¬(sq(X)>120)⟩",
   "PC = ⟨sq(X)>120⟩",
   "PC = ⟨¬(sq(X)>120 ∧ Y%3==0)⟩ 且还要把 Y 的具体值 7 写进 PC"
  ],
  "answer": [
   1
  ],
  "explain": "sq(4)=16，16>120 为假 ⇒ && 短路，第二个合取项根本没被求值，所以 PC 里只有 ⟨¬(sq(X)>120)⟩，Y 完全没进入约束（这也解释了下一轮取反后 Y 只能靠具体值保留）。选项 0 假设两个条件都被求值，2 把实际走的假分支符号化成真，3 把整体取反与原子约束、具体值混在一起。",
  "tags": [
   "short circuit",
   "path condition"
  ],
  "refs": "notes/02 §6.3"
 },
 {
  "id": "tg-015",
  "topic": "concolic",
  "type": "numeric",
  "difficulty": 3,
  "stem": "初始种子 foo(17, 80)，实际执行跳过 assert。按标准 concolic 只取反一个分支判定：非线性部分 sq(X)>200 用本次执行的具体值代入、保留不动，只解剩下的线性约束。若要求新输入里 Y 取满足约束的最大整数，Y 是多少？",
  "code": "int foo(int x, int y) {\n  int z = sq(x);            // z = x * x，非线性/函数调用\n  if (z > 200 && y < 60)    // C1 && C2\n    assert(false);\n  return y * z;\n}",
  "answer": "59",
  "accept": [
   "59",
   "y=59",
   "+59"
  ],
  "explain": "sq(17)=289>200 为真、80<60 为假，故 PC=⟨sq(X)>200, ¬(Y<60)⟩；取反最后一个判定得目标 ⟨sq(X)>200, Y<60⟩，X 保留 17（前缀已满足，不必碰非线性），解线性约束 Y<60 得最大整数 59 ⇒ 新输入 foo(17,59)。代回验证：289>200 且 59<60 ⇒ 进入 assert(false)，两个测试就抓到了 bug。注意取反的是 Y<60，不是 z>200，也不能顺手把 X 改成别的值。",
  "tags": [
   "negate",
   "concretization",
   "hand calc"
  ],
  "refs": "notes/02 §6.3"
 },
 {
  "id": "tg-016",
  "topic": "concolic",
  "type": "single",
  "difficulty": 2,
  "stem": "在上面 foo(17, 80) 的例子里，取反 Y<60 之后为什么可以保留 X=17 不动，而不是把 X 也一起改掉？",
  "code": "int foo(int x, int y) {\n  int z = sq(x);            // z = x * x，非线性/函数调用\n  if (z > 200 && y < 60)\n    assert(false);\n  return y * z;\n}",
  "options": [
   "因为 X 在程序里是常量，本来就不能改",
   "因为 sq(X)>200 是非线性/函数调用，线性求解器解不了；而本次具体执行已经证明 sq(17)=289>200 成立，于是把这个子表达式 concretize 成常量，只解剩余的线性约束 Y<60——这正是 concolic 用完备性换可解性的地方",
   "因为求解器随机决定不动 X，与约束形式无关",
   "因为只要取反的是最后一个条件，前面出现的所有变量都必须保持具体值，这是算法硬性规定"
  ],
  "answer": [
   1
  ],
  "explain": "关键机制是 concretization：把 sq(X) 的实际返回值当常量写进约束，非线性部分就降级成常量，剩下线性约束可解（17-p33 的洞察：具体执行与目标路径共享长前缀，所以只需解剩余部分）。选项 0 与事实不符，2 编造了随机性，3 看似是规则但机制错了——若前缀里是可解的线性约束，求解器会改那些变量；保留 X 是因为它不可解且已满足。",
  "tags": [
   "concretization",
   "non-linear"
  ],
  "refs": "notes/02 §6.3, §6.4"
 },
 {
  "id": "tg-017",
  "topic": "concolic",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于 concolic 的局限，下列哪些正确？多选。",
  "options": [
   "不能证明“不存在 bug”：它只覆盖实际走到及其邻近取反的路径",
   "强烈依赖初始 seed 的质量，坏的 seed 会让搜索效率极低",
   "循环与深分支仍会路径爆炸；concretization 还会让部分约束失真、牺牲完备性",
   "仍强依赖可求解性：非线性、浮点、字符串等约束求解代价高甚至超时",
   "它能自动生成强断言，因此不再有 oracle 问题",
   "它必须一次解完整条 PC 的所有非线性约束，否则产生不了新输入"
  ],
  "answer": [
   0,
   1,
   2,
   3
  ],
  "explain": "0–3 就是四条局限：只证存在、依赖种子、路径爆炸且具体化失真、求解能力上限。4 把 oracle 问题当成已解决（concolic 只负责造输入，断言仍要另想办法）；5 恰好说反——concolic 的整个卖点就是用具体值把非线性部分 concretize，只解剩余的（通常线性的）约束。",
  "tags": [
   "limitation",
   "seed",
   "solver"
  ],
  "refs": "notes/02 §6.5"
 },
 {
  "id": "tg-018",
  "topic": "concolic",
  "type": "single",
  "difficulty": 1,
  "stem": "符号执行与 concolic 的关键区别，下列哪项最准确？",
  "options": [
   "concolic 也从符号状态出发，只是把约束求解器换成了遗传算法",
   "concolic 必须从一个具体输入真实执行，用执行中的实际值把非线性/外部调用具体化，只对取反后的剩余约束求解；代价是牺牲完备性",
   "concolic 不收集路径条件，只记录程序是否抛异常",
   "符号执行需要初始 seed，concolic 不需要"
  ],
  "answer": [
   1
  ],
  "explain": "两者都收集 PC，但符号执行在符号域一次展开所有分支、对整条 PC 求解；concolic 由具体执行驱动，只沿当前路径的一个取反前进，并用实际值处理不可解部分，所以可扩展性更好但只探索路径邻域。0 把搜索式（EvoSuite 的 GA）混了进来，2 否定了 PC 收集（那就退化成 fuzzing），3 恰好把种子需求说反。",
  "tags": [
   "symbolic vs concolic"
  ],
  "refs": "notes/02 §6.1, §8"
 },
 {
  "id": "tg-019",
  "topic": "concolic",
  "type": "short",
  "difficulty": 2,
  "stem": "简述 concolic 如何靠迭代逐步提高覆盖率（写出循环的关键步骤），并说明它什么时候停止、为什么“覆盖到很多路径”仍不等于“没有 bug”。",
  "answer": [
   "每轮五步：① 用当前具体输入真实执行并记录输出/异常；② 同步收集符号路径条件 PC=⟨c1,…,cn⟩；③ 取反其中一个分支判定 ci、保留前缀 c1…c(i-1)；④ 求解目标约束（不可解部分用本次执行的实际值 concretize）；⑤ 把模型作为新输入回到 ①",
   "停止条件：达到目标覆盖（如指定分支/语句）或时间与迭代预算耗尽；实践中还会用多样化 seed 并启发式选择下一个要取反的分支",
   "不等于没有 bug：它只探索当前路径的邻域，未到达的路径（如需完全不同的 seed 才能进入的深分支）从未被证明安全；而且路径可达不等于错误可观测，断言/oracle 仍可能太弱"
  ],
  "explain": "评分点：五步循环要点（只取反一个、保留前缀、concretize、再执行）3 分；停止条件 1 分；两条“不能证无 bug”的理由（未探索路径 + oracle 弱/reachability 不等于 observability）2 分。只写“反复跑直到覆盖率高”不给分。",
  "tags": [
   "iteration",
   "coverage",
   "stopping"
  ],
  "refs": "notes/02 §6.1, §6.5"
 },
 {
  "id": "tg-020",
  "topic": "evosuite",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 EvoSuite 遗传算法各步骤，下列哪项正确？",
  "options": [
   "选择两个 test suite 后做交叉：交换两者末尾 n 个 test case 得到 2 个 offspring；变异算子为 insert / remove / change；只有 offspring 的覆盖率高于其父代时才进入下一代",
   "每一代都保留 fitness 最大的个体，最后交付的也是 fitness 最大的 suite",
   "交叉是逐条语句在两个父代之间交换，变异是随机替换整个 test case",
   "变异算子只有 insert 与 remove，change 属于交叉的一部分"
  ],
  "answer": [
   0
  ],
  "explain": "8 步为：初始化种群 → 选择两个 suite → 交叉（交换末尾 n 个 test case，n 随机）→ 变异（insert / remove / change）→ 按覆盖率是否提升决定保留 → 补足下一代 → 迭代 → 停止后收尾。选项 1 把 fitness 方向与交付准则都弄错（fitness 越小越 fitter，交付选覆盖率最高者），2 混淆了交叉的粒度，3 漏掉 change（改 callee 或参数）。",
  "tags": [
   "GA",
   "crossover",
   "mutation"
  ],
  "refs": "notes/02 §7.2"
 },
 {
  "id": "tg-021",
  "topic": "evosuite",
  "type": "numeric",
  "difficulty": 3,
  "stem": "类 Store 有 5 个方法，被测 suite T 调用了其中 4 个（size、price、label、reset），未调用 stock。只统计三个 if 的 true 分支 B={b1,b2,b3}，约定 d_min = 阈值 - 实际值 + 0.1、v(z)=z/(z+1)、d(b,T)=v(d_min(b,T))，分支已覆盖时 d=0，谓词从未被执行时 d=1。已知：b1 已覆盖；b2（谓词 p>7）的谓词被求值但未走出，测试里 p=4；b3 的谓词从未被执行。求 f_B(T)=|F|-|F_T|+Σd(b_k,T)，保留 3 位小数。",
  "code": "class Store {\n  int size()  { if (n > 8) return 1; return 0; }   // b1: n > 8 的 true 分支\n  int price() { if (p > 7) return 2; return 1; }   // b2: p > 7 的 true 分支\n  int stock() { if (q < 0) return 0; return 3; }   // b3: q < 0 的 true 分支\n  int label() { return 4; }\n  int reset() { return 0; }\n}",
  "answer": "2.756",
  "accept": [
   "2.756",
   "2.7560"
  ],
  "explain": "|F|-|F_T| = 5-4 = 1；b1 已覆盖 ⇒ d=0；b2 的 d_min = 7-4+0.1 = 3.1 ⇒ v = 3.1/4.1 = 0.7561 ≈ 0.756；b3 谓词从未执行 ⇒ d=1。故 f_B(T) = 1 + 0 + 0.756 + 1 = 2.756。注意 fitness 越小越 fitter（别记反），也别把 0.1 丢掉或把归一化写成 (z+1)/z。",
  "tags": [
   "fitness",
   "distance",
   "hand calc"
  ],
  "refs": "notes/02 §7.3"
 },
 {
  "id": "tg-022",
  "topic": "evosuite",
  "type": "numeric",
  "difficulty": 2,
  "stem": "EvoSuite 中的分支 b 是谓词 x > 25 的 true 分支，某测试里 x=7。按 d_min = 阈值 - 实际值 + 0.1、v(z)=z/(z+1)、d(b,T)=v(d_min(b,T)) 计算该测试到 b 的距离 d，保留 3 位小数。",
  "code": "if (x > 25) {   // 分支 b：true 分支\n  ...\n}\n// 测试输入：x = 7",
  "answer": "0.948",
  "accept": [
   "0.948",
   "0.9476"
  ],
  "explain": "d_min = 25-7+0.1 = 18.1，v = 18.1/19.1 = 0.9476 ≈ 0.948。归一化后距离恒在 (0,1)，因此“差一点”的分支（d≈0.09）比“差很远”的分支给搜索的梯度大得多——这就是“全都差一点”的 S 比“一个满分、其余遥不可及”的 T 更 fitter 的原因。",
  "tags": [
   "distance",
   "normalization"
  ],
  "refs": "notes/02 §7.3"
 },
 {
  "id": "tg-023",
  "topic": "evosuite",
  "type": "single",
  "difficulty": 2,
  "stem": "EvoSuite 运行结束时如何选择要交付的 test suite？它什么时候停止？",
  "options": [
   "选 fitness 值最小的 suite，因为它最贴近目标分支；停止条件是种群规模达到上限",
   "选覆盖率最高的 suite（不是 fitness 最小的）；停止条件是达到指定覆盖准则（默认 branch 100%）或时间预算耗尽",
   "选最后一代里随机挑出的 suite，避免过拟合；停止条件固定为 100 代",
   "选断言数量最多的 suite；停止条件是所有 mutant 都被 kill"
  ],
  "answer": [
   1
  ],
  "explain": "原文明示“select the one with the highest coverage (not smallest fitness value)”：fitness 含距离项，只是搜索期的爬山引导信号，覆盖率才是交付目标。把 fitness 最小当作交付标准是最常见的记反（fitness 越小越 fitter，但那是选父代/offspring 的准则）。0/2/3 分别混入了种群上限、固定代数和变异分数这些并非默认停止或选择准则的东西。",
  "tags": [
   "stopping",
   "selection",
   "coverage"
  ],
  "refs": "notes/02 §7.6"
 },
 {
  "id": "tg-024",
  "topic": "evosuite",
  "type": "multi",
  "difficulty": 3,
  "stem": "关于 EvoSuite 的断言（oracle）生成以及它与 concolic 的混合，下列哪些正确？多选。",
  "options": [
   "变异式断言生成的目标是让断言集能 kill 生成的 mutant，并对断言做选择与最小化",
   "断言只有在语句序列确定后才能生成；但不知道断言又无法判断该序列能否 kill mutant，因此需要把测试与断言联合优化",
   "当某些分支的 d 分量连续多代不降时，EvoSuite 可调用 concolic 部分求解这些谓词，得到跨过分支的输入，让 d 继续下降",
   "concolic 在混合中的角色是为 EvoSuite 提供适应度函数",
   "回归断言把当前输出固化为期望值，因此能判断当前实现是否真的正确",
   "断言生成的两条路是回归式（记录实际输出）与变异式（kill mutant）"
  ],
  "answer": [
   0,
   1,
   2,
   5
  ],
  "explain": "回归式 + 变异式是两条断言生成路线；变异式把 oracle 问题转化为“断言能否 kill mutant”的可判定子问题，并靠联合优化 + 选择最小化解决“先有鸡还是先有蛋”。3 错：适应度由覆盖率/分支距离（或变异分数）定义，concolic 提供的是跨过卡住分支的输入；4 错：回归断言只固化现状，会把已有 bug 一起固化成“规格”，不能判断正确性。",
  "tags": [
   "assertion",
   "mutation",
   "concolic hybrid"
  ],
  "refs": "notes/02 §7.4, §7.5"
 },
 {
  "id": "fp-001",
  "topic": "fl",
  "type": "numeric",
  "difficulty": 2,
  "stem": "下表是某程序 8 个测试对 5 条语句的覆盖矩阵（● 表示该测试执行了该语句），t1–t5 通过、t6–t8 失败。用 Tarantula 计算语句 S2 的 suspiciousness，保留 3 位小数。",
  "code": "| 语句 | t1 | t2 | t3 | t4 | t5 | t6 | t7 | t8 |\n|---|---|---|---|---|---|---|---|---|\n| S1 | ● | ● | ● | ● | ● | ● | ● | ● |\n| S2 |  | ● |  |  | ● | ● |  | ● |\n| S3 | ● |  |  |  |  | ● | ● | ● |\n| S4 |  |  | ● | ● |  |  | ● |  |\n| S5 |  | ● | ● |  |  |  |  |  |\n\n测试结果：t1–t5 通过（pass），t6–t8 失败（fail）",
  "answer": "0.625",
  "accept": [
   "0.625",
   "0.6250",
   "0.63"
  ],
  "explain": "NF=3（t6–t8）、NS=5（t1–t5）是全矩阵常量。S2 被 t2、t5 两个通过测试和 t6、t8 两个失败测试覆盖，所以 NEF=2、NES=2；X=NEF/NF=2/3=0.667，Y=NES/NS=2/5=0.400，T=X/(X+Y)=0.667/1.067=0.625。若把 S2 的 4 个覆盖测试全算成 NES（Y=0.800），或把 Y 写成 NES/NF=0.667，就会得到错误分数。",
  "tags": [
   "tarantula",
   "sbfl",
   "覆盖矩阵"
  ],
  "refs": "notes/03 §1.3–1.4；18-FaultLocalization p14–p15"
 },
 {
  "id": "fp-002",
  "topic": "fl",
  "type": "single",
  "difficulty": 2,
  "stem": "下表是另一个程序 8 个测试对 6 条语句的覆盖矩阵（● 表示执行），t1–t6 通过、t7–t8 失败。用 Tarantula 计算各语句分数，哪条语句排在 rank 1？",
  "code": "| 语句 | t1 | t2 | t3 | t4 | t5 | t6 | t7 | t8 |\n|---|---|---|---|---|---|---|---|---|\n| S1 | ● | ● |  |  |  |  | ● |  |\n| S2 |  |  | ● |  |  |  | ● | ● |\n| S3 | ● | ● | ● | ● | ● | ● | ● | ● |\n| S4 |  |  |  | ● | ● | ● |  |  |\n| S5 |  | ● |  |  | ● |  | ● | ● |\n| S6 | ● |  | ● |  |  |  |  | ● |\n\n测试结果：t1–t6 通过（pass），t7–t8 失败（fail）",
  "options": [
   "S1",
   "S2",
   "S5",
   "S6"
  ],
  "answer": [
   1
  ],
  "explain": "NF=2、NS=6。S2：NEF=2、NES=1，X=1.000、Y=1/6=0.167，T=1/(1+0.167)=0.857；S5：NEF=2、NES=2，Y=0.333，T=0.750；S1 与 S6 都是 NEF=1、NES=2，T=0.600；S3 被全部 8 个测试覆盖，T=0.500；S4 的 NEF=0，T=0.000。因此 rank 1 是 S2，其余选项都低于它。",
  "tags": [
   "tarantula",
   "ranking",
   "ties"
  ],
  "refs": "notes/03 §1.3–1.4；18-FaultLocalization p14–p15"
 },
 {
  "id": "fp-003",
  "topic": "fl",
  "type": "numeric",
  "difficulty": 3,
  "stem": "仍用下面这张覆盖矩阵（t1–t5 通过、t6–t8 失败）。用 Ochiai 计算语句 S3 的 suspiciousness，保留 3 位小数。",
  "code": "| 语句 | t1 | t2 | t3 | t4 | t5 | t6 | t7 | t8 |\n|---|---|---|---|---|---|---|---|---|\n| S1 | ● | ● | ● | ● | ● | ● | ● | ● |\n| S2 |  | ● |  |  | ● | ● |  | ● |\n| S3 | ● |  |  |  |  | ● | ● | ● |\n| S4 |  |  | ● | ● |  |  | ● |  |\n| S5 |  | ● | ● |  |  |  |  |  |\n\n测试结果：t1–t5 通过（pass），t6–t8 失败（fail）",
  "answer": "0.866",
  "accept": [
   "0.866",
   "0.8660",
   "0.87"
  ],
  "explain": "NF=3、NS=5。S3 被失败测试 t6、t7、t8 覆盖，所以 NEF=3；只被 t1 覆盖，所以 NES=1。分母为 sqrt(NF*(NEF+NES))=sqrt(3*4)=3.464，Ochiai=3/3.464=0.866。常见错误是漏掉平方根写成 3/4=0.750，或把分母直接写成 NF*(NEF+NES)=12 得 0.250；Ochiai 公式不含 NS。",
  "tags": [
   "ochiai",
   "sbfl",
   "平方根"
  ],
  "refs": "notes/03 §1.6；18-FaultLocalization p20–p22"
 },
 {
  "id": "fp-004",
  "topic": "fl",
  "type": "numeric",
  "difficulty": 1,
  "stem": "某语句在 5 个失败测试中被 3 个执行，在 12 个通过测试中被 4 个执行。用 Tarantula 计算其 suspiciousness，保留 3 位小数。",
  "answer": "0.643",
  "accept": [
   "0.643",
   "0.6429",
   "0.64"
  ],
  "explain": "NEF=3、NF=5，NES=4、NS=12；X=NEF/NF=3/5=0.600，Y=NES/NS=4/12=0.333；T=X/(X+Y)=0.600/0.933=0.643。NS 是全部通过测试数 12，不是 NES=4；把 Y 写成 NES/NF 或 NES/(NEF+NES) 都会失分。",
  "tags": [
   "tarantula",
   "nes-ns"
  ],
  "refs": "notes/03 §1.2–1.3；速查表 §11"
 },
 {
  "id": "fp-005",
  "topic": "fl",
  "type": "single",
  "difficulty": 1,
  "stem": "在 SBFL 记号中，下列哪组定义完全正确？",
  "options": [
   "NEF = 执行该语句的失败测试数；NES = 执行该语句的通过测试数；NF、NS = 失败、通过测试的总数",
   "NES = 全部通过测试数（即 NS）",
   "NEF = 失败测试总数（即 NF），NES = 通过测试总数",
   "NF 和 NS 随语句变化，NEF 和 NES 是全矩阵常量"
  ],
  "answer": [
   0
  ],
  "explain": "NEF/NES 是逐语句统计的覆盖计数（分子），NF/NS 是整个测试集的常量（分母），所以第一项正确。把 NES 与 NS 混用、或把 NF/NS 当成逐行变量，是这类题最常见的失分点。",
  "tags": [
   "sbfl",
   "记号"
  ],
  "refs": "notes/03 §1.2；18-FaultLocalization p13–p15"
 },
 {
  "id": "fp-006",
  "topic": "fl",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于 SBFL（基于频谱的故障定位）的局限，下列哪些说法正确？（多选）",
  "options": [
   "coincidental correctness：bug 语句被执行但未导致失败，会让该语句的 NES 虚高、分数被压低",
   "多缺陷（multi-fault）时，不同 bug 的失败路径互相干扰，一条语句也会在别的 bug 的失败中累计 NEF，排名变差",
   "只要某语句的 Tarantula 分数最高，就可以断定它就是 bug 语句",
   "按语句粒度统计，对“漏写一条语句”这类 omission bug 无能为力，因为缺失语句不在覆盖矩阵中",
   "flaky test 只会影响 APR 的补丁验证，不会影响 SBFL 的覆盖和结果矩阵"
  ],
  "answer": [
   0,
   1,
   3
  ],
  "explain": "coincidental correctness 抬高 NES（即 Y），多缺陷让 NF 混入别的 bug 的失败，omission bug 根本没有对应矩阵行，这三条都是本课明确列出的局限。分数最高不等于一定是 bug：SBFL 只给排名、不给原因，NEF=NF 且 NES=0 时还会饱和到 1.000；flaky test 会让 pass/fail 标签本身带噪声，直接污染 NF/NS 与覆盖矩阵。",
  "tags": [
   "sbfl",
   "limitations",
   "coincidental correctness"
  ],
  "refs": "notes/03 §1.10、§5；18-FaultLocalization p17–p19"
 },
 {
  "id": "fp-007",
  "topic": "fl",
  "type": "single",
  "difficulty": 2,
  "stem": "关于 Tarantula 与 Ochiai 的差别，下列哪项正确？",
  "options": [
   "Ochiai 的公式包含 NS，所以对通过测试总数敏感",
   "Ochiai 不含 NS（忽略通过测试总数），且实证上在 top 排名比 Tarantula 更准",
   "当 NES=0 时，两种公式都只能得 0.000",
   "Tarantula 忽略总通过测试数，Ochiai 才使用 NS"
  ],
  "answer": [
   1
  ],
  "explain": "Tarantula = (NEF/NF)/((NEF/NF)+(NES/NS))，依赖 NS；Ochiai = NEF/sqrt(NF*(NEF+NES))，不含 NS，并对覆盖总数做次线性惩罚。NES=0 时 Tarantula 饱和到 1.000、Ochiai 为 1/sqrt(NF)，所以“都得 0”错误；两者对全员覆盖语句分别呈 0.5 平台与平滑下降。",
  "tags": [
   "tarantula",
   "ochiai"
  ],
  "refs": "notes/03 §1.6；18-FaultLocalization p20–p22"
 },
 {
  "id": "fp-008",
  "topic": "fl",
  "type": "short",
  "difficulty": 3,
  "stem": "某语句满足 NEF=NF 且 NES=0，Tarantula 得 1.000（理论上限）。请说明这个 1.000 是怎么来的、它为什么可能是误报，并给出两种缓解这种饱和/误报的手段。",
  "answer": [
   "计算上：X=NEF/NF=1.000，Y=NES/NS=0，T=X/(X+Y)=1/(1+0)=1.000；这只说明“所有失败测试都执行了它、没有任何通过测试执行它”，是覆盖结构造成的饱和，不是 bug 的证据。",
   "风险：只被失败测试覆盖的语句可能很多（尤其只用 failing tests 做 FL 时），它们并列 1.000、排名无法区分；而真正的 bug 若存在 coincidental correctness（NES>0），分数反而被压低，可能排在这些噪声语句之后。",
   "缓解：删除与失败测试覆盖谱相同的通过测试，或只保留与失败最相似的通过测试；改用 Ochiai 等不含 NS、对覆盖总数次线性惩罚的公式；并结合 top-k 人工检查/切片，或分离多缺陷、清理 flaky tests。"
  ],
  "explain": "评分点：写出 X=1、Y=0 的代入（1 分）；指出饱和来自覆盖结构而非因果、会制造并列误报（1 分）；两种缓解手段各 1 分，需说明机制而不是只写名词。",
  "tags": [
   "tarantula",
   "coincidental correctness",
   "saturation"
  ],
  "refs": "notes/03 §1.5、§1.7–1.8"
 },
 {
  "id": "fp-009",
  "topic": "mutation",
  "type": "numeric",
  "difficulty": 2,
  "stem": "程序 maxOf 与三个测试如下，测试在原程序上全部通过。M2 删除 return 后无法编译；M6 已证明与原程序语义等价。请根据 kill 矩阵计算 mutation score（保留 3 位小数）。",
  "code": "```java\npublic static int maxOf(int[] a) {\n  int m = a[0];\n  for (int i = 1; i < a.length; i++) {\n    if (a[i] > m) {\n      m = a[i];\n    }\n  }\n  return m;\n}\n```\n测试：t1 = [3,1,2] → 3；t2 = [2,7,4] → 7；t3 = [5,4,1] → 5（原程序全部通过）\n\n| Mutant | 改动 | t1 | t2 | t3 | 结论 |\n|---|---|---|---|---|---|\n| M1 | if (a[i] > m) 改为 if (a[i] < m) | 杀 | 杀 | 杀 | killed |\n| M2 | 删除 return m;（方法缺少返回值） | — | — | — | 编译失败（stillborn） |\n| M3 | if (a[i] > m) 改为 if (a[i] > a[0]) | 活 | 杀 | 活 | killed |\n| M4 | m = a[i]; 改为 m = i; | 活 | 杀 | 活 | killed |\n| M5 | i < a.length 改为 i < a.length - 1 | 活 | 活 | 活 | surviving |\n| M6 | 循环初值 i = 1 改为 i = 0 | E | E | E | equivalent |\n| M7 | m = a[i]; 改为 m = m + a[i]; | 活 | 杀 | 活 | killed |\n| M8 | if (a[i] > m) 改为 if (a[i] != m) | 杀 | 杀 | 杀 | killed |",
  "answer": "0.833",
  "accept": [
   "0.833",
   "0.8333",
   "0.83"
  ],
  "explain": "killed 为 M1、M3、M4、M7、M8，共 5 个（每行只要有一个“杀”即算 killed，不能按列相加）；M5 是 surviving，M6 是 equivalent（从 i=0 开始只会多比较一次 a[0] 与自身，恒为假），M2 是 stillborn。分母 = 8 − 1（equivalent）− 1（stillborn）= 6，所以 MS = 5/6 = 0.833。若把 M2 计入分母得 5/7=0.714，若连 M6 也不剔除得 5/8=0.625；等价体永远杀不死，留在分母会让 100% 不可达。要杀 M5 需补“最大值在末位”的测试，如 [1,2,9]，mutant 只比较到 a[1] 会返回 2。",
  "tags": [
   "mutation score",
   "equivalent mutant",
   "stillborn"
  ],
  "refs": "notes/03 §2.2、§2.7；19-Mutation p4–p12"
 },
 {
  "id": "fp-010",
  "topic": "mutation",
  "type": "single",
  "difficulty": 2,
  "stem": "对下面的 sign 程序，下列哪个 mutant 是 equivalent mutant（任何测试都杀不死）？",
  "code": "```java\nint sign(int x) {\n  if (x > 0) return 1;\n  if (x < 0) return -1;\n  return 0;\n}\n```",
  "options": [
   "把条件 x > 0 替换为 x >= 0",
   "把条件 x < 0 替换为 x <= -1",
   "把 return 1 替换为 return -1",
   "把条件 x > 0 替换为 x > 1"
  ],
  "answer": [
   1
  ],
  "explain": "整数域上 x<0 与 x<=-1 完全等价，所以把条件改成 x<=-1 不改变任何输入的行为。x>=0 会被 x=0 杀死（原程序返回 0，mutant 返回 1）；return -1 会被任意 x>0 杀死；x>1 会被 x=1 杀死（原程序返回 1，mutant 返回 0）。",
  "tags": [
   "equivalent mutant",
   "ROR"
  ],
  "refs": "notes/03 §2.2、§2.6；19-Mutation p6–p11"
 },
 {
  "id": "fp-011",
  "topic": "mutation",
  "type": "single",
  "difficulty": 1,
  "stem": "某个 mutant 修改后无法通过编译（stillborn mutant）。在计算 mutation score 时应当如何处理？",
  "options": [
   "记为 killed，因为它无法运行",
   "计入分母，但不计入分子",
   "从 total 中剔除：既不算 killed，也不进分母",
   "记为 equivalent mutant，从分母剔除"
  ],
  "answer": [
   2
  ],
  "explain": "stillborn 是句法非法、编译不过的 mutant，它既没有可执行语义，也不可能被测试“杀死”，标准做法是直接丢弃、不计入统计。把它记 killed 会虚高分数，计入分母会无端压低分数；equivalent 则是能编译但语义与原程序相同，二者不能混为一谈。",
  "tags": [
   "stillborn",
   "mutation score"
  ],
  "refs": "notes/03 §2.2；19-Mutation p6"
 },
 {
  "id": "fp-012",
  "topic": "mutation",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于 strong mutation 与 weak mutation，下列哪些说法正确？（多选）",
  "options": [
   "strongly kill 要求输出不同（R+I+P 全满足）；weakly kill 只要求在改动点之后立刻观察到状态不同（R+I）",
   "weak mutation 通常更容易杀死 mutant，所需分析也更少",
   "对 Min 程序，输入 (A=5, B=3) 可以 weakly kill mutant 1（minVal = B），但不能 strongly kill 它",
   "对 isEven 的 mutant 4（X = 0 - X 改为 X = 0），X=-6 既能 weakly kill 也能 strongly kill，因为执行后的状态 -6 与 0 不同",
   "weak mutation 要求最终输出不同，因此比 strong mutation 更难杀死 mutant"
  ],
  "answer": [
   0,
   1,
   2
  ],
  "explain": "strong = RIP，weak 只到 RI；mutant 1 在改动点后的状态差异被后续 if 又赋回 B，无法传播到输出，所以 (5,3) 只弱杀不强杀。X=-6 被改成 0 后仍为偶数、返回值仍为 true，因此同样只弱杀；第四项把“状态不同”误当成“输出不同”，最后一项把 strong 与 weak 说反了。",
  "tags": [
   "strong mutation",
   "weak mutation",
   "RIP"
  ],
  "refs": "notes/03 §2.3；19-Mutation p8–p12"
 },
 {
  "id": "fp-013",
  "topic": "mutation",
  "type": "single",
  "difficulty": 2,
  "stem": "对下面的代码片段，下列算子与改动的对应哪项正确？",
  "code": "```java\nif (a > b && c != 0) {\n  total += a;\n}\n```",
  "options": [
   "`&&` 改为 `||` 属于 AOR（算术算子替换）",
   "`a > b` 改为 `a >= b` 属于 ROR（关系算子替换）",
   "`total += a` 改为 `total -= a` 属于 ROR",
   "把 `a > b` 中的 `a` 改为 `b` 属于 BSR（Bomb 语句替换）"
  ],
  "answer": [
   1
  ],
  "explain": "ROR 负责 <、<=、>、>=、==、!= 之间的替换，所以 > 改 >= 是 ROR；&& 改 || 是 COR（条件算子替换），+= 改 -= 是 ASR（赋值算子替换），变量 a 换成同类型的 b 是 SVR（标量变量替换），BSR 是把整条语句换成 Bomb()。",
  "tags": [
   "mutation operator",
   "ROR",
   "COR"
  ],
  "refs": "notes/03 §2.4；19-Mutation p31–p34"
 },
 {
  "id": "fp-014",
  "topic": "mutation",
  "type": "short",
  "difficulty": 3,
  "stem": "mutation testing 被称为最强的测试准则，但工业界难以大规模使用。请说明两个成本来源，并给出两种降本手段及各自的代价。",
  "answer": [
   "成本来源一：mutant 数量随程序规模与算子集合增长，每个 mutant 都要单独编译并跑完整测试集；成本来源二：等价 mutant 的判定在一般情况下不可判定（undecidable），需要人工或工具筛查，且测试要求（kill 每个 mutant）数量巨大。",
   "selective mutation：只保留实验证明有效的算子子集，显著减少 mutant 数；代价是覆盖能力不再可证地 subsumes 其它准则，可能漏掉某类故障。",
   "weak mutation：只检查改动点之后的状态差异（R+I），不要求传播到输出，分析更便宜；代价是不保证检出无传播差异的 mutant，且实证上 strong mutation 与故障检测相关性更高。也可用 mutant sampling 随机抽样估计 MS，代价是估计有方差、无法保证 100% 判定。"
  ],
  "explain": "评分点：两个成本来源（编译执行量、等价体/需求数量）各 1 分；两种手段及代价各 1 分。只写“用工具优化/并行”不构成准则层面的降本手段，不得分。",
  "tags": [
   "mutation testing",
   "cost",
   "selective mutation"
  ],
  "refs": "notes/03 §2.9；19-Mutation p19–p22"
 },
 {
  "id": "fp-015",
  "topic": "mutation",
  "type": "numeric",
  "difficulty": 3,
  "stem": "某项目用 12 个 mutant 评估测试集：其中 2 个已被证明与原程序等价，1 个编译失败（stillborn）；运行测试后 8 个被杀死。请计算 mutation score，保留 3 位小数。",
  "answer": "0.889",
  "accept": [
   "0.889",
   "0.8889",
   "0.89"
  ],
  "explain": "有效 mutant 数 = 12 − 2（equivalent）− 1（stillborn）= 9，其中 8 个 killed、1 个 surviving；MS = 8/9 = 0.889。错误答案：8/12=0.667（等价体与 stillborn 都没剔除）、8/10=0.800（只剔除等价体），这两种都会把不可杀或不可运行的 mutant 算进分母。",
  "tags": [
   "mutation score",
   "denominator"
  ],
  "refs": "notes/03 §2.2、§2.7；19-Mutation p6"
 },
 {
  "id": "fp-016",
  "topic": "mutation",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 mutation score 的计算规则，下列哪项正确？",
  "options": [
   "一个 mutant 必须被测试集中所有测试杀死，才计为 killed",
   "只要至少一个测试在 mutant 上的输出与原程序不同（或抛异常/超时），该 mutant 就计为 killed",
   "所有 surviving mutant 都一定是 equivalent mutant",
   "被测试覆盖到、但输出与原程序相同的 mutant 计为 killed",
   "计算 MS 时直接用 killed/total，不需要扣除 equivalent mutant"
  ],
  "answer": [
   1
  ],
  "explain": "killed 是行内 OR：一个测试杀死即可，不是所有测试都要杀，也不是“覆盖到就算”。surviving 只说明现有测试杀不死，可能是 equivalent，也可能只是测试不够强，等价性需要单独证明；覆盖但输出相同说明没有感染/传播，不能算 killed。分母必须扣除 equivalent（以及不参与统计的 stillborn），否则 100% 永远不可达。",
  "tags": [
   "mutation score",
   "killed"
  ],
  "refs": "notes/03 §2.2、§5；19-Mutation p6"
 },
 {
  "id": "fp-017",
  "topic": "apr",
  "type": "single",
  "difficulty": 1,
  "stem": "21-APR 给出的通用 generate-and-validate 修复流水线，三个步骤的正确顺序是？",
  "options": [
   "Localization → Modify Program → Fix Selection",
   "Modify Program → Localization → Fix Selection",
   "Fix Selection → Modify Program → Localization",
   "Localization → Fix Selection → Modify Program"
  ],
  "answer": [
   0
  ],
  "explain": "先用 SBFL/变异分析定位可疑语句（Step 1），再用变异算子或约束求解生成候选补丁（Step 2），最后用测试验证并按启发式排序、挑出 plausible fix（Step 3）。顺序颠倒会把“定位”放到生成之后，逻辑上不成立。",
  "tags": [
   "apr pipeline",
   "generate-and-validate"
  ],
  "refs": "notes/03 §3.2；21-APR p20"
 },
 {
  "id": "fp-018",
  "topic": "apr",
  "type": "multi",
  "difficulty": 2,
  "stem": "关于 plausible fix 与 correct fix，下列哪些说法正确？（多选）",
  "options": [
   "plausible fix 指通过全部现有测试；correct fix 指与真实修复语义等价",
   "correct 蕴含 plausible，但 plausible 不一定 correct",
   "plausible fix 的数量通常比 correct fix 少几个数量级",
   "GenProg 号称修复 55/105 个 bug，但后来只有 2 个被认定为 correct",
   "一个补丁只要通过了全部测试，就可以判定它是 correct"
  ],
  "answer": [
   0,
   1,
   3
  ],
  "explain": "定义与包含关系来自 21-APR p73：correct 是 plausible 的子集，反过来不成立；plausible 集合通常比 correct 大几个数量级，因为测试集有限且弱。GenProg 的 55→2 正是“plausible 冒充 correct”的著名案例，所以“通过全部测试即 correct”错误。",
  "tags": [
   "plausible",
   "correct",
   "overfitting"
  ],
  "refs": "notes/03 §3.9；21-APR p73"
 },
 {
  "id": "fp-019",
  "topic": "apr",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 GenProg，下列哪项正确？",
  "options": [
   "只用 Insert、Replace、Delete 三类算子，并用 crossover 组合候选，本质是遗传编程",
   "fitness 越小越好，即通过的测试越少越好",
   "属于 semantics-driven，用约束求解合成补丁，不需要测试验证",
   "用 777 个人工修复训练排序模型，再输出补丁列表"
  ],
  "answer": [
   0
  ],
  "explain": "GenProg 是 mutation-driven 的代表：Insert/Replace/Delete + crossover，按 fitness 选择，fitness 中通过测试越多、失败越少越高（负权重项惩罚失败）。它必须用测试验证（generate-and-validate）；约束求解是 SemFix，777 个修复训练排序是 Prophet。",
  "tags": [
   "genprog",
   "fitness",
   "crossover"
  ],
  "refs": "notes/03 §3.3；21-APR p37–p38"
 },
 {
  "id": "fp-020",
  "topic": "apr",
  "type": "single",
  "difficulty": 1,
  "stem": "SPR 相对 GenProg 的关键改进与实证结果是？",
  "options": [
   "用符号执行 + 约束求解合成赋值 RHS，修好 38/69",
   "把修改限制在条件模板（tighten/loosen、if-guard、guarded control statement），修好 38/69，而 GenProg 16、AE 25",
   "用 777 个人工修复训练排序模型，修好 38/69",
   "用 revert 回滚引入 bug 的 diff，修好 38/69"
  ],
  "answer": [
   1
  ],
  "explain": "SPR 的论点是“收紧搜索空间比通用变异更有效”：只生成条件类模板补丁，用抽象条件 _abst_cond() 记录变量取值再合成具体条件，修好 38/69，高于 GenProg 的 16 与 AE 的 25。符号执行合成 RHS 是 SemFix，学习排序是 Prophet，revert 是 SapFix 的兜底策略。",
  "tags": [
   "spr",
   "condition repair"
  ],
  "refs": "notes/03 §3.4；21-APR p44–p46"
 },
 {
  "id": "fp-021",
  "topic": "apr",
  "type": "single",
  "difficulty": 1,
  "stem": "SapFix 的补丁生成策略按偏好从高到低排列是？",
  "options": [
   "Mutation fix → Template fix → Revert partial diff → Revert full diff",
   "Template fix → Mutation fix → Revert full diff → Revert partial diff",
   "Revert full diff → Template fix → Mutation fix → Revert partial diff",
   "Template fix → Revert full diff → Mutation fix → Revert partial diff"
  ],
  "answer": [
   1
  ],
  "explain": "SapFix 把修复模式限制在 null-dereference，按 Template fix、Mutation fix、Revert full diff、Revert partial diff 的顺序降级尝试；模板来自历史修复挖掘，revert 是最后兜底。实践中对 18 个只能 revert 的崩溃，18 个 diff 全部被开发者拒绝，说明 revert 优先级最低是有原因的。",
  "tags": [
   "sapfix",
   "patch priority"
  ],
  "refs": "notes/03 §3.8；21-APR p93–p99"
 },
 {
  "id": "fp-022",
  "topic": "apr",
  "type": "single",
  "difficulty": 2,
  "stem": "关于 Repairnator，下列哪项正确？",
  "options": [
   "它是 Facebook 的端到端修复系统，只修 null-dereference",
   "它是运行在 GitHub/Travis CI 上的 bot，自动修复有测试失败的 Java 构建；曾以 Luc Esape 的假身份提交 PR，2018 年上半年有 5 个补丁被采纳",
   "它用符号执行与约束求解生成补丁，因此不需要跑测试",
   "它的补丁从不 overfit，因此被开发者全部接受"
  ],
  "answer": [
   1
  ],
  "explain": "Repairnator 是 CI 上的修复机器人：约 30% 的失败构建可复现，常见失败是 AssertionError 与 NullPointerException，产出过 this.equals(this)、this instanceof Object 这类典型 overfit 补丁；2018 年 1–6 月仅 5 个被采纳。只修 null-deref 的是 SapFix，符号执行合成的是 SemFix。",
  "tags": [
   "repairnator",
   "ci",
   "overfitting"
  ],
  "refs": "notes/03 §3.8；21-APR p82–p90"
 },
 {
  "id": "fp-023",
  "topic": "apr",
  "type": "single",
  "difficulty": 2,
  "stem": "SemFix 修复可疑表达式时的核心机制是？",
  "options": [
   "用 SBFL 定位后随机替换变量，靠测试筛选出通过全部测试的补丁",
   "把可疑表达式视为函数 F（所有可访问变量），用符号执行收集路径约束，再按模板层级做约束求解合成 F",
   "用遗传编程和 crossover 搜索补丁，fitness 取通过的测试数",
   "用 777 个人工修复训练模型，对候选补丁排序"
  ],
  "answer": [
   1
  ],
  "explain": "SemFix 属于 semantics-driven：把 x=F_buggy(...) 改成 x=F_fixed(...)，沿可疑语句做符号执行得到 F 与输出的约束，再按常量→比较→算术等模板层级求解。bias 例子中合成出 F=b+100；它声称不需要 test validation，而遗传编程是 GenProg、学习排序是 Prophet。",
  "tags": [
   "semfix",
   "symbolic execution",
   "constraint solving"
  ],
  "refs": "notes/03 §3.5；21-APR p47–p49"
 },
 {
  "id": "fp-024",
  "topic": "apr",
  "type": "single",
  "difficulty": 2,
  "stem": "Prophet 在 APR 流水线中的作用是？",
  "options": [
   "提供一套变异算子，用来生成候选补丁",
   "用 777 个人工修复训练模型，基于 modification features 与 program value features 对 plausible fixes 排序",
   "用符号执行合成 if 条件，替代测试验证",
   "在模板修复失败后回滚引入 bug 的整个 diff"
  ],
  "answer": [
   1
  ],
  "explain": "Prophet 是 fix selection 环节的机器学习排序器：从 777 个人工修复学习“正确修复”的通用特征（补丁怎么改 + 运行时的值特征），输出候选补丁的 ranked list，理由是正确修复更接近人类修复风格。生成算子是 GenProg，条件合成是 SPR/SemFix，revert 是 SapFix。",
  "tags": [
   "prophet",
   "fix selection",
   "features"
  ],
  "refs": "notes/03 §3.7；21-APR p54–p55"
 },
 {
  "id": "fp-025",
  "topic": "apr",
  "type": "multi",
  "difficulty": 3,
  "stem": "下列哪些属于本课给出的补丁优先级（fix selection）启发式，且理由正确？（多选）",
  "options": [
   "偏好修改条件的补丁而非修改语句的补丁：真实修复中 if 条件错误占比高，且条件改动局部可控",
   "正确修复前后，passing tests 的 code coverage 应当相似；差异大说明补丁可能改变了通过测试的行为，只是弱 oracle 没拒绝它",
   "正确修复前后，passing test 执行到改动点时的 program state 应当相似",
   "补丁越短越可能 correct，因此只按补丁行数排序即可",
   "因为 plausible fix 已通过全部测试，所以生成后不需要任何排序"
  ],
  "answer": [
   0,
   1,
   2
  ],
  "explain": "前三条分别对应 SPR 的条件偏好、passing tests 覆盖率相似、改动点状态相似；后两条都错：补丁长度不是本课给出的判据，plausible 数量比 correct 大几个数量级，正需要排序/人工审查来挑出更可能正确的补丁（Prophet 就是用特征学习排序）。",
  "tags": [
   "fix selection",
   "heuristics",
   "prophet"
  ],
  "refs": "notes/03 §3.7；21-APR p54"
 },
 {
  "id": "fp-026",
  "topic": "apr",
  "type": "short",
  "difficulty": 3,
  "stem": "解释 APR 中的 test overfitting，并用本课的例子说明为什么“测试集弱”必然导致 overfitting，最后给出一种缓解思路。",
  "answer": [
   "overfitting 指补丁只对测试集中出现的输入有效、不能泛化：它能通过全部现有测试（plausible），却与真实修复语义不同（not correct），因为测试集是有限且欠约束的规格。",
   "例子：square 的 product=x+x，测试只有 x=2 与 x=3，补丁写成 if (x==3) return 9; 即可全过测试但显然错误；Repairnator 的 this.equals(this)、this instanceof Object 也是只为通过测试的恒真式；GenProg 大量产生“删功能”式补丁。",
   "机制：|T| 越小、oracle 越弱，满足所有测试的程序集合越大，而 correct fix 在搜索空间中很稀疏，所以 plausible 会比 correct 大几个数量级；缓解要靠加强 oracle（有效断言、回归测试、真实修复作 ground truth）、对补丁排序（coverage/state 相似性、Prophet 特征）并辅以人工审查。"
  ],
  "explain": "评分点：定义（plausible 通过测试 vs correct 语义等价）1 分；一个本课例子（square 硬编码 / Repairnator 恒真式 / GenProg 删功能）1 分；弱测试导致欠约束、plausible 集合膨胀的机制 1 分；缓解手段（强 oracle、排序、人工/形式化验证）1 分。",
  "tags": [
   "overfitting",
   "plausible",
   "oracle"
  ],
  "refs": "notes/03 §3.9；21-APR p39–p40、p51–p52"
 },
 {
  "id": "lh-001",
  "topic": "llm",
  "type": "single",
  "difficulty": 1,
  "stem": "课件在“LLM 可辅助的 SE 任务”清单中列出了多项任务。下列哪一项不属于该清单？",
  "options": [
   "需求分析（requirement analysis）",
   "缺陷定位（fault localization）",
   "形式化验证（formal verification）",
   "代码摘要（code summarization）"
  ],
  "answer": [
   2
  ],
  "explain": "课件 p27 的清单是 code generation、code summarization、code review、code analysis、test generation、fault localization、code repair、requirement analysis。formal verification 不在其中；其余三项（代码摘要、缺陷定位、需求分析）都在清单内。",
  "tags": [
   "SE tasks",
   "p27"
  ],
  "refs": "notes/04 §2.1；40-LLM p27"
 },
 {
  "id": "lh-002",
  "topic": "llm",
  "type": "multi",
  "difficulty": 2,
  "stem": "课件把 LLM 的“三类根本局限”归纳为哪几项？选出所有正确项。",
  "options": [
   "逻辑推理弱（weak logical reasoning），需要推理的答案不一定正确",
   "long tail 只影响冷门领域，常见 SE 任务已经完全不受影响",
   "训练数据存在很长的长尾（long tail），每个 SE 任务都有训练不足的区域",
   "对常见代码的小扰动过分敏感，因此完全无法复用已见过的代码形状",
   "会编造故事或性质（make up stories or properties），产生幻觉",
   "能可靠判断程序正确性，因此不需要 test oracle"
  ],
  "answer": [
   0,
   2,
   4
  ],
  "explain": "三类根本局限是 weak logical reasoning（p7）、long tail（p27）与 hallucination/make up properties（p91/p95）。说常见 SE 任务完全不受 long tail 影响（p27 明确每个任务都有长尾区域）、说 LLM 对常见代码的小扰动过分敏感（p61 恰好相反）、说它能可靠判断正确性（p12/p36 恰好相反）都不对。不能可靠判断正确性通常视为这些局限的直接后果，由另一题单独考。",
  "tags": [
   "limitations",
   "long tail",
   "oracle"
  ],
  "refs": "notes/04 §2.2"
 },
 {
  "id": "lh-003",
  "topic": "llm",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 long tail，下列哪一项最符合课件的描述？",
  "options": [
   "横轴是训练数据量、纵轴是任务；每个 SE 任务 t 都落在长尾区域中某些训练不足的 specific zones",
   "long tail 指模型的输出长度分布很长，与训练数据无关",
   "只要任务属于“常见任务”，就完全不受 long tail 影响",
   "long tail 只影响冷门模型，对主流闭源模型没有影响"
  ],
  "answer": [
   0
  ],
  "explain": "p27 的图以训练数据量为横轴、任务为纵轴，每个任务都有落在 long tail 的特定区域。把 long tail 说成只影响冷门模型、或认为常见任务完全不受影响，都把它当成二值判断；说成输出长度分布则与训练数据无关。",
  "tags": [
   "long tail"
  ],
  "refs": "notes/04 §2.4；40-LLM p27"
 },
 {
  "id": "lh-004",
  "topic": "llm",
  "type": "single",
  "difficulty": 2,
  "stem": "Differential Prompting 不让 LLM 直接生成 failing test，而是先让它推断程序意图，再生成 reference version，最后用 differential testing 比较输出。按课件的分类，这主要体现了哪一种应对策略？",
  "options": [
   "Strategy 2 中的 RAG：检索公开仓库中的相似代码",
   "用 benchmark 直接测出模型在 failing test 任务上的真实性能",
   "Strategy 2 中的模型 fine-tuning：用领域数据调整模型权重",
   "Strategy 1：把任务 t 变换为 LLM 更擅长的 t1、t2 等子任务"
  ],
  "answer": [
   3
  ],
  "explain": "Strategy 1 的定义就是 t → t1, t2,…，把任务搬到模型训练充分的区域；Differential Prompting 把“生成 failing test”拆成“推断意图”和“生成 reference”两个 LLM 强项。fine-tuning 与 RAG 属于 Strategy 2 的知识注入；benchmark 只是评估，不改变任务形态。",
  "tags": [
   "Strategy 1",
   "differential prompting"
  ],
  "refs": "notes/04 §2.5、§2.9"
 },
 {
  "id": "lh-005",
  "topic": "llm",
  "type": "multi",
  "difficulty": 2,
  "stem": "课件列出的 Strategy 2（知识注入）手段包括哪些？选出所有正确项。",
  "options": [
   "Test-time compute / Test-time training（TTT）",
   "Prompt chaining，并在 prompt 之间加入额外反馈",
   "把任务分解成 t1、t2 等子任务后再合成结果",
   "Retrieval-Augmented Generation（RAG）",
   "Context in prompts",
   "Model fine-tuning"
  ],
  "answer": [
   0,
   1,
   3,
   4,
   5
  ],
  "explain": "五项手段就是 p28 清单：fine-tuning、context in prompts、prompt chaining with feedback、RAG、test-time compute/TTT。把任务分解成 t1、t2 再合成属于 Strategy 1 的任务变换，不是知识注入。",
  "tags": [
   "Strategy 2"
  ],
  "refs": "notes/04 §2.5；40-LLM p28"
 },
 {
  "id": "lh-006",
  "topic": "llm",
  "type": "single",
  "difficulty": 1,
  "stem": "某团队先用 LeetCode 240 题测各模型通过率，发现差距后再分析失败题目缺少哪类知识、失败模式是什么。按课件术语，这两个阶段依次是：",
  "options": [
   "先 empirical study，再 benchmarking",
   "先 benchmarking，再 empirical study",
   "两次都是 benchmarking，只是数据集不同",
   "两次都是 empirical study，只是模型不同"
  ],
  "answer": [
   1
  ],
  "explain": "Benchmarking 测真实性能、回答“有多强”；empirical study 刻画缺失/所需知识、回答“为什么不行”。先测分数定位差距、再分析知识缺口正是课件顺序；对调两者、或把两者都说成同一类，都抹掉了机制区别。",
  "tags": [
   "benchmarking",
   "empirical study"
  ],
  "refs": "notes/04 §2.6"
 },
 {
  "id": "lh-007",
  "topic": "llm",
  "type": "single",
  "difficulty": 3,
  "stem": "下面是 LLM 为“最大连续子列表和”生成的实现。对输入 [4, -5, 2, 1, -1, 3]，它输出 2，而期望输出是 5。最根本的错因是：",
  "code": "def max_sublist_sum(nums):\n    if not nums:\n        return 0\n    max_sum = nums[0]\n    for i in range(1, len(nums)):\n        if nums[i] > nums[i-1]:\n            max_sum += nums[i]\n        else:\n            max_sum = nums[i]\n    return max_sum",
  "options": [
   "它使用了整数溢出，Python 的 int 无法表示 5",
   "它发生了数组下标越界，range(1, len(nums)) 会访问 nums[len(nums)]",
   "它唯一的问题是空列表返回 0，改成返回 -inf 就能得到 5",
   "它把“最大子数组和”错解成“相邻元素递增就累加”，只维护一个 max_sum，既当当前段和又当历史最优，缺少 cur_max 与全局最优两个状态的不变式"
  ],
  "answer": [
   3
  ],
  "explain": "逐轮执行是 4 → -5（重置）→ -3（累加）→ 1（重置）→ -1（重置）→ 2（累加），一旦遇到下降就丢掉此前积累，跨过 -1 的 [2, 1, -1, 3] 永远找不到。正确写法需要 cur_max = max(cur_max + num, num) 与 max_sum = max(max_sum, cur_max) 两个状态；它把两个角色合并成一个 max_sum，这是根因。range 的上界是 len(nums)-1，不越界；Python 整数不会在这个规模溢出；改空列表分支也救不了本输入。",
  "tags": [
   "max_sublist_sum",
   "weak logical reasoning"
  ],
  "refs": "notes/04 §2.3；40-LLM p6–p8"
 },
 {
  "id": "lh-008",
  "topic": "llm",
  "type": "short",
  "difficulty": 2,
  "stem": "写出课件 Findings/Advice 表中的四条 Advice，并解释其中“even the common ones”针对的是什么反直觉结论。",
  "answer": [
   "Avoid using LLMs alone：不要单独使用 LLM 完成任务。",
   "Use LLMs mainly on common tasks：把 LLM 主要用在常见任务上。",
   "Always validate (test) LLMs' answers：永远用测试验证 LLM 的输出。",
   "Augmenting LLMs with existing SE techniques can significantly boost its dependability：用现有 SE 技术增强 LLM 的可靠性。",
   "“even the common ones”说明：即使用 LLM 单独解决常见编码任务也 not effective，常见任务并不等于可以免验证。"
  ],
  "explain": "这四条正是 p95 的 Advice：LLM 能做常见任务但会编造，所以不能单用、只在常见任务用、必须验证、并用 SE 技术增强。“even the common ones”是反直觉点：课件明确说单独用 LLM 解决常见任务也 not effective，因此“常见”不等于“可免验证”。只答 LLM 能力而不落到四条建议，会丢掉这道题的评分点。",
  "tags": [
   "Findings",
   "Advice"
  ],
  "refs": "notes/04 §2.8；40-LLM p95"
 },
 {
  "id": "lh-009",
  "topic": "llm",
  "type": "single",
  "difficulty": 1,
  "stem": "关于 LLM 的能力边界，下列哪一组判断与课件一致？",
  "options": [
   "能推断程序意图；不能可靠判断程序是否正确，也说不出 actual output 与 expected output",
   "既能推断程序意图，也能可靠判断程序是否正确",
   "不能推断程序意图；能可靠判断程序是否正确",
   "既不能推断程序意图，也不能生成任何代码"
  ],
  "answer": [
   0
  ],
  "explain": "课件把推断意图列为 LLM 强项（p30/p36/p52），同时明确它不能可靠判断正确性、给不出 actual/expected output。把两者都说成强项或都说成弱项都不符合；说它连代码都不能生成，与 RQ-1 的代码生成结果矛盾。",
  "tags": [
   "intention inference",
   "oracle"
  ],
  "refs": "notes/04 §2.2、§2.9"
 },
 {
  "id": "lh-010",
  "topic": "llm",
  "type": "short",
  "difficulty": 3,
  "stem": "比较 Strategy 1（任务变换）与 Strategy 2（知识注入）：各自的核心做法、一个课件实例、主要代价，并说明为什么真实系统常把两者组合使用。",
  "answer": [
   "Strategy 1 改任务形状：把 t 变换为 LLM 擅长的 t1、t2…，再用 SE 合成器把子结果合成为 t 的答案；实例是 Differential Prompting（推断意图 + 生成 reference + differential testing）。",
   "Strategy 2 改知识供给：用 fine-tuning、context in prompts、prompt chaining with feedback、RAG、TTT 把缺失知识注入模型或上下文。",
   "Strategy 1 的代价在 SE 侧：要额外设计变换与合成器，且依赖存在相似代码；reference 自身可能有 bug，会引入 false positive。",
   "Strategy 2 的代价在知识/反馈侧：fine-tuning 需数据与算力，context 受窗口限制，prompt chaining 增加 token 与延迟且必须有停止条件，RAG 受检索质量限制。",
   "两者并不互斥：Differential Prompting 既是 Strategy 1 的任务变换，又用多轮反馈做 Strategy 2 的 prompt chaining，因此真实系统通常组合使用。"
  ],
  "explain": "Strategy 1 把任务改造成 LLM 擅长的子任务，靠 SE 合成器保可靠性；Differential Prompting 是典型：先推断意图、再生成 reference、最后差分，因此它同时用到任务变换与多轮反馈。Strategy 2 则从知识侧补给，代价分别是数据/算力、context 窗口、token 与延迟、检索质量。两者互补而非互斥，所以真实系统常组合使用；只比较定义不比较代价，论述会显得空。",
  "tags": [
   "Strategy 1",
   "Strategy 2"
  ],
  "refs": "notes/04 §2.5"
 },
 {
  "id": "lh-011",
  "topic": "llm",
  "type": "multi",
  "difficulty": 3,
  "stem": "关于 Differential Prompting 中的 reference version 与 expected output，下列哪些说法正确？",
  "options": [
   "多个 reference 的一致输出只是 likely to be correct，不是保证",
   "只要 reference 由 LLM 生成，它的输出就可以当作测试 oracle",
   "单个 reference 也可能有 bug，因此不能把它的输出直接当成正确输出",
   "在正确程序上找不到 failing test（No Soln 高）通常是坏事，说明方法失效",
   "LLM 推断程序意图的成功率较高，但仍存在长尾：课件中 30/40 题 10 次全对，另有少数题只有 10%–30%"
  ],
  "answer": [
   0,
   2,
   4
  ],
  "explain": "意图推断 30/40 题 10 次全对、少数题只有 10%–30%，对应 p52 的长尾。单个 reference 可能有 bug（mr1、mr2 各自有 bug），多个 reference 的一致输出也只是 likely to be correct，因此不能把 reference 输出直接当 oracle。在正确程序上找不到 failing test 说明不误报，p51 的 97% No Soln 是好现象，不是失效。",
  "tags": [
   "differential prompting",
   "reference",
   "oracle"
  ],
  "refs": "notes/04 §2.9"
 },
 {
  "id": "lh-012",
  "topic": "llm",
  "type": "short",
  "difficulty": 2,
  "stem": "某 harness 用多轮 prompt 强化弱断言：每轮把测试失败信息回填给 LLM，让它改写断言。这属于 Strategy 2 的哪一种手段？为什么不能把它说成 fine-tuning？这种手段需要额外设计什么？",
  "answer": [
   "属于 prompt chaining (with additional feedback between prompts)：多轮 prompt，中间插入测试结果等反馈。",
   "不是 fine-tuning：fine-tuning 要更新模型权重、需要领域训练数据与算力；这里模型权重不变，改变的是每轮 context 中的反馈。",
   "需要设计停止条件（requirement-backed 检查通过、无可支持的强化、迭代/时间预算用尽），否则会死循环或过早停止。",
   "还要保证反馈质量：反馈若是“只拿到 pass/fail”或“日志墙”，agent 无法判断断言弱在哪，只会原地打转。",
   "代价是 token 与延迟随轮数上升，因此轮数/预算要受控。"
  ],
  "explain": "把测试失败信息回填到下一轮 prompt，改变的是 context 而不是权重，所以是 prompt chaining with feedback，不是 fine-tuning。它能起作用的前提是反馈有区分度：若只给 pass/fail 或日志墙，agent 看不出断言弱在哪，只会重复同一断言。轮数增加会线性抬高 token 与延迟，因此必须配停止条件，否则会死循环或过早停止。",
  "tags": [
   "prompt chaining",
   "Strategy 2",
   "fine-tuning"
  ],
  "refs": "notes/04 §2.5；41-Harness p97"
 },
 {
  "id": "lh-013",
  "topic": "harness",
  "type": "single",
  "difficulty": 1,
  "stem": "关于“Agent = LLM Model + Harness”及其四个核心要素，下列哪项最准确？",
  "options": [
   "Harness 可以替代后端模型的推理，因此模型弱一点也没关系",
   "Harness 是包住模型的 runtime engineering layer，把 stateless、unreliable 的模型变成 reliable、stateful、会用工具、能发现错误并自我修复的 agent；四要素是 Agent Loop、Context/Memory、Tool Interface、Control/Guard",
   "Harness 就是 test runner，只负责执行测试并返回 pass/fail",
   "Agent 本质上就是一个写得更长的 prompt，harness 只是 prompt 的模板库"
  ],
  "answer": [
   1
  ],
  "explain": "p13 把 harness 定义为 runtime engineering layer，把 stateless/unreliable 模型变成 reliable/stateful、会用工具、能发现错误并自我修复的 agent；四要素是 Agent Loop、Context/Memory、Tool Interface、Control/Guard。说 agent 只是一个 prompt、harness 只是 test runner，分别对应 p18 的两个 misconception；说 harness 能替代模型推理也不对，它只控制模型看到什么、能做什么。",
  "tags": [
   "Agent",
   "harness definition",
   "four elements"
  ],
  "refs": "notes/04 §3.1、§3.3；41-Harness p13、p18"
 },
 {
  "id": "lh-014",
  "topic": "harness",
  "type": "multi",
  "difficulty": 2,
  "stem": "下列“症状 → 应补的 harness 组件”配对中，哪些是正确的？",
  "options": [
   "agent 每次迭代都从头开始，忘记已读文件与 attempt count → State/Memory",
   "失败后无法 replay，也无法比较第一次与第二次尝试 → Logger",
   "agent 能随意修改 PUT 和无关文件，还能执行任意 shell → Controller",
   "agent 被几百行 build log 原样淹没，抓不到“断言只查存在”这个重点 → Observations",
   "agent 第一轮后就宣布完成，或反复重试同一个失败且没有停止条件 → Controller"
  ],
  "answer": [
   0,
   1,
   3,
   4
  ],
  "explain": "Controller 管循环与停止、State/Memory 管 compact working memory、Observations 把 raw output 转成 structured short conclusion、Logger 支持 replay 与 attempt 比较，这四组配对分别对应六组件职责。“agent 能随意修改 PUT 和无关文件，还能执行任意 shell → Controller”这一项的根因不在 Controller，而在 Actions 的有界动作集与 file scope、以及 Sandbox 的隔离；Controller 只决定再试或停止，不能单独阻止越权写文件。",
  "tags": [
   "components",
   "diagnosis"
  ],
  "refs": "notes/04 §3.4；41-Harness p20–p21、p39"
 },
 {
  "id": "lh-015",
  "topic": "harness",
  "type": "single",
  "difficulty": 1,
  "stem": "harness 的 logs 目录保留着上一轮尝试的完整轨迹、失败的 chain-of-thought 片段，以及一条自我反思笔记“上次只查了文件存在，应该查内容”。按 CoALA，这些内容主要属于哪类记忆？",
  "code": "logs/attempt-01.log\n  action: EDIT TestReportWriter.java\n  observation: PASS (file exists)\n  reflection: \"content was never checked; next time assert content\"",
  "options": [
   "Procedural memory",
   "Working memory",
   "Episodic memory",
   "Semantic memory"
  ],
  "answer": [
   2
  ],
  "explain": "Episodic memory 存 historical trajectories、logs、chain-of-thoughts 与 self-reflection notes，并且是 KV cache optimization 与 memory compression 的对象。Working memory 只是当前 decision cycle 的 scratchpad；Semantic 是 always-on 的持久事实/规则；Procedural 是按需加载的可执行 workflow。把日志归到 working 是常见陷阱。",
  "tags": [
   "CoALA",
   "episodic memory",
   "classification"
  ],
  "refs": "notes/04 §3.6；41-Harness p22–p23"
 },
 {
  "id": "lh-016",
  "topic": "harness",
  "type": "single",
  "difficulty": 2,
  "stem": "下面是仓库中的两个片段。按 CoALA 与 AGENTS.md/SKILL.md 的分工，哪项判断正确？",
  "code": "# AGENTS.md（节选）\n- Do not edit the PUT when the task is to strengthen a test.\n- Treat a test as strong only when a relevant incorrect behavior would cause it to fail.\n\n# skills/test-debugging/SKILL.md（节选）\n1. Read the failing test and the implementation.\n2. Identify the smallest reproducible check.\n3. Run the narrowest relevant test command.",
  "options": [
   "AGENTS.md 片段是 Semantic memory（durable policy，启动即加载）；SKILL.md 片段是 Procedural memory（可执行 workflow，按需加载）",
   "AGENTS.md 片段是 Procedural memory；SKILL.md 片段是 Semantic memory",
   "两者都是 Procedural memory，因为都以 .md 文件保存且都描述“怎么做”",
   "两者都是 Semantic memory，因为都写在仓库里、都属于长期知识"
  ],
  "answer": [
   0
  ],
  "explain": "判据不是“是不是 .md 文件”，而是内容与加载方式：AGENTS.md 存 durable rules（不得改 PUT、何为 strong test），always-on，启动加载，属 Semantic；SKILL.md 存可执行 workflow，progressively loaded、按需装载，属 Procedural。把两者都归为同一类、或把 AGENTS.md 与 SKILL.md 对调，都抹掉了 always-on 与 on-demand 的区别。",
  "tags": [
   "CoALA",
   "AGENTS.md",
   "SKILL.md",
   "classification"
  ],
  "refs": "notes/04 §3.6–§3.7；41-Harness p59–p62"
 },
 {
  "id": "lh-017",
  "topic": "harness",
  "type": "single",
  "difficulty": 1,
  "stem": "某 harness 给 backend LLM 的 prompt 只有一句“Fix everything.”，动作集还允许任意 shell 与任意文件写入。按课件的 desirable/undesirable 行为与 bounded actions，最应优先修的是：",
  "options": [
   "换一个更大的模型，因为问题主要出在模型能力不足",
   "把完整 build log 全部塞进 prompt，让模型自己从日志里判断下一步",
   "把 prompt 补成含 allowed files、current issue、attempt count、return one allowed action，并把 Actions 限制为 read/search/edit/run tests 等相关动作",
   "允许 agent 直接修改 PUT，只要最后测试通过即可"
  ],
  "answer": [
   2
  ],
  "explain": "p54 的 desirable 是 limits the agent to relevant files、returns a compact failure summary、records every action、suggests the next allowed step、prompt with clear instructions。“Fix everything.”一次犯满无 scope、无 current issue、无 attempt count、无 next-step 约束四条。正确修法是补全 prompt 并把 Actions 限制到相关动作（必要时用 Sandbox 隔离），而不是换模型、制造日志墙或放开 PUT；后三者分别误解了问题所在、违反 compact summary、违反 scope boundaries。",
  "tags": [
   "desirable",
   "undesirable",
   "prompt"
  ],
  "refs": "notes/04 §3.8；41-Harness p54"
 },
 {
  "id": "lh-018",
  "topic": "harness",
  "type": "single",
  "difficulty": 3,
  "stem": "关于 Loop / Graph / Harness Engineering 三层对比表中的 “What it does not mandate”，下列哪项正确？",
  "options": [
   "Harness Engineering 要求 agent 必须反复推理，否则不算 harness",
   "Graph Engineering 必须使用 LangGraph 一类图框架，否则不能算 graph engineering",
   "Harness Engineering 不要求 agent 反复推理，classical test harness 可以 one-shot；Loop Engineering 不要求图框架，一个 while 循环可能就够；Graph Engineering 不自动提供好的 feedback、validation 或 safety",
   "Loop Engineering 必须把流程建模成图，否则无法描述 iteration"
  ],
  "answer": [
   2
  ],
  "explain": "p97 表的三条 not mandate 分别是：harness 不要求 repeated agent reasoning；loop 不要求 graph framework；graph 不自动提供 feedback/validation/safety，这些要另行工程化。说 graph 必须用 LangGraph、说 harness 必须反复推理、说 loop 必须建模成图，分别与这三条冲突或把 loop 与 graph 混为一谈。",
  "tags": [
   "three layers",
   "not mandate"
  ],
  "refs": "notes/04 §3.9；41-Harness p97"
 },
 {
  "id": "lh-019",
  "topic": "harness",
  "type": "multi",
  "difficulty": 3,
  "stem": "把三层工程与它们的 scope / typical failure 配对，下列哪些正确？",
  "options": [
   "Harness Engineering 的典型失败是“分支多但状态不清”，因为它负责所有 routing",
   "Harness Engineering 的 scope 是 environment、tools、permissions、prompts、actions、observations、state、validation、logging、evaluation、sandboxing",
   "Loop Engineering 是 harness 中专注 iteration 与 feedback 的一部分；其典型失败是 agent 重复同一错误、死循环或过早停止",
   "Graph Engineering 的 scope 是整个 environment 与 sandbox，因此 graph 一旦画好就自动获得 validation 与 safety",
   "Graph Engineering 是把 workflow 建模成图（节点操作 context、边控制 routing）的编排技术；其典型失败是分支多但状态不清、转移差或失败路径未处理"
  ],
  "answer": [
   1,
   2,
   4
  ],
  "explain": "Harness 的 scope 是 environment/tools/permissions/prompts/actions/observations/state/validation/logging/evaluation/sandboxing；loop 是 harness 中专注 iteration/feedback 的部分，典型失败是重复同一错误、死循环或过早停止；graph 用 nodes 操作 context、edges 控制 routing，典型失败是分支多但状态不清、转移差、失败路径未处理。把 graph 的 scope 夸成整个 environment 并声称自动获得 validation/safety，违反 not mandate；把“分支多但状态不清”安到 harness 上则串了典型失败。",
  "tags": [
   "three layers",
   "scope",
   "typical failure"
  ],
  "refs": "notes/04 §3.9；41-Harness p97"
 },
 {
  "id": "lh-020",
  "topic": "harness",
  "type": "short",
  "difficulty": 3,
  "stem": "用一张表或分点对比 Harness Engineering、Loop Engineering、Graph Engineering：各自 objective、scope、what it adds、what it does not mandate、typical failure，并说明三者关系。",
  "answer": [
   "Harness Engineering：objective 是让 agent safe、reliable、observable、effective；scope 是 environment/tools/permissions/prompts/actions/observations/state/validation/logging/evaluation/sandboxing；它让模型行为 executable、constrained、measurable、recoverable；不要求 agent 反复推理，classical test harness 可以 one-shot。",
   "Loop Engineering：objective 是用 iteration 与 feedback 改善下一次尝试；scope 是 harness 中专注 iteration/feedback 的部分；它把 one-shot action 变成 adaptive process；不要求图框架，简单 while 循环可能就够。",
   "Graph Engineering：objective 是用图建模 workflow（类似 UML activity diagram，nodes 操作 context、edges 控制 routing）；它让 branching、persistence、recovery、long workflows 显式化；不自动提供 feedback/validation/safety。",
   "典型失败：Harness 是工具有但观察差、权限不安全、验证弱、无有用状态；Loop 是重复同一错误、死循环、过早停止；Graph 是分支多但状态不清、转移差、失败路径未处理。",
   "三者关系：not disjoint，只是 focus 不同；harness 是 framework，loop 是其中一部分，graph 是一种 orchestration technique；术语没有 universal standardized definition。"
  ],
  "explain": "三者的差别不在“谁更高级”，而在关注点：harness 管整个运行环境与约束，loop 只管把一次尝试变成下一次更好的尝试，graph 只管把分支、恢复与长流程显式化。三条 not mandate 是最容易答错的：harness 不要求反复推理、loop 不要求图框架、graph 不自动带来 feedback/validation/safety。三者 not disjoint，且术语无普适标准定义，所以答题要按 objective/scope/what it adds/not mandate/typical failure 五列逐项对齐。",
  "tags": [
   "three layers"
  ],
  "refs": "notes/04 §3.9；41-Harness p97"
 },
 {
  "id": "lh-021",
  "topic": "harness",
  "type": "single",
  "difficulty": 2,
  "stem": "某 harness 用 output_guardrail 检查 agent 的最终回复：如果断言仍然只检查文件存在，却声称“已强化完成”，guardrail 返回 tripwire_triggered=True。接下来按课件应发生什么？",
  "options": [
   "SDK 忽略该 guardrail，因为 output_guardrail 只校验用户输入",
   "SDK 抛出 OutputGuardrailTripwireTriggered，停止执行，而不是让 agent 继续声称成功",
   "SDK 把 tripwire 转成一条普通日志后继续执行，guardrail 只做记录",
   "SDK 自动修改断言并重新运行测试，guardrail 本身就是修复器"
  ],
  "answer": [
   1
  ],
  "explain": "Tripwire 的语义就是 guardrail 返回 tripwire_triggered=True 后 SDK 抛出对应异常并停止执行；output_guardrail 在 agent 输出最终回应时做 post-check，防止未达标准却声称成功。把它说成只校验用户输入（那是 input_guardrail）、说成自动修复器、或说成只记日志，都违背 tripwire 的作用。",
  "tags": [
   "SDK",
   "guardrail",
   "tripwire"
  ],
  "refs": "notes/04 §3.10；41-Harness p31–p33"
 },
 {
  "id": "lh-022",
  "topic": "harness",
  "type": "single",
  "difficulty": 2,
  "stem": "Cordis 中，一个 plugin 从加载到卸载的 Fiber 生命周期顺序，以及 disposers 的作用，哪项正确？",
  "options": [
   "Pending → Loading → (Active | Failed) → Unloading → Disposed；disposers 是插件运行期注册的 cleanup functions，卸载时回滚该插件产生的 effects 与 co-effects",
   "Loading → Pending → Active → Disposed → Unloading；disposers 只删除日志文件",
   "Active → Pending → Loading → Disposed；disposers 是插件的权限白名单",
   "Pending → Active → Loading → Unloading → Failed；disposers 用来声明插件依赖"
  ],
  "answer": [
   0
  ],
  "explain": "p79 给出的顺序是 Pending → Loading → (Active | Failed) → Unloading → Disposed；disposers 是运行期注册的 cleanup functions（revertible effects），卸载时回滚该 plugin 引起的 effects 与 co-effects。打乱生命周期、把 disposers 说成依赖声明（依赖由 inject 声明）或权限白名单，都不正确。",
  "tags": [
   "Cordis",
   "Fiber",
   "disposers"
  ],
  "refs": "notes/04 §3.11；41-Harness p79"
 },
 {
  "id": "lh-023",
  "topic": "harness",
  "type": "short",
  "difficulty": 2,
  "stem": "列出 CoALA 的四类记忆，各给一个典型载体，并说明哪一类 always-on、哪一类按需加载。",
  "answer": [
   "Working memory：当前 decision cycle 的 scratchpad，载体是当前 prompt + state（含 latest observation、next action、RAG 检索到的 context），短期。",
   "Semantic memory：durable facts/concepts/domain rules，载体是 README.md、CLAUDE.md、AGENTS.md、knowledge base、RAG；always-on long-term，启动即加载。",
   "Procedural memory：workflow、executable skills、tool usage rules、guardrails、templates，载体是 SKILL.md；长期但 progressively loaded、按需加载。",
   "Episodic memory：historical trajectories、logs、chain-of-thoughts、self-reflection notes；长期且需持续更新，是 KV cache optimization 与 memory compression 的对象。",
   "判据：semantic 与 procedural 都是长期，但前者 always-on、后者 on-demand；working 只限当前 cycle；episodic 是“发生过什么”的记录。"
  ],
  "explain": "四类的判据是“是否 always-on + 生命周期 + 载体”：semantic 是启动即加载的持久事实/规则，procedural 是按需加载的可执行 workflow，working 只限当前 decision cycle，episodic 是历史轨迹与反思。AGENTS.md 属 semantic、SKILL.md 属 procedural，这是最容易对调的一对；日志属 episodic 而非 working。episodic 还是 KV cache 优化与 memory compression 的对象，答到这点能说明你知道它为何需要压缩。",
  "tags": [
   "CoALA",
   "memory"
  ],
  "refs": "notes/04 §3.6；41-Harness p22–p24"
 },
 {
  "id": "lh-024",
  "topic": "harness",
  "type": "short",
  "difficulty": 2,
  "stem": "ReportWriter 的测试只断言 Files.exists(tempFile)。请说明：设计一个 agent harness 强化该断言时，Observations 与 Logger 各自应做什么、不该做什么；并给出一个判断“强化成功”的可靠判据。",
  "answer": [
   "Observations 应把 raw output 转成结构化短结论（Status / Summary / Next step），例如 FAILURE — the test checked only file existence, not content — strengthen the content assertion。",
   "Observations 不应把几百行 build log 或完整 stack trace 原样塞进 prompt；只给 pass/fail 也不够，因为 passing test 可能掩盖 bad patch。",
   "Logger 应记录每个 action、每个 observation、timestamp 与 attempt number，支持 replay 与失败归因；日志是给 replay/debug 用，不直接作为 backend LLM 的推理 context。",
   "Logger 不应漏记 attempt number，否则无法比较第一次与第二次尝试、无法解释失败。",
   "可靠判据：强化后的断言在 correct PUT 上通过、在注入了相关 bug 的 PUT 上失败（a relevant incorrect behavior would cause it to fail），而不是只看测试是否通过。"
  ],
  "explain": "Observations 的职责是把 raw output 压成 Status/Summary/Next step，让 agent 知道“弱在哪、下一步做什么”；只给 pass/fail 会让 passing test 掩盖 bad patch，倾倒日志则让模型失焦。Logger 的职责是记录 action/observation/timestamp/attempt 供 replay 与归因，日志本身不直接进推理 context，漏记 attempt 就无法比较两次尝试。判断强化成功不能只看测试通过，而要看相关错误行为是否会让新断言失败（correct PUT 过、注入相关 bug 的 PUT 挂）。",
  "tags": [
   "components",
   "observations",
   "logger",
   "evaluation"
  ],
  "refs": "notes/04 §3.4、§3.8、§4.1"
 }
];
