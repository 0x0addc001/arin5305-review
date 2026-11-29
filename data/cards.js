window.CARDS = [
 {
  "id": "c-001",
  "topic": "concepts",
  "front": "Fault、Error、Failure 三者的定义与因果链是什么？Testing 与 Debugging 的方向有何不同？",
  "back": "· Fault：代码中的静态缺陷（写错了），如把比较写成赋值\n· Error：fault 被执行后产生的不正确内部状态（跑偏了）\n· Failure：错误状态传播到输出、违反规格的可见行为（露馅了）\n· 链：fault →(执行) error →(传播) failure；fault 不一定导致 failure（可能不可达或被抵消）\n· Testing 从规格出发找输入使其 fail；Debugging 从 failure 出发回溯 fault",
  "hint": "先分清“写错、状态错、输出错”三层，再看两个活动的起点。",
  "refs": "速查表 §1"
 },
 {
  "id": "c-002",
  "topic": "concepts",
  "front": "RIP 模型的三条件是什么？为什么说三者是蕴含关系而不是等价关系？",
  "back": "· R Reachability：含 fault 的语句必须被执行到\n· I Infection：执行后内部状态必须变错（产生 error）\n· P Propagation：错误状态必须传播到输出（产生 failure）\n· reach ≠ infect：x=2 时 x+x 与 x*x 都得 4；infect ≠ propagate：错误状态可能被后续语句覆盖或抵消\n· 写完整 state 必须含 PC，如 (x=[2,7,0], count=0, i=1, PC=if)",
  "hint": "三条件按“走到、变错、传出去”顺序记，别忘程序计数器。",
  "refs": "速查表 §1"
 },
 {
  "id": "c-003",
  "topic": "concepts",
  "front": "Test oracle 是什么？没有 oracle 的测试能发现哪类问题、不能发现哪类？",
  "back": "· Oracle：判定某次执行结果是否符合预期的机制，来源有规格、断言、内建契约、回归对比、变异生成\n· 无 oracle 时只能靠 crash/异常 判错，发现不了“不崩溃但结果错”的 bug\n· 弱 oracle 会让错误实现也通过（assertNotNull 几乎恒真）\n· 强弱次序：规格 > 回归对比（会固化当前行为）> 通用契约（Randoop 仅 5 条）",
  "hint": "没有 oracle 就只能看程序有没有炸。",
  "refs": "速查表 §1、§5"
 },
 {
  "id": "c-004",
  "topic": "concepts",
  "front": "Static analysis 与 Dynamic analysis 的分界是什么？各自强项与代价？",
  "back": "· Static：不执行程序做验证，如代码审查、SpotBugs、抽象解释、指针分析\n· Dynamic：用真实输入执行程序，如单元测试、随机测试、符号执行\n· Static 能覆盖所有路径但误报高，经验上最多抓 5–10% 的质量问题\n· Dynamic 结果可信但只覆盖走过的路径；二者互补",
  "hint": "关键区别只有一个：程序有没有真的跑起来。",
  "refs": "速查表 §1"
 },
 {
  "id": "c-005",
  "topic": "graph",
  "front": "NC 与 EC 的 TR 分别是什么？为什么 EC 的 TR 写成 length up to 1 而不是 exactly 1？",
  "back": "· NC：TR 含每个可达节点；覆盖率 = 已覆盖节点数 / 可达节点数\n· EC：TR 含每条 length ≤ 1 的可达 path，即每条可达边；单节点图退化为 {[n]}\n· 若写成 exactly length 1，单节点无边图的 TR 为空 ⇒ EC 不再 subsumes NC\n· NC 100% 仍可能漏边：if-else 两条 subpath 汇到同一节点时，走一条就覆盖了所有节点\n· 不可达节点/边不计入 TR",
  "hint": "up to 是为了让退化图（只有一个节点）也能被 EC 覆盖。",
  "refs": "速查表 §2、notes/01 §3.2"
 },
 {
  "id": "c-006",
  "topic": "graph",
  "front": "EPC 的 TR 如何构造？0..6 例图的 EPC 有多少条 TR？",
  "back": "· TR = 所有长度 ≤2 的可达 path [u,v,w]：对每条边 (u,v)，把 v 的每个后继 w 拼上\n· v 无后继时不产生长度 2 的 path，此时 (u,v) 自身作为 length 1 的 TR\n· 用 up to 2 而不是 exactly 2，是为“只有一条边”的图保留退化情形，否则 EPC 不 subsumes EC\n· 0..6 例图：EC 9 条、EPC 11 条 TR\n· 例：[0,1,2]、[0,2,3]、[2,4,5]、[5,4,5] 都是 EPC 的 TR",
  "hint": "每条边的终点若还有后继，就要再多拼一个节点。",
  "refs": "速查表 §2、notes/01 §3.2"
 },
 {
  "id": "c-007",
  "topic": "graph",
  "front": "CPC 要求覆盖什么？为什么它不可行？它被什么准则取代？",
  "back": "· CPC：TR 含图中所有完整 path（从 N0 到 Nf）\n· 图中有循环 ⇒ path 无限 ⇒ TR 是无限集，无法满足\n· 历史替代：1970s 每 cycle 一次 → 1980s 每 loop 恰好一次 → 1990s 每 loop 0/1/多次 → 2000s prime path\n· SPC 由测试者给定一组 path，主观且不可复现，也不是好答案",
  "hint": "循环让“所有路径”变成无限集合。",
  "refs": "速查表 §2、notes/01 §3.1–3.2"
 },
 {
  "id": "c-008",
  "topic": "graph",
  "front": "PPC 的 TR 是什么？它 subsumes 哪些准则？为什么说它“有限且优雅”？",
  "back": "· TR 含每条 prime path，要求每条至少被 tour 一次\n· tour：测试路径 p 含子路径 d（允许绕循环 sidetrip）即 p tours d\n· 有限：prime path 数量有限；同时要求循环被执行（tour 含循环的 prime）与被跳过（含不进循环的 prime）\n· subsumes NC、EC、EPC：tour 一条 prime 就自动 tour 了它的所有 subpath\n· 0..6 例图：38 条 simple path → 9 条 prime path",
  "hint": "有限来自“素路径”的极大性，优雅来自“自动包含 NC/EC/EPC”。",
  "refs": "速查表 §2、notes/01 §3.2、13-p54"
 },
 {
  "id": "c-009",
  "topic": "graph",
  "front": "Simple path 与 Prime path 的定义差别是什么？[4,5,4] 和 [2,4,5] 哪个是 prime？",
  "back": "· Simple：节点不重复，唯一例外是首尾节点可相同（loop 本身是 simple）；单节点 [0] 也是 simple\n· Prime：simple 且不是任何其它 simple path 的 proper subpath（左边扩展也算）\n· [4,5,4] 是 prime：首尾相同且左右都接不上\n· [2,4,5] 不是 prime：右边虽接不上（!），但它是 [0,2,4,5] 的 proper subpath\n· 易错：! 终止 ≠ prime，必须做 proper-subpath 过滤",
  "hint": "先判 simple，再问能不能在左边或右边接上节点。",
  "refs": "速查表 §2、notes/01 §3.3"
 },
 {
  "id": "c-010",
  "topic": "graph",
  "front": "按长度分层枚举 prime path 的算法步骤是什么？! 与 * 各代表什么？",
  "back": "· Len 0：每个节点 [n]；Len k → k+1：取末节点 v，对每个后继 s，若 s 不在 path 中则扩展成 P+[s]\n· ! = 终止：末节点无后继，或所有后继都已在 path 中（右极大）\n· * = 成环：首尾相同，不再扩展\n· 过滤：只保留 !/* 中不是任何更长 !/* path 的 proper subpath 者\n· 校验：0..6 图 Len0–4 共 38 条 simple path，过滤后 9 条 prime path",
  "hint": "标记只是候选，最后一步的 proper-subpath 过滤最容易漏。",
  "refs": "速查表 §2.1、notes/01 §3.4"
 },
 {
  "id": "c-011",
  "topic": "graph",
  "front": "图覆盖的 subsumption 链怎么写？哪些反方向不成立、反例是什么？",
  "back": "· CPC ⊒ PPC ⊒ EPC ⊒ EC ⊒ NC（⊒ 左边更强）\n· 数据流链：ADUP ⊒ AUC ⊒ ADC；与图覆盖链不可跨组比较\n· 反例：EC 不 subsumes EPC（100% EC 仍漏 [5,4,5]）；NC 不 subsumes EC（漏边）；EPC 不 subsumes PPC（需长度 3 的 [0,1,3,0]）\n· 易错：EC 的 TR 必须含孤立节点，否则 EC 不 subsumes NC\n· subsumption 只保证覆盖关系，不保证检错能力",
  "hint": "箭头一律从强指向弱，别把方向画反。",
  "refs": "速查表 §2.3、notes/01 §3.5"
 },
 {
  "id": "c-012",
  "topic": "dataflow",
  "front": "def、use、def-clear path、du-path 分别怎么定义？哪些 def/use 组合不算 DU pair？",
  "back": "· def(n,v)：节点 n 给 v 赋值；use(n,v)：节点 n 读 v，分 p-use（谓词中）与 c-use（计算中）\n· def-clear path：从 def 到 use 的路径上不重新定义 v\n· du-path：从某 def 到某 use 的 simple 且 def-clear 的路径；du(ni,nj,v) 是其集合\n· 不算 DU pair：作用域不同、图上无 path、同节点内 def 在 use 之前\n· 同节点内 def 在 use 之后且在循环中（sum += a[i]）则算",
  "hint": "du-path 同时要求两个条件：simple 与 def-clear。",
  "refs": "速查表 §3、notes/01 §4.1–4.4"
 },
 {
  "id": "c-013",
  "topic": "dataflow",
  "front": "ADC（All-defs）的 TR 怎么取？它是否要求覆盖每个 use？",
  "back": "· 对每个 def，至少有一条 du-path 从它出发到达某个 use\n· 不要求覆盖每个 use —— 那是 AUC 的要求，这是最常见的错误\n· TR 数 = def 的个数；变量有 2 个 def 时 ADC 就有 2 条 TR\n· X 例：def(2) 只需 [2,3,4] 或 [2,3,5] 或 [2,3,4,5] 任一条\n· 口诀：每个 def 至少出门一次",
  "hint": "All-defs 只看 def 有没有“出门”，不看到达了哪个 use。",
  "refs": "速查表 §3、notes/01 §4.5"
 },
 {
  "id": "c-014",
  "topic": "dataflow",
  "front": "AUC 的 TR 怎么数？X 例子中为何 AUC 是 2 条而 ADUP 是 3 条？",
  "back": "· 对每个 (def, use) 对，至少一条 du-path\n· X 例：du(2,4,X)={[2,3,4]}，du(2,5,X)={[2,3,5], [2,3,4,5]}\n· AUC TR=2：{[2,3,4], [2,3,5]}；一条 [2,3,4,5] 可同时 tour 两个 pair\n· ADUP TR=3：三条都要走，因为 du(2,5,X) 内有两条 du-path\n· 口诀：AUC 是每个 def 到每个 use 各搭一次线",
  "hint": "数量差来自 du(2,5,X) 里到底有几条 du-path。",
  "refs": "速查表 §3、notes/01 §4.5"
 },
 {
  "id": "c-015",
  "topic": "dataflow",
  "front": "ADUP 要求什么？它与 AUC、ADC 的强弱与 TR 数量关系如何？",
  "back": "· 对每个 du(ni,nj,v)，覆盖其中全部 du-path\n· 最强数据流准则：TR 数 = 所有 du-path 的条数\n· 本例 ADUP=3 > AUC=2 > ADC=1，且 ADUP ⊒ AUC ⊒ ADC\n· 若某条 du-path 不可行，则该 TR 不可满足（infeasible），答题要说明原因\n· 口诀：全部路径都走",
  "hint": "All-du-paths 的“all”落在路径上，不是落在 def/use 对上。",
  "refs": "速查表 §3、notes/01 §4.5"
 },
 {
  "id": "c-016",
  "topic": "instrumentation",
  "front": "node/statement 覆盖如何插桩？跑完测试后如何判定哪些节点未覆盖？",
  "back": "· 每个节点给唯一 id，建 nodeCover[N+1]\n· 在每个节点入口插入 nodeCover[i]++\n· 每个测试后保存并跨测试累积（只测一个用例不算），最后 dump\n· nodeCover[i]==0 的 i 即未覆盖节点\n· 计数数组可退化为 boolean；插桩不得改变程序行为，只可影响 timing",
  "hint": "核心是一个以节点 id 为下标的计数器，跨测试累积。",
  "refs": "速查表 §4、notes/01 §5.2"
 },
 {
  "id": "c-017",
  "topic": "instrumentation",
  "front": "edge 覆盖如何插桩？为什么 100% node 覆盖的测试集可能一条边都没走对？",
  "back": "· 每条边一个 id，建 edgeCover[M+1]，在该边源节点之后、目标节点之前插 edgeCover[e]++\n· edgeCover[e]==0 即未覆盖边；同样可退化为 boolean\n· 节点覆盖不蕴含边覆盖：if-else 两条分支边汇到同一节点时，只走一条也能覆盖所有节点\n· 分支覆盖 = 覆盖每条边（if 的两条出边）\n· 条件覆盖 = 每个原子谓词的真/假都取到",
  "hint": "节点是“点”，边是“转移”，走遍点不代表走遍转移。",
  "refs": "速查表 §4、notes/01 §5.3"
 },
 {
  "id": "c-018",
  "topic": "instrumentation",
  "front": "all-uses 覆盖的插桩要维护哪两个结构？它对应哪个准则、为什么测不了 ADUP？",
  "back": "· defCover[v]：每个变量当前生效的 def 位置，在 def 处更新\n· useCover[use_node][v][defCover[v]]++：在每个 use 处按（use 位置, 变量, def 位置）三元组计数\n· 对应 AUC：某 (def,use) 对的所有计数为 0 即未覆盖\n· 测不了 ADUP：它只记哪个 def 到了哪个 use，不记走的是哪条 du-path\n· 可只对关心的变量插桩，但每个涉及的变量都要维护 defCover",
  "hint": "要判“哪条 du-path”，还得额外记录路径标识。",
  "refs": "速查表 §4、notes/01 §5.4"
 },
 {
  "id": "c-019",
  "topic": "junit",
  "front": "@BeforeEach 与 @BeforeAll 的区别是什么？@BeforeAll 有什么硬性要求？",
  "back": "· @BeforeEach/@AfterEach：每个 @Test 前后各跑一次（测试夹具 fixture），保证测试独立\n· @BeforeAll/@AfterAll：整个测试类只跑一次，方法必须 static\n· 执行序：setUp → test1 → tearDown → setUp → test2 → tearDown\n· 其它常用：@Test、@Disabled、@DisplayName、@Nested、@Tag、@ParameterizedTest + @ValueSource/@CsvSource\n· JUnit 不保证测试方法执行顺序，不要写相互依赖的测试",
  "hint": "一个按“每个测试”跑，一个按“整个类”跑。",
  "refs": "速查表 §5、notes/02 §2.2"
 },
 {
  "id": "c-020",
  "topic": "junit",
  "front": "判断断言强弱的操作判据是什么？各举一个弱断言与强断言的例子。",
  "back": "· 判据：是否存在一个合理但错误的实现能通过该断言？能通过 ⇒ 弱\n· 弱例：assertNotNull(result)；assertEquals(0, foo(-1158, 0))（结果恒为 0）\n· 强例：assertEquals(5, maxSublistSum(new int[]{4,-5,2,1,-1,3}))\n· 后果：弱断言对 mutant 也通过 ⇒ 无检错力，mutation score 上不去\n· 浮点比较必须带 tolerance；assertAll 才能一次报多个失败",
  "hint": "想象一个“错得合理”的实现，看它能不能混过去。",
  "refs": "速查表 §5、notes/02 §2.4"
 },
 {
  "id": "c-021",
  "topic": "junit",
  "front": "单元测试里 oracle 从哪来？“代码被执行到”为什么不等于“bug 被检出”？",
  "back": "· Oracle 来源：规格/预期值、断言、异常类型（assertThrows）、内建契约、回归对比\n· 异常也是 oracle：assertThrows 可检查异常类型与消息\n· reachability ≠ observability：buggy 行被执行到时只有约 40% 的 bug 被检出\n· 原因：断言太弱，或路径上变量值不对，错误没有传播成可见失败\n· 数据：146 个 bug 靠断言发现、109 个靠异常、56 个两者皆可",
  "hint": "走到 bug 行只满足 RIP 的 R，还差 I 和 P。",
  "refs": "速查表 §5、notes/02 §2.4"
 },
 {
  "id": "c-022",
  "topic": "randoop",
  "front": "Randoop 的三个核心机制分别解决什么问题？",
  "back": "· 增量构造：把已成功执行的方法调用序列当积木，扩展出新序列 ⇒ 提高输入合法性\n· 契约做 oracle：用 5 条内建通用契约自动判错 ⇒ 弥补没有规格\n· 丢弃无用输入：抛异常的（违反前置条件/非法）与和已有对象 equals 的（冗余）都剪掉 ⇒ 缩小输入空间\n· 效果：比纯随机覆盖增长快、非法输入少，但仍不是 coverage-driven\n· 纯随机：从输入池随机取 term 随机组合，覆盖慢、冗余多",
  "hint": "三件事对应“怎么造、怎么判、怎么剪”。",
  "refs": "速查表 §6、notes/02 §4.2"
 },
 {
  "id": "c-023",
  "topic": "randoop",
  "front": "Randoop 的 5 条内建契约分别是什么？各自检查哪些性质？",
  "back": "· equals：自反、对称、传递、o.equals(null)=false、不抛异常\n· hashCode：equals 相等则 hashCode 相等、不抛异常\n· toString：不返回 null、不抛异常\n· clone：不抛异常（含 CloneNotSupportedException）\n· compareTo：自反、反对称、传递、与 equals 一致、不抛异常；口诀“等哈串克比”",
  "hint": "五个方法名本身就是答案，且都是不需规格的 generic oracle。",
  "refs": "速查表 §6、notes/02 §4.3"
 },
 {
  "id": "c-024",
  "topic": "randoop",
  "front": "Randoop 的四条主要局限是什么？它在 .NET 上的工业数据是多少？",
  "back": "· 只有 5 条通用契约 ⇒ 抓不到“结果错但不违反契约”的 bug\n· spurious failure：不了解隐式前置条件 ⇒ 假阳性\n· reactive/GUI 程序覆盖率低（常低于 50%），非 coverage-driven，覆盖易饱和\n· 生成的回归测试会固化当前行为，需人工筛选\n· .NET 数据：15 人工时 + 150 CPU 时 → 400 万条序列 → 30 个新 bug（约每 0.5 人工时 1 个）",
  "hint": "四条局限都指向同一件事：oracle 弱且不追覆盖。",
  "refs": "速查表 §6、notes/02 §4.5"
 },
 {
  "id": "c-025",
  "topic": "randoop",
  "front": "Randoop 的 spurious failure 是什么？根因与后果是什么？",
  "back": "· 定义：测试报告失败，但该调用其实是合法的，不是真 bug（假阳性）\n· 根因：Randoop 不知道代码里未写出的隐式前置条件（implicit preconditions）\n· 例：方法要求参数非空或有序，文档没写，Randoop 传入空值即“失败”\n· 后果：需要人工 triage；后续工作用推断前置条件给失败排序\n· 与漏报相对：spurious 是 false positive，契约太弱导致的是 false negative",
  "hint": "合法调用被误判为 bug，问题出在“没写出来的前提条件”。",
  "refs": "速查表 §6、notes/02 §4.5"
 },
 {
  "id": "c-026",
  "topic": "symbolic",
  "front": "符号状态由哪两部分组成？遇到 if 时路径条件 PC 如何更新？",
  "back": "· 符号状态 = ⟨变量 → 符号表达式, 路径条件 PC⟩\n· PC 是到达该点所需约束的合取（conjunction）\n· 走 true 分支：PC ∧ 谓词；走 false 分支：PC ∧ ¬谓词\n· 每条路径收集完整 PC → 约束求解 → 有解则生成具体输入，无解则该路径不可行（剪枝）\n· 完整状态要含 PC，不能只写变量值",
  "hint": "PC 永远是一个不断与上分支条件的合取式。",
  "refs": "速查表 §7、notes/02 §5.1"
 },
 {
  "id": "c-027",
  "topic": "symbolic",
  "front": "符号执行的四个主要挑战是什么？各自的应对方向？",
  "back": "· 路径爆炸：循环/深分支使路径指数增长 ⇒ 需 loop bound 或 invariant\n· 约束不可解：非线性、浮点、外部 API/库调用 ⇒ concretization 或建模\n· 别名与指针：赋值可能同时改多个名字 ⇒ 需内存模型\n· 环境交互：文件、时间、随机数 ⇒ 需 mock\n· 另有求解器超时/不终止问题 ⇒ 必须设 time budget",
  "hint": "四挑战记“路多、解不动、指针乱、环境外”。",
  "refs": "速查表 §7、notes/02 §5.3"
 },
 {
  "id": "c-028",
  "topic": "symbolic",
  "front": "foo 交换 x、y 三次后，assert 前的判定条件用符号值怎么写？为什么结论是 UNSAT？",
  "back": "· 设 x=a, y=b；进入 true 分支 PC = a>b\n· x=a+b；y=(a+b)-b=a；x=(a+b)-a=b ⇒ 最终 x=b, y=a\n· 判定条件是 x-y = b-a > 0，不是 a-b\n· 合取：a>b ∧ b-a>0 ⇒ 矛盾 ⇒ UNSAT ⇒ assert 不可达（死代码）\n· 教学含义：符号执行能证明“不存在”这类 bug，随机测试只能徒劳尝试",
  "hint": "三次交换后名字对调，减出来的符号要跟着换。",
  "refs": "速查表 §7、notes/02 §5.4"
 },
 {
  "id": "c-029",
  "topic": "symbolic",
  "front": "符号执行例子里 a=0, b=1 是能触发 assert 的输入吗？它到底说明什么？",
  "back": "· 不是：a=0, b=1 只是对单条约束 b-a>0 的 what-if 演示\n· 它不满足前缀 a>b（0>1 为假），根本到不了 assert\n· 真正结论：两条约束合取后 UNSAT，assert 不可达\n· 易错：只解后置条件就宣布“存在触发输入”，忽略前缀 PC\n· 答题必须写“完整 PC 合取后 UNSAT ⇒ infeasible path”",
  "hint": "单独一条约束有解，不代表整条路径有解。",
  "refs": "速查表 §7、notes/02 §5.4"
 },
 {
  "id": "c-030",
  "topic": "concolic",
  "front": "concolic 的 5 步循环是什么？",
  "back": "· 选具体输入 seed 真实执行，记录输出/异常\n· 同步收集符号路径条件 PC（按实际走的分支取真或取反）\n· 取反某个分支条件 ci，保留前缀 c1..c(i-1) ⇒ 目标 [C, ¬Pi]\n· 约束求解：非线性/外部调用用本次具体值代入，只解剩余（通常线性）部分\n· 新输入回到第 1 步，直到覆盖目标或时间预算耗尽",
  "hint": "具体执行提供可行性，符号条件提供下一步方向。",
  "refs": "速查表 §8、notes/02 §6.1"
 },
 {
  "id": "c-031",
  "topic": "concolic",
  "front": "concolic 应该取反 PC 里的哪个条件？为什么通常从最后一个分支往前取？",
  "back": "· 取反一个分支判定 Pi，保留其前缀 C，目标条件 = C ∧ ¬Pi\n· 从最后一个分支往前取：前缀最长、与当前执行共享最多，新输入最容易求解\n· 目的：走一条“共享长前缀、但在 Pi 处转向”的新路径\n· 若取反前缀中的条件，得到的是完全不同的路径，后面的具体值全部失效\n· 求解时前缀里的非线性子式用具体值代入（concretization）",
  "hint": "要改的是最后一个岔路口，不是更早的路。",
  "refs": "速查表 §8、notes/02 §6.1"
 },
 {
  "id": "c-032",
  "topic": "concolic",
  "front": "从 foo(15,10) 出发，concolic 取反哪个条件、得到什么新输入？为什么 X 可以保持 15？",
  "back": "· 具体执行：z=square(15)=225，225>100 真、10>20 假 ⇒ PC=[square(X)>100, ¬(Y>20)]\n· 取反最后一个：目标 = square(X)>100 ∧ Y>20\n· square(X)>100 是非线性，但本次 225>100 已为真 ⇒ 保留 X=15，只解线性 Y>20\n· 取最小整数 Y=21 ⇒ 新输入 foo(15,21)\n· 验证：225>100 且 21>20 ⇒ 触发 assert，两个测试就抓到 bug",
  "hint": "非线性部分已被具体执行证明为真，直接当常量用。",
  "refs": "速查表 §8、notes/02 §6.3"
 },
 {
  "id": "c-033",
  "topic": "concolic",
  "front": "concolic 的四条局限是什么？“只能发现已走路径附近的 bug”意味着什么？",
  "back": "· 不能证明不存在 bug：只覆盖走过的路径，未走路径它什么也没说\n· 依赖初始 seed 质量：坏 seed 使 PC 卡在接近但不触发处，需要 diversified seeds\n· 路径爆炸仍在；concretization 牺牲完备性，被具体化的自由度再也翻不出来\n· 求解器能力决定上限：非线性/浮点/字符串仍难，每步一次求解代价高\n· 对比：纯符号执行能证 UNSAT，concolic 不能",
  "hint": "它的完备性被“具体化”换成了可解性。",
  "refs": "速查表 §8、notes/02 §6.5"
 },
 {
  "id": "c-034",
  "topic": "evosuite",
  "front": "EvoSuite 的遗传算法 8 个步骤按顺序是什么？种群与交叉的默认值是多少？",
  "back": "· 初始化种群（默认 50 个 suite，每个约 40 条语句）并计算 fitness\n· 选择 selection（随机或覆盖率最高的两个）\n· 交叉 crossover：交换最后 n 个 test case，默认 rate 0.75\n· 变异 mutation：insert/remove/change，每个个体 1 次\n· 新 suite 覆盖率高于父代才保留，迭代到停止条件（时间/覆盖目标/代数上限）后选覆盖率最高的 suite 并插断言",
  "hint": "顺序是“初始化-评估-选择-交叉-变异-保留-迭代-收尾”。",
  "refs": "速查表 §9、notes/02 §7.2"
 },
 {
  "id": "c-035",
  "topic": "evosuite",
  "front": "EvoSuite 的 fitness 公式怎么写？各项含义与“越小越 fitter”的原因？",
  "back": "· f_B(T) = |F| - |F_T| + Σ d(b_k, T)\n· F 全部方法集合，F_T 被 T 覆盖的方法，B 分支集合，d 到分支的距离\n· 越小越 fitter：|F|-|F_T| 奖励多覆盖方法，Σd 奖励逼近未覆盖分支\n· 收尾选“覆盖率最高”的个体，不是单纯 fitness 最小\n· 易错：别把 fitness 记成越大越好",
  "hint": "两项：没覆盖的方法数 + 到每个分支的距离和。",
  "refs": "速查表 §9、notes/02 §7.3"
 },
 {
  "id": "c-036",
  "topic": "evosuite",
  "front": "距离函数 v(z) 与 d(b,T) 的三段取值是什么？1.82 与 0.273 怎么算出来？",
  "back": "· v(z)=z/(z+1) ∈ (0,1)；d(b,T)=v(d_min(b,T))\n· d=0 若分支已被覆盖；v(d_min) 若谓词被求值但未走出；1 若谓词从未执行\n· 分支内距离：x>10 的 true 分支，x=5 ⇒ 10-5+0.1=5.1\n· T(i=11,j=0,k=0)：0+0.91+0.91=1.82；S(i=10,j=10,k=10)：0.091×3=0.273\n· 结论：S 更 fitter——“全都差一点”优于“一个满分其余遥不可及”",
  "hint": "把每个分支的差距归一化后相加，越小越有梯度。",
  "refs": "速查表 §9、notes/02 §7.3"
 },
 {
  "id": "c-037",
  "topic": "evosuite",
  "front": "EvoSuite 如何自动生成断言？回归式与变异式各有什么风险？",
  "back": "· 回归式：执行选中的 suite，把实际返回值写成 assertEquals ⇒ 会固化当前行为（含 bug）\n· 变异式：生成 mutant → 找能改变输出的 mutant → 生成能 kill 它的断言 → 选择并最小化\n· 鸡生蛋：断言依赖语句序列，判断能否 kill mutant 又依赖断言 ⇒ 需联合优化\n· 依据：mutation score 与 fault detection 相关，可当代理指标\n· 本质：把 oracle 问题转成“断言能否 kill mutant”的可判定子问题",
  "hint": "用 mutant 当“错误实现”，能区分它就算找到了 oracle。",
  "refs": "速查表 §9、notes/02 §7.5"
 },
 {
  "id": "c-038",
  "topic": "evosuite",
  "front": "EvoSuite 什么时候调用 concolic？两者如何互补？",
  "back": "· 信号：某分支的 d 分量连续多代不下降（搜索卡墙）\n· 动作：调 concolic 求解该谓词，得到跨过分支的具体输入\n· 效果：d 恢复下降，搜索重新获得梯度\n· 互补：搜索给符号执行供多样化 seed，符号执行帮搜索跨墙\n· 不是替代：concolic 解不开的分支仍靠搜索与变异",
  "hint": "搜索缺梯度时，用求解器造一个能过墙的输入。",
  "refs": "速查表 §9、notes/02 §7.4"
 },
 {
  "id": "c-039",
  "topic": "fl",
  "front": "Tarantula 的公式是什么？mid() 例中 bug 行为什么得 0.833？",
  "back": "· X=NEF/NF，Y=NES/NS，T=X/(X+Y)=(NEF/NF)/((NEF/NF)+(NES/NS))\n· 例：NF=1, NS=5；bug 行被 R1、R5 执行 ⇒ NEF=1, NES=1\n· X=1/1=1.000，Y=1/5=0.200，T=1/(1+0.2)=1/1.2=0.833（rank 1）\n· 被所有测试执行的行恒为 0.5（1/(1+1)），形成并列平台\n· 答题写四个中间值 X、Y、X+Y、T",
  "hint": "先算两个比例，再算它们的“失败占比”。",
  "refs": "速查表 §11、notes/03 §1.3"
 },
 {
  "id": "c-040",
  "topic": "fl",
  "front": "Ochiai 的公式是什么？它与 Tarantula 的关键差别在哪？",
  "back": "· Ochiai = NEF / sqrt(NF × (NEF + NES))\n· 公式里没有 NS：忽略 passing 测试总数，这是与 Tarantula 的本质差别\n· bug 行：1/sqrt(1×2)=0.707；被全部执行的行：1/sqrt(6)=0.408\n· 易错：根号覆盖整个分母，不是 NF×(NEF+NES) 不开方\n· 经验结论：Ochiai 在 top-k 排序上通常优于 Tarantula，APR 更常用",
  "hint": "分子只有 NEF，分母是根号下的乘积。",
  "refs": "速查表 §11、notes/03 §1.6"
 },
 {
  "id": "c-041",
  "topic": "fl",
  "front": "NEF、NES、NF、NS 分别是什么？APR 讲义里的 NFS/NSS 对应哪两个？",
  "back": "· NEF：执行了该语句的 failing 测试个数（APR 讲义叫 NFS）\n· NES：执行了该语句的 passing 测试个数（APR 讲义叫 NSS）\n· NF：全部 failing 测试数；NS：全部 passing 测试数，所有语句共用\n· NF/NS 是表头常量，NEF/NES 是每行的值\n· 易错：NF 不是“覆盖该语句的失败测试数”，那是 NEF",
  "hint": "带 E 的是“该语句”，不带 E 的是全局总数。",
  "refs": "速查表 §11、notes/03 §1.1"
 },
 {
  "id": "c-042",
  "topic": "fl",
  "front": "Tarantula 排名出现并列时该怎么处理？为什么会有大片 0.5 的平台？",
  "back": "· 必须显式写规则：并列排名（competition ranking）或按行号/程序顺序打破\n· 例：4 条语句并列第 4（0.5），7 条并列第 8（0.0）\n· 平台成因：被所有测试执行的行 X=Y=1 ⇒ T=0.5，既不能升也不能降\n· 最忌：不写规则又给出两个不同名次\n· 结论仍要写“rank 1 是哪条语句、是否与真实 bug 一致”",
  "hint": "公式不负责排序内的次序，规则要你自己声明。",
  "refs": "速查表 §11、notes/03 §1.4"
 },
 {
  "id": "c-043",
  "topic": "fl",
  "front": "SBFL 的四条主要局限是什么？coincidental correctness 会怎样影响分数？",
  "back": "· 只给排名不给原因，也不给修复建议 ⇒ 需要 APR 接力\n· coincidental correctness：fault 行被执行却没导致失败 ⇒ NES 虚高、Y 变大、分数被压低（0.833 而非 1.0 的原因）\n· 多缺陷互相污染；flaky tests（5% 就显著降低准确度）；测试集弱\n· 单语句粒度：对“缺失语句”型 bug 无能为力，bug 行根本不在矩阵里\n· 只用 failing tests 会把新覆盖的代码全标成高可疑",
  "hint": "它统计的是相关性，不是因果性。",
  "refs": "速查表 §11、notes/03 §1.7"
 },
 {
  "id": "c-044",
  "topic": "mutation",
  "front": "Mutation Score 的公式是什么？equivalent 与 stillborn mutant 分别如何处理？",
  "back": "· MS = killed / (total - equivalent) = killed / (killed + alive)\n· Equivalent mutant：语义与原程序完全相同，永远杀不死 ⇒ 必须从分母剔除\n· Stillborn：语法/编译不过，直接丢弃，不计数\n· 例：5 个 mutant，其中 1 个等价 ⇒ 分母 = 4\n· 易错：把等价体留在分母会低估测试集强度",
  "hint": "分母只数“有意义且可杀”的 mutant。",
  "refs": "速查表 §10、notes/03 §2.3"
 },
 {
  "id": "c-045",
  "topic": "mutation",
  "front": "常见变异算子有哪些？对 if (i > 0) return \"Bar\"; else return \"Foo!\"; 举三个 mutant。",
  "back": "· 删除语句、插入语句、替换（变量/常量/运算符：> → ==、+ → -）\n· 加 if-guard（if (A == null)）、收紧条件（A → A && B）、放松（&& → ||）\n· 例：i>0 → i==0；i>0 → i>=0；return \"Bar\" → return \"Foo!\"\n· 等价体提醒：i>0 → i>=1 在整数域等价；return \"Bar\" → return null 不是等价（语义变了）\n· 用途：评估测试强度、生成断言、为 APR 生成候选补丁",
  "hint": "算子作用在 AST 上，改的是语法小结构。",
  "refs": "速查表 §10、notes/03 §2.4"
 },
 {
  "id": "c-046",
  "topic": "mutation",
  "front": "Strong mutation 与 Weak mutation 的判杀标准差别是什么？各自对应 RIP 的哪一层？",
  "back": "· Strong：必须最终输出不同（测试 fail）才算 kill，对应 RIP 的 P 层\n· Weak：只要变异后的中间状态不同即算 kill，只要求 I 层\n· Weak 更便宜（不必跑到输出），但可能高估测试集强度\n· Strong 更接近“能否发现 failure”，是 MS 的默认口径\n· 两者都要求 mutant 被执行到（R 层）",
  "hint": "差别在“要不要一路传到输出”。",
  "refs": "速查表 §10、notes/03 §2.6"
 },
 {
  "id": "c-047",
  "topic": "mutation",
  "front": "变异测试的主要成本问题是什么？三种控制手段是什么？",
  "back": "· 成本 ≈ mutant 数 × 测试数，组合爆炸，工业上极贵\n· selective mutation：只用部分算子（如只改运算符）\n· mutant sampling：随机抽样一部分 mutant\n· 并行执行或增量执行\n· 其它用途：为 APR 生成候选补丁、为 EvoSuite 生成断言",
  "hint": "要么少生成，要么少跑，要么并行跑。",
  "refs": "速查表 §10、notes/03 §2.7"
 },
 {
  "id": "c-048",
  "topic": "apr",
  "front": "APR 的通用流水线（generate-and-validate）分哪三步？每步做什么？",
  "back": "· Localization：用 SBFL/变异定位可疑语句，缩小搜索范围\n· Fix generation：mutation-driven（insert/replace/delete/if-guard）或 semantics-driven（约束求解合成表达式）\n· Fix selection：用测试验证（通过即 plausible）+ 优先级排序\n· 本质 generate-and-validate：生成候选 → 跑全测试集 → 选 plausible\n· plausible 通常比 correct 多几个数量级",
  "hint": "先定位、再造补丁、最后用测试筛。",
  "refs": "速查表 §12、notes/03 §3.2"
 },
 {
  "id": "c-049",
  "topic": "apr",
  "front": "SPR 的核心机制是什么？修复数字与 GenProg、AE 相比如何？",
  "back": "· 在可疑语句前插入 potentially guarded control statement（条件修复），如 if (_abst_cond()) return;\n· 偏好改条件而非改语句：真实修复中条件错误占比高\n· 修复 38/69；GenProg 16；AE 25\n· 同一模板可产生多个 plausible fix ⇒ 需要 fix selection 排序\n· 风险：条件可能与失败测试偶然相关（overfitting）",
  "hint": "SPR 不删不改语句，只在前面加一个带条件的出口。",
  "refs": "速查表 §12、notes/03 §3.4"
 },
 {
  "id": "c-050",
  "topic": "apr",
  "front": "GenProg 用什么搜索、支持哪些算子、fitness 是什么？真实修复率如何？",
  "back": "· 遗传编程：insert / replace / delete（只用这三个）+ crossover\n· fitness = 通过的测试数（越大越好）\n· 号称修 55/105；后续分析只有 2 个是正确修复（precision 3.63%，recall 1.90%）\n· 补丁常不可读（多语句拼接）\n· 是 mutation-driven APR 的代表",
  "hint": "它的 fitness 只看“过了几个测试”，这正是过拟合的入口。",
  "refs": "速查表 §12、notes/03 §3.3"
 },
 {
  "id": "c-051",
  "topic": "apr",
  "front": "SemFix 如何合成修复？bias 例子中 F 被解成什么？",
  "back": "· 符号执行收集路径条件 → 约束求解合成赋值右侧（RHS）表达式\n· 模板：bias = F(a,b,c)，用通过/失败测试的约束解出 F\n· 例：F = b + 100\n· 属 semantics-driven，不必逐候选跑测试验证 ⇒ 快，但只支持有限表达式模板\n· 风险：约束收集不全或测试弱 ⇒ 解出 plausible 但 incorrect 的修复",
  "hint": "它不猜语句，而是解一个表达式。",
  "refs": "速查表 §12、notes/03 §3.5"
 },
 {
  "id": "c-052",
  "topic": "apr",
  "front": "Prophet 如何给补丁排序？为什么说 plausible ≠ correct？",
  "back": "· Prophet：从 777 个人工修复学习特征（modification features + program value features）⇒ 输出 ranked list\n· Plausible=通过所有已有测试；Correct=与规格一致；correct ⇒ plausible，反之不成立\n· 反例：if (x == 3) return 9; 通过只覆盖 x=3 的测试，但错误\n· 根因：测试集不完备（oracle 弱/覆盖不足）⇒ 修复被测试绑定而非规格；plausible 比 correct 多几个数量级\n· 排序启发式：偏好改条件；正确补丁对 passing tests 的覆盖/数据流影响小",
  "hint": "777 是训练用的“人工补丁”数量，不是修好的 bug 数。",
  "refs": "速查表 §12、notes/03 §3.7–3.9"
 },
 {
  "id": "c-053",
  "topic": "llm",
  "front": "LLM for SE 的 long tail 问题是什么？为什么专业任务表现会骤降？",
  "back": "· 横轴 = 训练数据量，纵轴 = 任务；每个 SE 任务都落在 long tail 的某些 zone\n· 常见任务（写函数、生成测试）数据多 ⇒ 表现好；专业/冷门任务数据稀疏 ⇒ 骤降\n· 训练截止后的新题目上 No Soln 明显上升\n· 三类局限：弱逻辑推理、long tail、幻觉（编造 API/属性/规格）\n· 因此不能可靠判断程序正确性",
  "hint": "数据越少的任务，越落在尾巴上。",
  "refs": "速查表 §13、notes/04 §2.4"
 },
 {
  "id": "c-054",
  "topic": "llm",
  "front": "应对 long tail 的两大策略与知识增强的五种手段分别是什么？",
  "back": "· Strategy 1 任务变换：t → t1, t2, …，拆成 LLM 擅长的基础任务（如缺陷检测拆成摘要+差异描述+分类）\n· Strategy 2 知识增强五手段：fine-tuning、context in prompts、prompt chaining、RAG、test-time compute/TTT\n· 区别：S1 改任务形状，S2 补缺失知识，常组合使用\n· 代价：fine-tuning 需数据算力且模型迭代即失效；RAG 受检索质量限制；context 过长会降低推理\n· 选型：任务高频可 fine-tune；知识易变用 RAG；需多试几次用 TTT",
  "hint": "一个改任务，一个补知识。",
  "refs": "速查表 §13、notes/04 §2.5"
 },
 {
  "id": "c-055",
  "topic": "llm",
  "front": "LLM for SE 的四条 Findings/Advice 是什么？max_sublist_sum 反例说明什么？",
  "back": "· 能做常见编码任务，但会编造 ⇒ 不单用 LLM\n· 只在常见任务上用 LLM\n· 永远验证（测试）LLM 的输出\n· 用 SE 技术增强 LLM（测试、约束、静态分析）比单纯调 prompt 有效\n· max_sublist_sum：输入 [4,-5,2,1,-1,3] 期望 5，LLM 输出 2 —— 只维护 max_sum，缺 cur_max 与不变式 ⇒ 弱逻辑推理",
  "hint": "四条建议记“不单用、只用常见、必须验、加 SE”。",
  "refs": "速查表 §13、notes/04 §2.8"
 },
 {
  "id": "c-056",
  "topic": "harness",
  "front": "Agent 的定义式是什么？Harness 的四个核心要素分别管什么？",
  "back": "· Agent = LLM Model + Harness；Harness 是包住模型的运行时工程层\n· Agent loop：Reason → Act → Observe → Update\n· Context/Memory management：上下文与记忆的压缩、检索、状态\n· Tool interface：让 agent 作用于环境并观察结果（MCP 连外部服务）\n· Control/Guard mechanisms：限制、验证、约束执行（tripwire、权限、预算）",
  "hint": "循环、上下文、工具、约束，四件事各一句。",
  "refs": "速查表 §14、notes/04 §3.3"
 },
 {
  "id": "c-057",
  "topic": "harness",
  "front": "Harness 的六个组件是什么？各缺了会怎样（至少举三个）？",
  "back": "· Controller：决定是否重试、何时停；缺 ⇒ 死循环或过早停止\n· Actions：有界动作集（read/edit/run tests）；缺 ⇒ 乱改任意文件\n· Sandbox：隔离运行环境；缺 ⇒ 污染真实工作区\n· State/Memory：记住目标、已生成测试、临时路径；缺 ⇒ 重复劳动\n· Observations：结构化结果 Status/Summary/Next step；Logger：记录动作与尝试次数；缺 ⇒ 被日志淹没或无法复现",
  "hint": "控制器、动作、沙箱、状态、观察、日志。",
  "refs": "速查表 §14、notes/04 §3.4"
 },
 {
  "id": "c-058",
  "topic": "harness",
  "front": "CoALA 的四类记忆分别存什么、载体是什么、是否 always-on？",
  "back": "· Working：当前决策周期的 prompt/最新 observation/下一步/RAG 结果；上下文窗口；短期\n· Semantic：持久事实、概念、领域规则；README.md、CLAUDE.md、AGENTS.md、知识库、RAG；always-on 长期\n· Procedural：workflow、可执行技能、工具规则、护栏、模板；SKILL.md；按需加载\n· Episodic：历史轨迹、日志、CoT、自我反思；轨迹日志；长期持续更新，是 KV cache 优化与压缩的对象\n· 易错：日志不是 working memory；KV cache 优化的是 episodic",
  "hint": "按“局部变量、常量、函数参数、全局栈”四个人类类比记。",
  "refs": "速查表 §14、notes/04 §3.6"
 },
 {
  "id": "c-059",
  "topic": "harness",
  "front": "AGENTS.md 与 SKILL.md 的性质、内容与加载方式有何不同？",
  "back": "· AGENTS.md = durable policy（持久策略）：使命、验证要求、scope boundaries、progress control、reporting requirements\n· SKILL.md = task-specific procedure（具体流程）：workflow 步骤、state management、troubleshooting、示例/脚本\n· 加载：AGENTS.md 是 always-on；SKILL.md 是按需加载（progressive loading）\n· 判断依据是“always-on 还是 on-demand”，不是“是不是 md 文件”\n· 对应 CoALA：AGENTS.md 属 Semantic，SKILL.md 属 Procedural",
  "hint": "一个像宪法，一个像操作手册。",
  "refs": "速查表 §14、notes/04 §3.7"
 },
 {
  "id": "c-060",
  "topic": "harness",
  "front": "Harness Engineering、Loop Engineering、Graph Engineering 三者的目标与“不强制”分别是什么？",
  "back": "· Harness：让 agent 安全、可靠、可观测、有效；范围含环境、工具、权限、prompt、状态、验证、日志、沙箱\n· Loop：用迭代与反馈改善下一次尝试；不强制使用图框架，一个 while 循环可能就够\n· Graph：用图建模 workflow（节点=对上下文的操作，边=路由）；不要求 agent 反复推理，传统测试 harness 可一次性执行\n· 典型失败：Harness 有工具但观察差/验证弱；Loop 重复同一错误/死循环；Graph 分支多但状态混乱\n· 一句话：Harness 是整体工程层，Loop 是其迭代部分，Graph 是流程显式化",
  "hint": "范围从大到小：整体环境 → 迭代反馈 → 流程建模。",
  "refs": "速查表 §14、notes/04 §3.8"
 }
];
