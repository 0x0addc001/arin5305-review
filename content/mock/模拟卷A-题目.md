# ARIN5305 Artificial Intelligence in Software Engineering
## 期末考试 · 模拟卷 A（2026 Fall）

**考试日期（模拟）**：2026-12-10 19:00–21:00　　**时长**：120 分钟　　**满分**：100 分

---

## 考试须知（请先读）

1. **Open hard-copy notes**：可携带任意**纸质**笔记、打印讲义、教材、手写小抄；**不得**使用电脑、手机、平板、智能手表，不得联网。
2. 可携带**一台非编程计算器**（无通信、无存储、不可编程）。
3. 全部**手写**作答，请写清题号。**计算题必须写出中间值**（$X$、$Y$、$d$、$v$、$\mathrm{NEF}$ 等），只写最终数值不给分；只写公式不代数也不给分。
4. 矩阵/图中 **● 表示覆盖（执行）**，空白表示未覆盖。
5. 若某问在逻辑上不可满足（不存在这样的测试/路径），写 **"不存在，理由：…"**，不要硬凑答案。
6. 数值一律保留 **3 位小数**（百分比保留 1 位小数）；并列名次请**写明并列规则**。
7. 建议时间分配见下表，先做会的题。**本卷无选择题，全部为计算/作答/论述。**

---

## 分值分布与建议用时

| 题号 | 主题 | 分值 | 建议用时 |
|---|---|---|---|
| Q1 | 基本概念：fault/error/failure、RIP、static vs dynamic、testing vs debugging、oracle | 10 | 12 min |
| Q2 | 图覆盖（NC/EC/EPC/PPC、prime path、infeasible TR）+ 数据流覆盖（DU-path、ADC/AUC/ADUP） | 18 | 22 min |
| Q3 | JUnit 与覆盖率（statement / branch / condition coverage、断言强度） | 7 | 8 min |
| Q4 | 随机与反馈导向测试生成（Randoop、contract、illegal/redundant、回归测试） | 8 | 8 min |
| Q5 | 符号执行 / concolic（路径条件、取反、求解、局限） | 12 | 15 min |
| Q6 | 搜索式生成（EvoSuite、GA、fitness、mutation-based oracle） | 6 | 6 min |
| Q7 | 故障定位（Tarantula 手算与排名） | 8 | 11 min |
| Q8 | 变异测试（kill 矩阵、equivalent mutant、mutation score） | 8 | 10 min |
| Q9 | 自动程序修复（plausible vs correct、overfitting、修复排序） | 8 | 10 min |
| Q10 | LLM for SE（long tail、两大策略、局限、validation） | 7 | 8 min |
| Q11 | Harness Engineering（四要素、六组件、CoALA、三层对比） | 8 | 10 min |
| | **合计** | **100** | **120 min** |

---

# Q1（10 分，建议 12 分钟）

**主题**：基本概念 — fault / error / failure、RIP 模型、static vs dynamic analysis、testing vs debugging、test oracle

阅读下面的程序。注释中的 *Effects* 即其规格说明。

```java
public static int maxOf(int[] x) {
    // Effects: if x == null throw NullPointerException
    //          if x.length == 0 throw IllegalArgumentException
    //          else return the largest element of x
    int m = 0;                              // L1
    for (int i = 0; i < x.length; i++) {    // L2
        if (x[i] > m) {                     // L3
            m = x[i];                       // L4
        }
    }
    return m;                               // L5
}
```

给定一个测试：`maxOf(new int[]{-5, -2, -9})`，期望返回 `-2`。

**(a)（3 分）** 指出 L1–L5 中存在的 **fault**。然后针对上述给定测试，写出执行过程中**第一个 error state** 的**完整状态**（必须包含 program counter，即下一步要执行的位置）。最后说明该测试是否产生 **failure**。

> 说明：本题只针对 L1 这一处 fault 作答，不要讨论"空数组未抛异常"等其它问题。

**(b)（2 分）** 分别给出一个测试输入，并各用一句话说明理由：

- (i) 执行了该 fault，但**没有**产生 error state；
- (ii) 产生了 error state，但**没有**产生 failure。

**(c)（2 分）** 用 **RIP 模型**（Reachability / Infection / Propagation）逐步解释：为什么 (a) 中的给定测试会 failure？你为 (b)(ii) 设计的测试违反了哪一条？

**(d)（3 分）** 仍以本程序为例，各用 1–2 句回答：

1. **static analysis** 与 **dynamic analysis** 的区别是什么？本程序里各自能发现什么？
2. **testing** 与 **debugging** 的区别是什么？
3. 在 (a) 的测试里，**test oracle** 是什么？它是从哪里来的？

---

# Q2（18 分，建议 22 分钟）

**主题**：图覆盖（NC/EC/EPC/PPC、prime path、subsumption、infeasible TR）+ 数据流覆盖（DU pair / du-path、ADC/AUC/ADUP）

## Q2(a) 图覆盖（10 分）

下面的程序被切成 8 个结点（每条语句一个结点），并给出了其控制流图 $G$。

```java
public static int score(int[] a) {
    int s = 0;                       // 0
    int i = 0;                       // 1
    while (i < a.length) {           // 2
        s = s + a[i];                // 3
        i = i + 1;                   // 4
    }
    if (s > 10) {                    // 5
        return s;                    // 6
    }
    return 0;                        // 7
}
```

$$N=\{0,1,2,3,4,5,6,7\},\quad N_0=\{0\},\quad N_f=\{6,7\}$$
$$E=\{(0,1),(1,2),(2,3),(2,5),(3,4),(4,2),(5,6),(5,7)\}$$

```
          0: s = 0
             |
          1: i = 0
             |
      +--> 2: i < a.length ? --false--> 5: s > 10 ? --true--> 6: return s
      |      |                            |
      |     true                         false
      |      v                            v
      |   3: s = s + a[i]               7: return 0
      |      |
      |   4: i = i + 1
      |      |
      +------+
```

**(i)（2 分）** 写出 **Node Coverage (NC)** 与 **Edge Coverage (EC)** 的 test requirements（TR）。并说明：满足 EC 的测试集是否必然满足 NC？反过来呢？

**(ii)（2 分）** 写出 **Edge-Pair Coverage (EPC)** 的全部 test requirements（只列长度为 2 的子路径，即 3 个结点的序列）。并各用一句话回答：
- EPC 是否 **subsumes** EC？
- PPC 是否 **subsumes** EPC？

**(iii)（3 分）** 求出该图的**全部 prime paths**（要求写出所有条数，不要漏）。为便于核对，可先列 simple paths 再筛，但**答题只需给出 prime paths 与总条数**。

**(iv)（2 分）** 为 **Prime Path Coverage (PPC)** 构造一组测试路径（test paths），并给出每条测试路径对应的具体输入 `a`（数组）与期望返回值。注意 test paths **不要求是 simple path**。

**(v)（1 分）** 你构造的测试路径能 tour 全部 prime paths 吗？如果**不能**，指出**哪一条** prime path 无法被任何测试路径 tour，并说明理由。

## Q2(b) 数据流覆盖（8 分）

设有如下程序及其 CFG（结点旁标注了 def / use；变量 `i` 只作辅助，**本题只分析变量 `r`**）。

```java
public static int partialSum(int[] x) {
    int r = 0;                        // 0      def(r)
    int i = 0;                        // 1
    while (i < x.length) {            // 2      use(i)
        if (x[i] < 0) break;          // 3      use(i)
        r = r + x[i];                 // 4      def(r), use(r)
        i = i + 1;                    // 5
    }
    return r;                         // 6      use(r)
}
```

$$E=\{(0,1),(1,2),(2,3),(2,6),(3,6),(3,4),(4,5),(5,2)\}$$

```
0: r = 0            def(r)
     |
1: i = 0
     |
2: i < x.length ? --false--> 6: return r   use(r)
     |                          ^
    true                        |
     v                          |
3: x[i] < 0 ? ------true--------+
     |
    false
     v
4: r = r + x[i]     def(r), use(r)
     |
5: i = i + 1
     |
     +------> back to 2
```

**(i)（1.5 分）** 列出变量 `r` 的 **def 集合**、**use 集合**，以及全部 **DU pairs**（格式 $(l_i, l_j)$）。

**(ii)（2.5 分）** 列出变量 `r` 的**全部 du-paths**（对每个 DU pair，列出全部 du-path；注意 du-path 必须既是 **simple path** 又对 `r` **def-clear**）。

**(iii)（3 分）** 分别为 **ADC（All-Defs）**、**AUC（All-Uses）**、**ADUP（All-DU-Paths）** 构造满足该准则的**测试路径集合**（给出结点序列 + 具体输入数组 + 期望返回值），并注明各需要几条测试路径。

**(iv)（1 分）** 写出 ADC、AUC、ADUP 三者的 **subsumption** 关系（谁蕴含谁），并说明你 (iii) 中得到的测试路径条数是否与之一致。

---

# Q3（7 分，建议 8 分钟）

**主题**：JUnit 断言强度、statement / branch / condition coverage

```java
public static boolean canBorrow(int age, boolean member, int books) {
    if (age >= 18 && member && books < 3) {   // s1
        return true;                          // s2
    }
    return false;                             // s3
}
```

现有 JUnit 5 测试集 $T=\{t_1,t_2,t_3\}$：

```java
@Test void t1() { assertTrue(canBorrow(20, true, 2));  }
@Test void t2() { assertFalse(canBorrow(15, true, 4)); }
@Test void t3() { assertNotNull(canBorrow(20, true, 1)); }
```

计算 coverage 时约定：把复合谓词 `age >= 18 && member && books < 3` 的 3 个原子子句 $c_1,c_2,c_3$ **都按输入的真值各计一次（忽略短路求值顺序）**；$c_1$ = `age >= 18`，$c_2$ = `member`，$c_3$ = `books < 3`。

**(a)（5 分）** 分别计算测试集 $T$ 的：

1. **statement coverage**（列出被覆盖 / 未被覆盖的语句，给出分数与百分比）；
2. **branch (decision) coverage**（列出每个判定的两个分支是否都被取到）；
3. **condition coverage**（对 $c_1,c_2,c_3$ 逐个列出在 $t_1,t_2,t_3$ 上的取值，给出覆盖的子句-取值对数量与百分比）。

**(b)（1 分）** 你的结果中 statement 与 branch 都是 100%，但 condition 不是。请说明 **branch coverage 为什么不蕴含 condition coverage**，并指出本程序里**缺的是哪个子句的哪个取值**。

**(c)（1 分）** 测试 $t_3$ 中的断言 `assertNotNull(canBorrow(20, true, 1))` 是一个**弱断言**。请说明它为什么几乎恒真，并把它改写成一条**强断言**。

---

# Q4（8 分，建议 8 分钟）

**主题**：Randoop 与反馈导向随机测试生成、contract、illegal / redundant 输入、回归测试

考虑下面的类。注意：`lo <= hi` 是**隐式前置条件（implicit precondition）**，构造函数**不检查**它。

```java
public class Interval {
    private final int lo, hi;

    // implicit precondition: lo <= hi   (not checked!)
    public Interval(int lo, int hi) { this.lo = lo; this.hi = hi; }

    public Interval shift(int d)      { return new Interval(lo + d, hi + d); }
    public Interval intersect(Interval o) {
        return new Interval(Math.max(lo, o.lo), Math.min(hi, o.hi));
    }

    @Override public boolean equals(Object o) { /* 基于 lo 与 hi 的相等 */ }
    @Override public int hashCode()           { /* 基于 lo 与 hi */ }
    @Override public String toString()        { return "[" + lo + "," + hi + "]"; }
}
```

Randoop 从对象仓库 $C$ 增量生成了下面 5 条方法调用序列（`i1` 等为返回的对象）：

| 序号 | 生成的序列 | 备注 |
|---|---|---|
| $s_1$ | `Interval i1 = new Interval(0, 10);` | |
| $s_2$ | `Interval i2 = new Interval(7, 3);` | |
| $s_3$ | `Interval i3 = i1.shift(4);` | 得 `[4,14]` |
| $s_4$ | `Interval i4 = i3.shift(-4);` | |
| $s_5$ | `Interval i5 = i1.intersect(new Interval(2, 6));` | |

**(a)（3 分）** 把 $s_1$–$s_5$ 分类为 **legal / illegal / redundant**（每条给出结论 + 一句理由），并说明 Randoop 分别用什么机制处理这三类（哪一类进入仓库 $C$、哪一类被丢弃、丢弃的依据是什么）。

**(b)（2 分）** Randoop 能自动附上哪些 **oracle**（按课程给的分类回答：隐式 / 显式，通用契约 / 回归）？并解释一个容易混淆的点：**`equals` 在本工具里同时扮演了什么两个不同角色**？

**(c)（2 分）** 设 Randoop 为 $s_5$ 生成了回归断言
`assertEquals("[2,6]", i5.toString());`
请说明：这条断言对**本次运行**有什么价值；对**未来回归测试**又有什么风险（结合"oracle 从哪来"回答）。

**(d)（1 分）** 针对 `intersect`，写出**一条比内建契约更强、且不依赖当前实现**的功能性断言（functional oracle），并说明它为什么更强。

---

# Q5（12 分，建议 15 分钟）

**主题**：符号执行与 concolic 测试（路径条件、取反、约束求解、具体化、局限）

考虑下面的程序。其中 `f(x) = x*x - 4*x` 是一个**非线性**函数，在真实系统中它可能是一次外部 API 调用，符号执行无法进入其内部。

```java
public static int bar(int x, int y) {
    int w = f(x);                    // w = x*x - 4*x   （非线性 / 外部函数）
    if (w > 0 && y != 3) {           // L1
        if (y * x > 100) {           // L2
            assert false;            // L3  ← 目标：让这个断言失败
        }
    }
    return w + y;
}
```

初始（seed）输入为 `bar(5, 2)`。

**(a)（3 分）** 写出该次**具体执行**的轨迹（`w` 的值、每个谓词的真值、返回值），以及**符号路径条件** $PC$（要求写成**原子式的合取**，不要写成整条 `!(...)`）。

**(b)（3 分）** 为了覆盖到 `assert false`，应取反 $PC$ 中的**哪一个**原子条件？说明理由。然后列出**求解**过程：为什么 $x$ 可以保持 5 不变？剩下的约束是什么？解出的 $y$ 最小整数值是多少？

**(c)（2 分）** 写出新输入，并对新输入**逐步回放**（每行谓词的真值），确认断言确实失败。

**(d)（4 分）** 回答下面两个与局限有关的问题：

1. 若改为取反 $PC$ 的第一个原子条件（即要求 $f(x) \le 0$），能得到什么新输入？这个新输入**能**触发断言吗？这说明了 concolic 的什么性质？
2. 列出 concolic / 符号执行的 **4 条**主要局限（每条一句，其中至少一条要结合本例说明）。

---

# Q6（6 分，建议 6 分钟）

**主题**：搜索式测试生成（EvoSuite / 遗传算法 / fitness 函数 / mutation-based oracle）

被测类的三个分支（各自取 **true 分支**作为覆盖目标）：

| 分支 | 谓词 | 覆盖目标 |
|---|---|---|
| $b_1$ | `a > 10` | 使 `a > 10` 成立 |
| $b_2$ | `b >= 5` | 使 `b >= 5` 成立 |
| $b_3$ | `c < 0`  | 使 `c < 0` 成立 |

EvoSuite 的适应度（**越小越 fitter**）：

$$f_B(T)=|F|-|F_T|+\sum_{b_k\in B}d(b_k,T),\qquad d(b_k,T)=v\!\left(\min_{t\in T} d(b_k,t)\right),\qquad v(z)=\frac{z}{z+1}$$

距离约定（$c_0=0.1$，且**若该分支已被某个测试覆盖则 $d=0$**，不再加 $c_0$）：

$$d(a>10)=\max(0,\,10-a)+c_0,\qquad d(b\ge 5)=\max(0,\,5-b)+c_0,\qquad d(c<0)=\max(0,\,c-0)+c_0$$

被测类共有 $|F|=5$ 个方法。两个候选 suite 各含 1 个测试，且**都只覆盖了 2 个方法**（即 $|F_T|=2$）：

| suite | 测试 | 输入 |
|---|---|---|
| $T$ | $t_1$ | $a=12,\ b=1,\ c=40$ |
| $S$ | $s_1$ | $a=9,\ b=4,\ c=1$ |

**(a)（3 分）** 计算 $f_B(T)$ 与 $f_B(S)$。要求**逐个分支**写出 $d(b_k,t)$、$v(\cdot)$ 的中间值（保留 3 位小数）。

**(b)（1.5 分）** 哪个 suite 更 fitter？它覆盖的分支数是**更少**还是更多？这与"**全都差一点点**优于一个满分、其余遥不可及"的直觉是否一致？请指出 fitness 公式中哪一部分造成了这个结果。

**(c)（1.5 分）** 演化过程结束时，EvoSuite 交付的是**哪个** suite（覆盖率最高的，还是 fitness 最小的）？为什么这样设计？（再用一句话说明 EvoSuite 的 **mutation-based oracle** 解决什么问题。）

---

# Q7（8 分，建议 11 分钟）

**主题**：基于频谱的故障定位（Tarantula 手算与排名）

某程序被切成 8 条语句 $S_1,\dots,S_8$，在 10 个测试 $T_1,\dots,T_{10}$ 上执行。**$T_1,T_2,T_3$ 失败，其余通过**。覆盖矩阵如下（● = 该测试执行了该语句）：

| 语句 | T1 | T2 | T3 | T4 | T5 | T6 | T7 | T8 | T9 | T10 |
|---|---|---|---|---|---|---|---|---|---|---|
| S1 | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| S2 | ● | ● | ● | ● | ● | ● | ● | ● |  |  |
| S3 | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| S4 | ● | ● | ● | ● | ● | ● | ● |  |  |  |
| S5 | ● | ● | ● |  | ● |  |  |  |  |  |
| S6 | ● | ● |  | ● | ● | ● | ● |  |  |  |
| S7 |  |  |  | ● |  |  |  | ● | ● |  |
| S8 |  |  |  |  |  |  |  |  | ● | ● |

Tarantula 的排名函数：

$$X=\frac{NEF}{NF},\qquad Y=\frac{NES}{NS},\qquad \text{Tarantula}=\frac{X}{X+Y}$$

**(a)（2 分）** 写出 $NF$、$NS$ 的值，并为 8 条语句各填出 $NEF$ 与 $NES$（列成表）。

**(b)（3 分）** 为 8 条语句计算 Tarantula 分数：**必须写出每条的 $X$、$Y$ 与最终值**（保留 3 位小数）。若有 $0/0$ 的情形，请说明你如何处理。

**(c)（1.5 分）** 给出**排名表**（第 1 名到第 8 名），并写明你打破并列的规则。

**(d)（0.5 分）** 指出最可疑的语句（rank 1），一句话说明它为什么排第一（用 $X$、$Y$ 的数值解释）。

**(e)（1 分）** 矩阵中有一个**通过**测试与失败测试走了**同一条路径**（覆盖谱完全相同），这正是 **coincidental correctness**。指出是哪个测试；并说明：若把这个测试从统计中删掉，rank 1 的语句的分数会变成多少？

---

# Q8（8 分，建议 10 分钟）

**主题**：变异测试（kill 矩阵、equivalent mutant、mutation score、算子）

```java
public static int clamp10(int v) {
    int r;
    if (v < 0) {              // 行 a
        r = 0;                // 行 b
    } else if (v > 10) {      // 行 c
        r = 10;               // 行 d
    } else {
        r = v;                // 行 e
    }
    return r;
}
```

有 6 个 mutant（每个只有**一处**改动）：

| Mutant | 改动 | 改变的行 |
|---|---|---|
| $M_1$ | `if (v < 0)` → `if (v <= 0)` | a |
| $M_2$ | `r = 0;` → `r = -1;` | b |
| $M_3$ | `if (v > 10)` → `if (v > 11)` | c |
| $M_4$ | `r = 10;` → `r = 9;` | d |
| $M_5$ | `r = v;` → `r = v - 1;` | e |
| $M_6$ | `if (v > 10)` → `if (v > 10 && v < 15)` | c |

测试集 $T=\{T_1,T_2,T_3,T_4\}$：

| 测试 | 输入 | 原程序期望输出 |
|---|---|---|
| $T_1$ | `clamp10(-3)` | 0 |
| $T_2$ | `clamp10(0)` | 0 |
| $T_3$ | `clamp10(6)` | 6 |
| $T_4$ | `clamp10(20)` | 10 |

**(a)（2 分）** 填写 **kill 矩阵**（6 行 × 4 列，格内写"杀"或留空；"杀"= **strongly kill**）。写出原程序与每个 mutant 在这 4 个输入下的**实际输出**（建议列成一张表，便于核对）。并说明"killed"的判定规则（是"每个测试都不同"还是"至少一个测试不同"）。

**(b)（2 分）** 哪个 mutant 是 **equivalent mutant**？请给出**证明**（不能只说"跑测试杀不死它"；要论证对所有输入都等价）。

**(c)（2 分）** 计算 **mutation score** $MS$，写出分子、分母与理由。再回答：若再施加一个 Deletion 算子得到 $M_7$（把行 e 整句 `r = v;` 删掉，`javac` 报 *"variable r might not have been initialized"*），$M_7$ 应如何计入 $MS$ 的**分子**与**分母**？此时 $MS$ 是多少？

**(d)（2 分）** (i) 为 $M_3$ 设计一个能杀死它的测试输入，并**验证**（写出原程序与 mutant 的输出）。(ii) 指出 $M_1$、$M_3$、$M_6$ 各自属于哪一类 mutation operator（用课程里的 **AST 级 5 类算子**：Deletion / Insertion / Replacement / Adding If-Guard / Tightening Condition 之一命名，并尽量给出对应的传统算子缩写）。

---

# Q9（8 分，建议 10 分钟）

**主题**：自动程序修复 — plausible vs correct、overfitting、修复排序

需求与有 bug 的实现如下：

```java
// Requirement: 若 a 为空数组，返回 0.0；
//              否则返回 a 中所有元素的算术平均值。
public static double avg(int[] a) {
    int s = 0;
    for (int i = 0; i < a.length; i++) {
        s += a[i];
    }
    return s / a.length;      // BUG: 整数除法
}
```

现有测试集（**oracle 很弱**）：

```java
@Test void t1() { assertEquals(3.0, avg(new int[]{2, 4}),   1e-9); }  // 通过
@Test void t2() { assertEquals(1.5, avg(new int[]{1, 2}),   1e-9); }  // 失败
```

一个 APR 工具在 `return s / a.length;` 处生成了 4 个候选补丁：

| 补丁 | 替换后的语句 |
|---|---|
| $P_1$ | `return (double) s / a.length;` |
| $P_2$ | `return s / 2.0;` |
| $P_3$ | `if (a.length == 2) return s / 2.0; return s / a.length;` |
| $P_4$ | `if (a.length == 0) return 0.0; return (double) s / a.length;` |

**(a)（2 分）** 对 $P_1$–$P_4$ 逐个判定 **plausible**（通过全部现有测试）与 **correct**（与真实修复语义等价），写成一张 4 行的表并各给一句理由。

**(b)（2 分）** 设计**一个**新测试输入，使得它**同时**杀死 $P_2$ 与 $P_3$（即 $P_1,P_4$ 通过而 $P_2,P_3$ 失败）。写出该输入的期望输出，以及 $P_2$、$P_3$ 在该输入下的实际输出，并解释两者**各自**错在哪里。

**(c)（2 分）** $P_1$ 与 $P_2$ 都是 plausible 但都不是 correct，但它们的**错误性质不同**。请分别命名并解释这两种错误（一个是"不完整"，一个是"overfitting"），并说明 overfitting 成立的**前提假设**是什么。

**(d)（2 分）** 课程给出两条 **fix selection** 启发式。请写出其中两条，并说明如何用它们把 $P_4$ 排在 $P_2$ **之前**（要具体到本程序的测试与改动点）。

---

# Q10（7 分，建议 8 分钟）

**主题**：LLM for SE — long tail、两大策略、局限、validation

某 LLM 针对下面的需求生成了代码：

> **需求**：给定一个**非降序排列**的整数列表 `nums`，返回其中**不同取值**的个数。空列表返回 0。
> 例：`[1,2,2,3]` → `3`；`[5]` → `1`；`[]` → `0`。

```python
def count_distinct(nums):
    if not nums:
        return 0
    c = 0
    for i in range(len(nums) - 1):
        if nums[i] != nums[i + 1]:
            c += 1
    return c
```

**(a)（2 分）** 手算 `count_distinct([1, 2, 2, 3])` 与 `count_distinct([5])` 的**实际输出**，与期望输出对比，并指出代码中的 **fault**（一句话说清是哪一步的逻辑错了）。

**(b)（2 分）** 这段代码"看起来很像对的"。请指出它体现了课程列出的哪一条 LLM **局限**（给出局限名称），并用这个例子解释该局限的**机制**（为什么它会写出"形状正确、语义错误"的代码）。再说明：为什么"通过了 `[]` 这个测试"不能说明它是对的。

**(c)（2 分）** 课程给出应对 long tail 的**两大策略**。请分别写出两大策略的名称与核心思想，并**具体**说明如何用 **Strategy 1** 在本任务上自动找出 `[5]` 这个 failing test（要求写出 3 步：推断意图 → 生成 reference → 差分测试）。

**(d)（1 分）** 课程的四条 advice 中，哪一条直接针对"不要相信 LLM 自己说对了"？请写出该条 advice，并说明在本例中如何执行它。

---

# Q11（8 分，建议 10 分钟）

**主题**：Harness Engineering — Agent = LLM + Harness、四要素、六组件、CoALA 记忆、AGENTS.md vs SKILL.md、Loop/Graph/Harness 三层

**(a)（2.5 分）** 写出 agent harness 的**四个核心要素**（英文名 + 一句职责），并各用一个词指出它对应的 engineering / 协议概念（Loop Engineering / Context Engineering / MCP / Graph Engineering）。最后用一句话说明 harness 的本质（"把什么样的模型变成什么样的 agent"）。

**(b)（2 分）** 某"强化弱断言"的 agent 在第 2 次尝试后出现了两个症状：
1. 它反复提交**同一条**断言、同一预期，没有任何新证据；
2. 它为了"让测试通过"，直接改动了被测程序 `ReportWriter.java`。

请分别指出这两个症状暴露了**六个 harness 组件**中的哪一个**缺失或失效**，并各给一句具体的修法。

**(c)（1.5 分）** 按 **CoALA** 记忆分类，把下面 4 个 artifact 归入 **Working / Semantic / Procedural / Episodic** 之一（各写一句理由）：

| # | artifact |
|---|---|
| ① | 当前这一轮的 prompt + 最近一次 `RUN_TESTS` 的结构化观察 |
| ② | `AGENTS.md` 里的 "Scope Boundaries：任务只是强化测试时不得改 PUT" |
| ③ | `skills/write-tests/SKILL.md` 中的 5 步 workflow |
| ④ | Logger 里前 3 次尝试的失败轨迹与自反思笔记 |

并写出 **`AGENTS.md` 与 `SKILL.md` 的两点关键区别**（加载时机 + 所属记忆类别）。

**(d)（2 分）** 用一张表对比 **Harness Engineering / Loop Engineering / Graph Engineering** 三层（4 行：Objective、Scope、What it does NOT mandate、Typical failure）。然后用 2–3 句回答：**只把工作流画成一张图（graph）**，为什么**不足以**保证 agent 可靠？请举一个本任务（强化弱断言）中的具体反例。

---

**— 试卷结束 · 共 11 题 / 100 分 —**
