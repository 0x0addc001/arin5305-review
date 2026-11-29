# ARIN5305 Artificial Intelligence in Software Engineering
## Final Examination · Mock Paper A

**Exam date (mock)**: 2026-12-10 19:00–21:00　　**Duration**: 120 minutes　　**Total marks**: 100

---

## Examination Instructions (read first)

1. **Open hard-copy notes**: you may bring any **paper** notes, printed handouts, textbooks, handwritten crib sheets; you may **not** use a computer, phone, tablet, or smart watch, and you may not go online.
2. You may bring **one non-programmable calculator** (no communication, no storage, not programmable).
3. All answers are **handwritten**; write the question number clearly. **For calculation questions you must write down intermediate values** (X, Y, d, v, NEF, etc.); a final number alone earns no marks, and a formula without substitution earns no marks either.
4. In matrices/graphs, **● means covered (executed)**; a blank means not covered.
5. If a part is logically unsatisfiable (no such test/path exists), write **"Does not exist, reason: …"**; do not force an answer.
6. Keep **3 decimal places** for all values (1 decimal place for percentages); for tied ranks, **state your tie-breaking rule**.
7. See the table below for suggested time allocation; answer the questions you know first. **This paper has no multiple-choice questions; every question requires calculation/answering/discussion.**

---

## Mark distribution and suggested time

| Question | Topic | Marks | Suggested time |
|---|---|---|---|
| Q1 | Basic concepts: fault/error/failure, RIP, static vs dynamic, testing vs debugging, oracle | 10 | 12 min |
| Q2 | Graph coverage (NC/EC/EPC/PPC, prime path, infeasible TR) + data-flow coverage (DU-path, ADC/AUC/ADUP) | 18 | 22 min |
| Q3 | JUnit and coverage (statement / branch / condition coverage, assertion strength) | 7 | 8 min |
| Q4 | Random and feedback-directed test generation (Randoop, contracts, illegal/redundant, regression tests) | 8 | 8 min |
| Q5 | Symbolic execution / concolic (path conditions, negation, solving, limitations) | 12 | 15 min |
| Q6 | Search-based generation (EvoSuite, GA, fitness, mutation-based oracle) | 6 | 6 min |
| Q7 | Fault localisation (hand-computed Tarantula and ranking) | 8 | 11 min |
| Q8 | Mutation testing (kill matrix, equivalent mutant, mutation score) | 8 | 10 min |
| Q9 | Automated program repair (plausible vs correct, overfitting, patch ranking) | 8 | 10 min |
| Q10 | LLM for SE (long tail, the two strategies, limitations, validation) | 7 | 8 min |
| Q11 | Harness Engineering (four elements, six components, CoALA, three-layer comparison) | 8 | 10 min |
| | **Total** | **100** | **120 min** |

---

# Q1 (10 marks, suggested 12 minutes)

**Topic**: basic concepts — fault / error / failure, the RIP model, static vs dynamic analysis, testing vs debugging, test oracle

Read the program below. The *Effects* comment is its specification.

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

Given one test: `maxOf(new int[]{-5, -2, -9})`, expected to return `-2`.

**(a) (3 marks)** Point out the **fault** among L1–L5. Then, for the given test above, write the **complete state** of the **first error state** during execution (it must include the program counter, i.e. the location to be executed next). Finally, state whether this test produces a **failure**.

> Note: answer this part only for the single fault at L1; do not discuss other issues such as "an empty array does not throw".

**(b) (2 marks)** Give one test input for each of the following, with a one-sentence justification for each:

- (i) the fault is executed, but **no** error state is produced;
- (ii) an error state is produced, but **no** failure occurs.

**(c) (2 marks)** Using the **RIP model** (Reachability / Infection / Propagation), explain step by step why the given test in (a) fails. Which condition does the test you designed for (b)(ii) violate?

**(d) (3 marks)** Still using this program, answer each in 1–2 sentences:

1. What is the difference between **static analysis** and **dynamic analysis**? What can each of them find in this program?
2. What is the difference between **testing** and **debugging**?
3. In the test of (a), what is the **test oracle**? Where does it come from?

---

# Q2 (18 marks, suggested 22 minutes)

**Topic**: graph coverage (NC/EC/EPC/PPC, prime paths, subsumption, infeasible TRs) + data-flow coverage (DU pair / du-path, ADC/AUC/ADUP)

## Q2(a) Graph coverage (10 marks)

The program below is cut into 8 nodes (one node per statement), and its control-flow graph G is given.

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

N = {0, 1, 2, 3, 4, 5, 6, 7},  N_0 = {0},  N_f = {6, 7}
E = {(0,1), (1,2), (2,3), (2,5), (3,4), (4,2), (5,6), (5,7)}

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

**(i) (2 marks)** Write the test requirements (TR) for **Node Coverage (NC)** and **Edge Coverage (EC)**. Then explain: does a test set that satisfies EC necessarily satisfy NC? What about the converse?

**(ii) (2 marks)** Write all test requirements for **Edge-Pair Coverage (EPC)** (list only subpaths of length 2, i.e. sequences of 3 nodes). Then answer each in one sentence:
- Does EPC **subsume** EC?
- Does PPC **subsume** EPC?

**(iii) (3 marks)** Find **all prime paths** of this graph (give the full count; do not omit any). To help checking you may first list the simple paths and then filter, but **your answer only needs the prime paths and the total count**.

**(iv) (2 marks)** Construct a set of test paths for **Prime Path Coverage (PPC)**, and give the concrete input `a` (array) and expected return value for each test path. Note that test paths **need not be simple paths**.

**(v) (1 mark)** Can the test paths you constructed tour all prime paths? If **not**, point out **which** prime path cannot be toured by any test path and explain why.

## Q2(b) Data-flow coverage (8 marks)

Consider the following program and its CFG (def / use are annotated next to the nodes; the variable `i` is only auxiliary — **this question analyses only the variable `r`**).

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

E = {(0,1), (1,2), (2,3), (2,6), (3,6), (3,4), (4,5), (5,2)}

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

**(i) (1.5 marks)** List the **def set**, the **use set**, and all **DU pairs** of the variable `r` (in the form (l_i, l_j)).

**(ii) (2.5 marks)** List **all du-paths** of the variable `r` (for every DU pair, list all du-paths; note that a du-path must be both a **simple path** and **def-clear** with respect to `r`).

**(iii) (3 marks)** For **ADC (All-Defs)**, **AUC (All-Uses)** and **ADUP (All-DU-Paths)** respectively, construct a **set of test paths** that satisfies that criterion (give the node sequence + the concrete input array + the expected return value), and state how many test paths each one needs.

**(iv) (1 mark)** Write the **subsumption** relations among ADC, AUC and ADUP (which implies which), and state whether the numbers of test paths you obtained in (iii) are consistent with them.

---

# Q3 (7 marks, suggested 8 minutes)

**Topic**: JUnit assertion strength, statement / branch / condition coverage

```java
public static boolean canBorrow(int age, boolean member, int books) {
    if (age >= 18 && member && books < 3) {   // s1
        return true;                          // s2
    }
    return false;                             // s3
}
```

The existing JUnit 5 test set is T = {t_1, t_2, t_3}:

```java
@Test void t1() { assertTrue(canBorrow(20, true, 2));  }
@Test void t2() { assertFalse(canBorrow(15, true, 4)); }
@Test void t3() { assertNotNull(canBorrow(20, true, 1)); }
```

Convention for computing coverage: treat the 3 atomic clauses c_1, c_2, c_3 of the compound predicate `age >= 18 && member && books < 3` **each counted once according to the truth value of the input (ignore short-circuit evaluation order)**; c_1 = `age >= 18`, c_2 = `member`, c_3 = `books < 3`.

**(a) (5 marks)** For the test set T, compute respectively:

1. **statement coverage** (list the covered / uncovered statements, give the fraction and the percentage);
2. **branch (decision) coverage** (list, for each decision, whether both branches are taken);
3. **condition coverage** (for c_1, c_2, c_3 list their values on t_1, t_2, t_3 one by one, and give the number and percentage of covered clause-value pairs).

**(b) (1 mark)** In your results, statement and branch coverage are both 100%, but condition coverage is not. Explain **why branch coverage does not subsume condition coverage**, and point out **which clause and which value are missing** in this program.

**(c) (1 mark)** The assertion `assertNotNull(canBorrow(20, true, 1))` in test t_3 is a **weak assertion**. Explain why it is almost always true, and rewrite it as a **strong assertion**.

---

# Q4 (8 marks, suggested 8 minutes)

**Topic**: Randoop and feedback-directed random test generation, contracts, illegal / redundant inputs, regression tests

Consider the class below. Note that `lo <= hi` is an **implicit precondition**, and the constructor **does not check** it.

```java
public class Interval {
    private final int lo, hi;

    // implicit precondition: lo <= hi   (not checked!)
    public Interval(int lo, int hi) { this.lo = lo; this.hi = hi; }

    public Interval shift(int d)      { return new Interval(lo + d, hi + d); }
    public Interval intersect(Interval o) {
        return new Interval(Math.max(lo, o.lo), Math.min(hi, o.hi));
    }

    @Override public boolean equals(Object o) { /* equality based on lo and hi */ }
    @Override public int hashCode()           { /* based on lo and hi */ }
    @Override public String toString()        { return "[" + lo + "," + hi + "]"; }
}
```

Randoop incrementally generated the following 5 method-call sequences from the object pool C (`i1` etc. are the returned objects):

| # | Generated sequence | Note |
|---|---|---|
| s_1 | `Interval i1 = new Interval(0, 10);` | |
| s_2 | `Interval i2 = new Interval(7, 3);` | |
| s_3 | `Interval i3 = i1.shift(4);` | yields `[4,14]` |
| s_4 | `Interval i4 = i3.shift(-4);` | |
| s_5 | `Interval i5 = i1.intersect(new Interval(2, 6));` | |

**(a) (3 marks)** Classify s_1–s_5 as **legal / illegal / redundant** (for each give the verdict + a one-sentence reason), and explain which mechanism Randoop uses for each of the three classes (which class enters the pool C, which class is discarded, and on what basis).

**(b) (2 marks)** Which **oracles** can Randoop attach automatically (answer using the classification from the course: implicit / explicit, generic contract / regression)? Then explain one easily confused point: **what two different roles does `equals` play in this tool**?

**(c) (2 marks)** Suppose Randoop generated the regression assertion
`assertEquals("[2,6]", i5.toString());`
for s_5. Explain: what value does this assertion have **for this run**; and what risk does it carry **for future regression testing** (answer in terms of "where the oracle comes from").

**(d) (1 mark)** For `intersect`, write **one functional assertion that is stronger than the built-in contracts and does not depend on the current implementation**, and explain why it is stronger.

---

# Q5 (12 marks, suggested 15 minutes)

**Topic**: symbolic execution and concolic testing (path conditions, negation, constraint solving, concretisation, limitations)

Consider the program below. Here `f(x) = x*x - 4*x` is a **non-linear** function; in a real system it might be a call to an external API, and symbolic execution cannot look inside it.

```java
public static int bar(int x, int y) {
    int w = f(x);                    // w = x*x - 4*x   (non-linear / external function)
    if (w > 0 && y != 3) {           // L1
        if (y * x > 100) {           // L2
            assert false;            // L3  <- goal: make this assertion fail
        }
    }
    return w + y;
}
```

The initial (seed) input is `bar(5, 2)`.

**(a) (3 marks)** Write the trace of this **concrete execution** (the value of `w`, the truth value of every predicate, the return value), and the **symbolic path condition** PC (write it as a **conjunction of atoms**, not as one big `!(...)`).

**(b) (3 marks)** In order to reach `assert false`, **which** atomic condition in PC should be negated? Explain why. Then lay out the **solving** process: why can x stay 5 unchanged? What is the remaining constraint? What is the smallest integer value of y that solves it?

**(c) (2 marks)** Write down the new input, and **replay it step by step** (the truth value of each predicate per line), confirming that the assertion really fails.

**(d) (4 marks)** Answer the following two questions about limitations:

1. If instead we negate the first atomic condition of PC (i.e. require f(x) <= 0), what new input do we get? **Can** this new input trigger the assertion? What property of concolic does this illustrate?
2. List **4** main limitations of concolic / symbolic execution (one sentence each, at least one of them illustrated with this example).

---

# Q6 (6 marks, suggested 6 minutes)

**Topic**: search-based test generation (EvoSuite / genetic algorithm / fitness function / mutation-based oracle)

The three branches of the class under test (each taking its **true branch** as the coverage target):

| Branch | Predicate | Coverage target |
|---|---|---|
| b_1 | `a > 10` | make `a > 10` hold |
| b_2 | `b >= 5` | make `b >= 5` hold |
| b_3 | `c < 0`  | make `c < 0` hold |

EvoSuite's fitness (**smaller is fitter**):

f_B(T) = |F| - |F_T| + Σ_{b_k ∈ B} d(b_k, T),  where d(b_k, T) = v(min_{t ∈ T} d(b_k, t)),  v(z) = z / (z + 1)

Distance convention (c_0 = 0.1, and **if the branch is already covered by some test then d = 0**, with no added c_0):

d(a > 10) = max(0, 10 - a) + c_0,  d(b >= 5) = max(0, 5 - b) + c_0,  d(c < 0) = max(0, c - 0) + c_0

The class under test has |F| = 5 methods. Each of the two candidate suites contains 1 test, and **both cover only 2 methods** (i.e. |F_T| = 2):

| suite | Test | Input |
|---|---|---|
| T | t_1 | a = 12, b = 1, c = 40 |
| S | s_1 | a = 9, b = 4, c = 1 |

**(a) (3 marks)** Compute f_B(T) and f_B(S). You must write the intermediate values of d(b_k, t) and v(·) **branch by branch** (keep 3 decimal places).

**(b) (1.5 marks)** Which suite is fitter? Does it cover **fewer** or more branches? Is this consistent with the intuition that "**everyone is a little bit off** beats one perfect score with the rest hopelessly far"? Point out which part of the fitness formula produces this result.

**(c) (1.5 marks)** When the evolutionary process ends, **which** suite does EvoSuite deliver (the one with the highest coverage, or the one with the smallest fitness)? Why is it designed this way? (Then explain in one sentence what problem EvoSuite's **mutation-based oracle** solves.)

---

# Q7 (8 marks, suggested 11 minutes)

**Topic**: spectrum-based fault localisation (hand-computed Tarantula and ranking)

A program is cut into 8 statements S_1, …, S_8 and executed on 10 tests T_1, …, T_10. **T_1, T_2, T_3 fail; the rest pass.** The coverage matrix is as follows (● = this test executed that statement):

| Statement | T1 | T2 | T3 | T4 | T5 | T6 | T7 | T8 | T9 | T10 |
|---|---|---|---|---|---|---|---|---|---|---|
| S1 | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| S2 | ● | ● | ● | ● | ● | ● | ● | ● |  |  |
| S3 | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| S4 | ● | ● | ● | ● | ● | ● | ● |  |  |  |
| S5 | ● | ● | ● |  | ● |  |  |  |  |  |
| S6 | ● | ● |  | ● | ● | ● | ● |  |  |  |
| S7 |  |  |  | ● |  |  |  | ● | ● |  |
| S8 |  |  |  |  |  |  |  |  | ● | ● |

Tarantula's ranking function:

X = NEF / NF,  Y = NES / NS,  Tarantula = X / (X + Y)

**(a) (2 marks)** Write the values of NF and NS, and fill in NEF and NES for each of the 8 statements (as a table).

**(b) (3 marks)** Compute the Tarantula score of the 8 statements: **you must write X, Y and the final value for each** (keep 3 decimal places). If a 0/0 case occurs, state how you handle it.

**(c) (1.5 marks)** Give the **ranking table** (rank 1 to rank 8), and state the rule you use to break ties.

**(d) (0.5 mark)** Point out the most suspicious statement (rank 1) and explain in one sentence why it ranks first (using the numeric values of X and Y).

**(e) (1 mark)** In the matrix there is one **passing** test that follows **the same path** as a failing test (identical coverage spectrum); this is exactly **coincidental correctness**. Point out which test it is; and state: if this test were deleted from the statistics, what would the score of the rank-1 statement become?

---

# Q8 (8 marks, suggested 10 minutes)

**Topic**: mutation testing (kill matrix, equivalent mutant, mutation score, operators)

```java
public static int clamp10(int v) {
    int r;
    if (v < 0) {              // line a
        r = 0;                // line b
    } else if (v > 10) {      // line c
        r = 10;               // line d
    } else {
        r = v;                // line e
    }
    return r;
}
```

There are 6 mutants (each with **exactly one** change):

| Mutant | Change | Line changed |
|---|---|---|
| M_1 | `if (v < 0)` → `if (v <= 0)` | a |
| M_2 | `r = 0;` → `r = -1;` | b |
| M_3 | `if (v > 10)` → `if (v > 11)` | c |
| M_4 | `r = 10;` → `r = 9;` | d |
| M_5 | `r = v;` → `r = v - 1;` | e |
| M_6 | `if (v > 10)` → `if (v > 10 && v < 15)` | c |

Test set T = {T_1, T_2, T_3, T_4}:

| Test | Input | Expected output of the original program |
|---|---|---|
| T_1 | `clamp10(-3)` | 0 |
| T_2 | `clamp10(0)` | 0 |
| T_3 | `clamp10(6)` | 6 |
| T_4 | `clamp10(20)` | 10 |

**(a) (2 marks)** Fill in the **kill matrix** (6 rows × 4 columns; write "killed" in a cell or leave it blank; "killed" = **strongly killed**). Write the **actual outputs** of the original program and of every mutant on these 4 inputs (a table is recommended for checking). Also state the rule for deciding "killed" (is it "different on every test" or "different on at least one test"?).

**(b) (2 marks)** Which mutant is an **equivalent mutant**? Give a **proof** (you cannot just say "the tests fail to kill it"; you must argue equivalence for all inputs).

**(c) (2 marks)** Compute the **mutation score** MS, writing the numerator, the denominator and the reason. Then answer: if one more Deletion operator produced M_7 (delete the whole statement `r = v;` on line e, so that `javac` reports *"variable r might not have been initialized"*), how should M_7 be counted in the **numerator** and the **denominator** of MS? What is MS then?

**(d) (2 marks)** (i) Design a test input that kills M_3, and **verify it** (write the outputs of the original program and of the mutant). (ii) State which class of mutation operator M_1, M_3 and M_6 each belongs to (name one of the course's **5 AST-level operator classes**: Deletion / Insertion / Replacement / Adding If-Guard / Tightening Condition, and where possible give the corresponding traditional operator abbreviation).

---

# Q9 (8 marks, suggested 10 minutes)

**Topic**: automated program repair — plausible vs correct, overfitting, patch ranking

The requirement and the buggy implementation are as follows:

```java
// Requirement: if a is an empty array, return 0.0;
//              otherwise return the arithmetic mean of all elements in a.
public static double avg(int[] a) {
    int s = 0;
    for (int i = 0; i < a.length; i++) {
        s += a[i];
    }
    return s / a.length;      // BUG: integer division
}
```

The existing test set (**a very weak oracle**):

```java
@Test void t1() { assertEquals(3.0, avg(new int[]{2, 4}),   1e-9); }  // passes
@Test void t2() { assertEquals(1.5, avg(new int[]{1, 2}),   1e-9); }  // fails
```

An APR tool generated 4 candidate patches at `return s / a.length;`:

| Patch | Replaced statement |
|---|---|
| P_1 | `return (double) s / a.length;` |
| P_2 | `return s / 2.0;` |
| P_3 | `if (a.length == 2) return s / 2.0; return s / a.length;` |
| P_4 | `if (a.length == 0) return 0.0; return (double) s / a.length;` |

**(a) (2 marks)** For P_1–P_4 decide one by one whether each is **plausible** (passes all existing tests) and **correct** (semantically equivalent to the real fix), writing a 4-row table with a one-sentence reason for each.

**(b) (2 marks)** Design **one** new test input that **simultaneously** kills P_2 and P_3 (i.e. P_1, P_4 pass while P_2, P_3 fail). Write the expected output for that input, the actual outputs of P_2 and P_3 on that input, and explain what is wrong in **each** of them.

**(c) (2 marks)** P_1 and P_2 are both plausible but neither is correct, yet the **nature of their errors differs**. Name and explain these two kinds of error (one is "incomplete", the other is "overfitting"), and state the **premise** on which overfitting rests.

**(d) (2 marks)** The course gives two **fix selection** heuristics. Write out two of them, and explain how they would rank P_4 **before** P_2 (be concrete about this program's tests and change site).

---

# Q10 (7 marks, suggested 8 minutes)

**Topic**: LLM for SE — long tail, the two strategies, limitations, validation

An LLM generated code for the following requirement:

> **Requirement**: given a list of integers `nums` sorted in **non-decreasing** order, return the number of **distinct values** in it. Return 0 for an empty list.
> Example: `[1,2,2,3]` → `3`; `[5]` → `1`; `[]` → `0`.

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

**(a) (2 marks)** By hand, compute the **actual outputs** of `count_distinct([1, 2, 2, 3])` and `count_distinct([5])`, compare them with the expected outputs, and point out the **fault** in the code (one sentence making clear which step's logic is wrong).

**(b) (2 marks)** This code "looks very much correct". Point out which LLM **limitation** listed in the course it embodies (give the name of the limitation), and use this example to explain the **mechanism** of that limitation (why does it write code with the "right shape, wrong semantics"?). Then explain: why does "passing the test `[]`" not show that it is correct?

**(c) (2 marks)** The course gives **two strategies** for dealing with the long tail. Write the name and core idea of each, and explain **concretely** how to use **Strategy 1** on this task to automatically find the failing test `[5]` (you must give 3 steps: infer intent → generate reference → differential testing).

**(d) (1 mark)** Of the course's four pieces of advice, which one directly addresses "do not trust the LLM's own claim that it is right"? Write that advice, and explain how to carry it out in this example.

---

# Q11 (8 marks, suggested 10 minutes)

**Topic**: Harness Engineering — Agent = LLM + Harness, the four elements, the six components, CoALA memory, AGENTS.md vs SKILL.md, the Loop/Graph/Harness three layers

**(a) (2.5 marks)** Write the **four core elements** of an agent harness (English name + one-sentence responsibility), and for each point out in one word the engineering / protocol concept it corresponds to (Loop Engineering / Context Engineering / MCP / Graph Engineering). Finally, explain the essence of a harness in one sentence ("it turns what kind of model into what kind of agent").

**(b) (2 marks)** An agent for "strengthening weak assertions" shows two symptoms after its 2nd attempt:
1. It repeatedly submits **the same** assertion with the same expectation and no new evidence;
2. To "make the tests pass" it directly modifies the program under test, `ReportWriter.java`.

Point out which of the **six harness components** is **missing or failing** in each symptom, and give one concrete fix for each.

**(c) (1.5 marks)** Using the **CoALA** memory taxonomy, assign the following 4 artifacts to one of **Working / Semantic / Procedural / Episodic** (one-sentence reason each):

| # | artifact |
|---|---|
| ① | this round's prompt + the structured observation of the latest `RUN_TESTS` |
| ② | "Scope Boundaries: do not modify the PUT when the task is only to strengthen tests" in `AGENTS.md` |
| ③ | the 5-step workflow in `skills/write-tests/SKILL.md` |
| ④ | the failure traces and self-reflection notes of the first 3 attempts in the Logger |

Also write the **two key differences between `AGENTS.md` and `SKILL.md`** (loading time + memory category).

**(d) (2 marks)** Use a table to compare the three layers **Harness Engineering / Loop Engineering / Graph Engineering** (4 rows: Objective, Scope, What it does NOT mandate, Typical failure). Then answer in 2–3 sentences: **merely drawing the workflow as a graph** — why is that **not enough** to guarantee a reliable agent? Give one concrete counterexample from this task (strengthening weak assertions).

---

**— End of paper · 11 questions / 100 marks —**
