# ARIN5305 Mock Paper A · Answers and Marking Scheme

> How to use
> 1. Each question first gives the **model answer** (with all intermediate values), then the **marking-point breakdown**, and finally the **common mistakes**.
> 2. The marks for calculation questions are awarded for the **intermediate values**: writing only the final number earns at most half of that part's marks.
> 3. All values use 3 decimal places; percentages 1 decimal place. If a student rounds to 2 places with correct working, **no marks are deducted**.
> 4. Anything marked `[Key point]` is a sentence that "earns nothing if it is missing".

---

## Q1 (10 marks) Basic concepts

### Model answer

**(a) (3 marks)**

- **Fault**: `int m = 0;` on L1. The initial value is 0 instead of the first element of the array (it should be `int m = x[0];`). Consequence: when **all elements are ≤ 0**, 0 "wins" and the returned value is wrong.
- **First error state** (given test x = [-5, -2, -9]):

  At the moment **L1 has finished executing and L2 has not yet been executed**, the state is

  (x = [-5,-2,-9], m = 0, i not yet defined, PC = L2)

  whereas the **correct** state should be

  (x = [-5,-2,-9], m = -5, i not yet defined, PC = L2)

  The two already differ in m ⇒ the infection happens at this moment.

  > If you write "the first complete observable iteration state" as (x = [-5,-2,-9], m = 0, i = 0, PC = L3) (correct would be m = -5), you also get full marks.

- **Failure**: it **does occur**. It returns `0` while `-2` is expected. The cause is not "the loop never ran" but that m was never updated by any element (no element is > 0).

**(b) (2 marks)**

| | Test input | Verdict | Reason |
|---|---|---|---|
| (i) executes the fault but **no** error | `x = [0, 3]` | no error | L1 gives m = 0, while the correct initial value is m = x[0] = 0 — **the two states are completely identical** ⇒ no infection. Afterwards 3 > 0 updates m to 3 and it returns 3 ✓ |
| (ii) has an error but **no** failure | `x = [7, 3]` | error, no failure | At L1, m = 0 ≠ 7 ⇒ **already infected**; but on the first loop iteration 7 > 0 immediately changes m to 7, so the erroneous state is **repaired by a later assignment** and it returns 7 = the maximum ✓ |

**(c) (2 marks)** For the given test x = [-5,-2,-9]:

| RIP | Fact in this test | Satisfied |
|---|---|---|
| **R**eachability | L1 is the first statement of the method, so it is always executed | ✅ |
| **I**nfection | m = 0, whereas it should be m = -5 (-5 ≠ 0) ⇒ the internal state is wrong | ✅ |
| **P**ropagation | All three elements are ≤ 0, so `x[i] > m` is always false ⇒ the wrong m = 0 propagates all the way to `return` and the output 0 ≠ -2 | ✅ |

⇒ all three conditions hold ⇒ **failure**.

The test `[7,3]` from (b)(ii) violates **Propagation**: the erroneous state is produced, but it is overwritten/repaired by later statements and never propagates to the output. (This also shows that **an error does not necessarily lead to a failure**.)

**(d) (3 marks)**

1. **Static vs dynamic**: static analysis **does not execute** the program (code review, data-flow analysis, abstract interpretation, type checking); dynamic analysis **executes it with real inputs** (testing). For this program: static analysis can infer from `m = 0` and the loop body `if (x[i] > m)` that "an all-negative input returns 0" (without running anything); dynamic analysis runs `[-5,-2,-9]` and actually gets `0`, giving direct **evidence** of the failure. Static analysis may report false positives/negatives and gives no concrete input; dynamic analysis is only responsible for the inputs it actually executed.
2. **Testing vs debugging**: **testing = finding inputs that make the program fail** (this test `[-5,-2,-9]`); **debugging = starting from one failure and searching for the fault** (from the returned value 0 back to "m was never assigned", and then back to the initial value on L1).
3. **Oracle**: an oracle is the mechanism that decides "is the result of this execution correct". The oracle here is **the expected value `-2`**, which comes from the **specification** (`// Effects: ... return the largest element of x`), **not** from the program output. Without that specification, the returned value 0 "looks perfectly normal" and the test could only detect crashes/exceptions, not this bug.

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 3 | fault located at L1 and stating "should take x[0]" **1**; first error state writes m = 0 and **also gives the correct m = -5** and **the PC** **1.5** (missing PC −0.5, missing "correct state" −0.5); failure judged as "occurs" **0.5** |
| (b) | 2 | **1** per test: verdict 0.5 + reason 0.5. The reason must mention "the states are identical" (i) or "repaired by a later assignment" (ii) |
| (c) | 2 | 0.5 each for R/I/P (must use the concrete numbers of this test); pointing out that (b)(ii) violates **P** **0.5** |
| (d) | 3 | 1 mark each. The third must mention that **the oracle comes from the specification**; saying only "the expected value is -2" earns 0.5 |

### Common mistakes

1. **Calling the fault an error**: "`m = 0` is an error" — wrong. A fault is a **static defect in the code**; an error is an **erroneous runtime state**.
2. **Writing the error state without the PC** (or just "m is wrong"). The question explicitly asks for the "complete state"; this is a fixed marking point for Ex-Test1-style questions, and omitting the PC loses marks outright.
3. Believing (b)(ii) **does not exist**. As soon as you think of "the error is overwritten by a later assignment/branch", such a test exists; that is exactly the value of Propagation in RIP.

---

## Q2(a) (10 marks) Graph coverage

### Model answer

**(i) (2 marks)**

- **NC**: TR_NC = {0, 1, 2, 3, 4, 5, 6, 7} (8 requirements).
- **EC**: TR_EC = {(0,1), (1,2), (2,3), (2,5), (3,4), (4,2), (5,6), (5,7)} (8 requirements).
- **EC ⇒ NC holds**: touring an edge necessarily visits both of its endpoints; this graph has no isolated node, so covering all edges ⇒ covering all nodes.
- **NC ⇒ EC does not hold in general**: the counterexample is a graph for "`if (c) S;` with no else" — walking only the false branch already covers every node, but the edge of the true branch is never toured.
- **But for this particular graph**: covering nodes 3 and 4 requires (2,3), (3,4), (4,2); covering 6 and 7 requires (5,6), (5,7); and reaching 5 requires (2,5), while reaching 2 requires (1,2) and (0,1). Hence **covering all nodes necessarily covers all 8 edges**, and on this graph NC and EC are **equivalent** (this is a degenerate case, not a general rule).

**(ii) (2 marks)** There are **9** subpaths of length 2:

[0,1,2], [1,2,3], [1,2,5], [2,3,4], [2,5,6], [2,5,7], [3,4,2], [4,2,3], [4,2,5]

- **EPC subsumes EC**: holds. Every edge is contained in at least one edge-pair, and touring an edge-pair necessarily tours its two edges.
- **PPC subsumes EPC**: holds. Every edge-pair is a subpath of some simple path, and any simple path is contained in some prime path; touring a prime path tours all of its subpaths (slides: PPC subsumes NC, EC, EPC).

**(iii) (3 marks)** **8 prime paths in total**:

| # | Prime path | Note |
|---|---|---|
| 1 | [0,1,2,3,4] | 4→2 would revisit 2, so it cannot be extended ⇒ terminates |
| 2 | [0,1,2,5,6] | reaches final node 6 |
| 3 | [0,1,2,5,7] | reaches final node 7 |
| 4 | [2,3,4,2] | loop (executed at least once) |
| 5 | [3,4,2,3] | rotation of the loop |
| 6 | [4,2,3,4] | rotation of the loop |
| 7 | [3,4,2,5,6] | after one round, exit from 3 to 6 |
| 8 | [3,4,2,5,7] | after one round, exit from 3 to 7 |

> Derivation: first enumerate all simple paths (length ≤ 8), then delete those that are a proper subpath of another. All paths of length ≤ 3 (such as [2,3,4], [4,2], [5,6], [2,5,6]) are contained in one of the 8 above, so none is prime.
> Note that the three **rotations** of the loop all count as different prime paths (just as the slides list [4,5,4] and [5,4,5] together).

**(iv) (2 marks)** Test paths for PPC (**need not be simple**):

| # | Test path | Input `a` | Expected return | Prime paths toured |
|---|---|---|---|---|
| t_1 | [0,1,2,5,7] | `[]` | 0 | #3 |
| t_2 | [0,1,2,3,4,2,3,4,2,5,7] | `[3,4]` (s = 7 ≤ 10) | 0 | #1, #4, #5, #6, #8 |
| t_3 | [0,1,2,3,4,2,5,6] | `[15]` (s = 15 > 10) | 15 | #1, #7 |

**(v) (1 mark)** **No.** The one that cannot be toured is **[0,1,2,5,6]** (#2 in the table). Reason: touring it requires the subpath [0,1,2,5], i.e. taking edge (2,5) (the loop executes **zero** times); but zero iterations means s is still its initial value 0, whereas edge (5,6) requires s > 10 — a contradiction. It is therefore an **infeasible test requirement**.

> Conclusion: PPC cannot be satisfied 100% on this graph; the standard treatment is to mark that TR as infeasible and ensure the other 7 are toured (t_1, t_2, t_3 above achieve this). "Whether all TRs are feasible" is in general **undecidable**; you can only argue for a specific TR.

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (i) | 2 | NC set 0.5; EC set 0.5; the two directions 0.5 each ("EC⇒NC holds" + "NC⇒EC does not hold"). **Listing only the sets without answering the directions earns at most 1** |
| (ii) | 2 | the 9 edge-pairs **1.5** (missing 1–2 −0.5; missing entry edge-pairs such as [1,2,5] or [1,2,3] −1); the two subsumption judgements 0.25 each |
| (iii) | 3 | the 8 prime paths **2.5** (one missing −0.4, a missing loop rotation −0.5); the total "8" **0.5**; **writing "8 in total" without listing them all earns nothing** |
| (iv) | 2 | the three test paths 0.5 each (the node sequence must match the graph); the corresponding inputs + expected return values 0.5 |
| (v) | 1 | pointing out [0,1,2,5,6] **0.5**; giving "zero iterations ⇒ s = 0, contradicting s > 10" **0.5**. Saying only "infeasible" without explanation earns 0 |

### Common mistakes

1. **EPC missing [1,2,3] and [1,2,5]**: these two are the "loop entry" edge-pairs; many people list only from node 2 and forget node 1.
2. **Confusing prime paths with simple paths**: [2,3,4] and [0,1,2] are simple but **not prime** (they are contained in a longer path).
3. **Using only simple paths as PPC test paths**: something like [0,1,2,3,4,2,5,7] necessarily repeats node 2 — a test path **may visit a node several times**, which is one of the points tested here.
4. Forcing an "input" for the infeasible [0,1,2,5,6] (e.g. claiming `a=[15]` takes [0,1,2,5,6]) — `a=[15]` first goes through nodes 3 and 4, so the path is [0,1,2,3,4,2,5,6].

---

## Q2(b) (8 marks) Data-flow coverage

### Model answer

**(i) (1.5 marks)**

def(r) = {0, 4},  use(r) = {4, 6}

DU pairs (r): (0,4), (0,6), (4,4), (4,6) — **4** pairs in total.

> Note: (4,4) is a legitimate DU pair (defined in one round, used at 4 in the next round); (0,4) exists only when "the first round goes 3→4".

**(ii) (2.5 marks)** The variable r has **6 du-paths**:

| DU pair | du-paths |
|---|---|
| (0,4) | [0,1,2,3,4] |
| (0,6) | [0,1,2,6]; [0,1,2,3,6] |
| (4,4) | [4,5,2,3,4] |
| (4,6) | [4,5,2,6]; [4,5,2,3,6] |

> Why (0,6) has two: from 0 to 6 there are two **def-clear** (not redefining r) simple paths — the loop running zero times (2→6), and "break on the first round" (2→3→6, where 3 is the true branch of `x[i] < 0`).
> Why (4,4) has only one: starting from 4, not passing through 6 (6 is the final node — once you leave you cannot come back), and staying simple until returning to 4, the only way is 4→5→2→3→4; if you leave 4 via 5→2 straight out (→6) you can never reach 4 again. [4,5,2,3,4] is both simple and def-clear.
> Why [0,1,2,3,4] cannot be extended to 6: going on 4→5→2 revisits 2 and breaks simplicity.

**(iii) (3 marks)**

**ADC** (2 defs: 0 and 4) — **1 test path** suffices:

| Test path | Input | Return | def → some use covered |
|---|---|---|---|
| [0,1,2,3,4,5,2,6] | `[2]` | 2 | def 0 → use 4 (via [0,1,2,3,4]); def 4 → use 6 (via [4,5,2,6]) |

**AUC** (4 DU pairs) — **2 test paths**:

| Test path | Input | Return | DU pairs covered |
|---|---|---|---|
| p_1 = [0,1,2,6] | `[]` | 0 | (0,6) |
| p_2 = [0,1,2,3,4,5,2,3,4,5,2,6] | `[2,4]` | 6 | (0,4), (4,4), (4,6) |

**ADUP** (all 6 du-paths must be toured) — **4 test paths**:

| Test path | Input | Return | du-paths toured |
|---|---|---|---|
| q_1 = [0,1,2,6] | `[]` | 0 | [0,1,2,6] |
| q_2 = [0,1,2,3,6] | `[-5]` | 0 | [0,1,2,3,6] |
| q_3 = [0,1,2,3,4,5,2,3,4,5,2,6] | `[2,4]` | 6 | [0,1,2,3,4], [4,5,2,3,4], [4,5,2,6] (exits after the second 4) |
| q_4 = [0,1,2,3,4,5,2,3,6] | `[2,-5]` | 2 | [4,5,2,3,6] |

> The walk for q_4: x[0] = 2 ≥ 0 → r = 2, i = 1; x[1] = -5 < 0 → **break** → straight to 6.

**(iv) (1 mark)**

ADUP ⟹ AUC ⟹ ADC

(ADUP implies AUC implies ADC; none of the reverse implications holds.) The numbers of test paths 1 < 2 < 4 are **consistent** with this: the stronger the criterion, the more requirements there are and the more test paths are needed.

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (i) | 1.5 | def and use sets 0.25 each; the 4 DU pairs 1 in total (one missing/extra −0.25) |
| (ii) | 2.5 | 0.4 per du-path for the 6; the other 0.1 for "noting which DU pair each belongs to". **Writing [0,1,2,3,4] but missing the two (0,6) variants caps this part at 1.5** |
| (iii) | 3 | ADC 1 (path + stating def 0 and def 4 are covered); AUC 1 (must include p_1, otherwise (0,6) is missing); ADUP 1 (must include all 4; missing q_2 or q_4 loses all of it) |
| (iv) | 1 | the double arrow 0.5; "the path counts are consistent" 0.5 (saying only "consistent" without why earns 0.5) |

### Common mistakes

1. **Treating a non-def-clear path as a du-path**: e.g. using [0,1,2,3,4,5,2,6] for (0,6) — it passes through 4, where r is redefined, so it is **not** def-clear and does not count as a du-path for (0,6).
2. **Giving only the 2 AUC paths for ADUP**: missing the other variants of (0,6) and (4,6) shows you have not really distinguished AUC from ADUP.
3. **Forgetting that a test path may repeat nodes**: node 2 appearing 3 times in q_3 is allowed (du-paths must be simple, test paths need not be).

---

## Q3 (7 marks) JUnit and coverage

### Model answer

**(a) (5 marks)**

**1. Statement coverage**

Executable statements: s_1 (`if`), s_2 (`return true`), s_3 (`return false`).

| Statement | t_1 | t_2 | t_3 | Covered |
|---|---|---|---|---|
| s_1 | ✓ | ✓ | ✓ | ✅ |
| s_2 | ✓ | — | ✓ | ✅ |
| s_3 | — | ✓ | — | ✅ |

statement coverage = 3/3 = 100.0%

**2. Branch (decision) coverage**: there is only 1 decision (the `if`).

| Branch | Taken by |
|---|---|
| true | t_1, t_3 |
| false | t_2 |

branch coverage = 2/2 = 100.0%

**3. Condition coverage** (three atomic clauses, ignoring short-circuit, each counted once by the input's truth value)

| Clause | t_1 | t_2 | t_3 | Values taken | 2/2? |
|---|---|---|---|---|---|
| c_1: `age >= 18` | T | F | T | {T, F} | ✅ |
| c_2: `member` | T | T | T | {T} | ❌ F missing |
| c_3: `books < 3` | T | F | T | {T, F} | ✅ |

condition coverage = 5/6 = 83.3%

**(b) (1 mark)**

- **Branch coverage only looks at the truth value of the whole predicate**: it only requires the `if` to be true once and false once. **A compound predicate can still be true overall and false overall while some clause never takes one of its values**, so branch coverage **does not subsume** condition coverage.
- What is missing here is **false** for c_2 = `member`: in t_1–t_3 `member` is always `true`.
- How to fix: add `canBorrow(20, false, 2)` (c_1 = T, c_2 = F, c_3 = T, the predicate is false ⇒ it still takes `return false`, so statement/branch stay at 100%), and condition reaches 6/6 = 100%.

**(c) (1 mark)**

- The argument of `assertNotNull(canBorrow(...))` is a **`boolean`**, which is **autoboxed into `Boolean`** when passed to the assertion. `canBorrow` can only return `true` or `false`, and the boxed result is **never null** ⇒ the assertion is **always true**, so writing it is equivalent to not writing it. It is **completely blind** to faults of the "wrong return value" kind (e.g. writing `books < 3` as `books <= 3`).
- Strong assertion: `assertEquals(true, canBorrow(20, true, 1));` or `assertTrue(canBorrow(20, true, 1));` (the former is better: it pins down the expected value explicitly).

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a)-1 | 1.5 | coverage table of the three statements 0.75; fraction and percentage 0.75 (writing "3/3" without converting to a percentage is not penalised) |
| (a)-2 | 1.5 | who takes the true/false branches 0.75; 2/2 = 100% 0.75 |
| (a)-3 | 2 | the value table of the three clauses 1.25 (about 0.4 per row); 5/6, 83.3% 0.75 |
| (b) | 1 | "branch only looks at the truth value of the whole predicate" **0.5**; pointing out that c_2's **F** is missing **0.5** (answering "the false of membership is missing" is enough) |
| (c) | 1 | pointing out "a boxed boolean is never null / the assertion is always true" **0.5**; rewriting it as `assertEquals(true, …)` or `assertTrue(…)` **0.5** |

### Common mistakes

1. **Computing condition coverage as 6/6**: thinking "in t_2 `member` took part in short-circuiting so it counts as F". Under the question's convention (ignore short-circuit, count each by the input truth value), the input value of `member` in t_2 is `true`, so it is still T.
2. **Claiming that condition coverage implies branch coverage**: the actual relation is **condition ⇏ branch** (all clauses may have taken T/F while the whole still takes only one value, e.g. `a && !a`), and **branch ⇏ condition** (this question is the counterexample: branch 100%, condition 83.3%). Neither implies the other.
3. Thinking `assertNotNull` can detect a null return — this method returns `boolean`, which **cannot** be null; that assertion is a "fake test".

---

## Q4 (8 marks) Randoop

### Model answer

**(a) (3 marks)**

| Sequence | Class | Reason | Randoop's handling |
|---|---|---|---|
| s_1 `new Interval(0,10)` | **legal** | satisfies the implicit precondition lo ≤ hi | the new object enters the pool C; regression assertions are generated |
| s_2 `new Interval(7,3)` | **illegal** | violates the implicit precondition lo ≤ hi (7 > 3) | **discarded** (pruned), otherwise it would produce a **spurious failure** (a false positive: treating a "legal but undocumented" call as a bug) |
| s_3 `i1.shift(4)` → `[4,14]` | **legal** | 4 ≤ 14, and it is not equivalent to an existing object | enters C; the sequence can be extended further |
| s_4 `i3.shift(-4)` → `[0,10]` | **redundant** | the result is **`equals`** to the existing i1 (`[0,10]`) in C | **discarded** (equality pruning), avoiding a mass of duplicate tests |
| s_5 `i1.intersect(new Interval(2,6))` → `[2,6]` | **legal** | max(0,2) = 2 ≤ min(10,6) = 6 | enters C |

Summary of the three mechanisms: **legal → enters the pool and is used for further incremental composition**; **illegal → discarded after a precondition check**; **redundant → discarded after an `equals` comparison**. This is the source of the "feedback" in "feedback-directed": the result of execution (whether an exception is thrown, whether the object is equivalent to one in the pool) decides whether a candidate term may enter the pool.

**(b) (2 marks)**

- **Implicit oracles**: crash / throwing an exception (no assertion needed).
- **Explicit oracles — generic contracts**: `equals` (reflexive, symmetric, transitive, `equals(null)=false`, does not throw), `hashCode` (consistent with equals, does not throw), `toString` (does not return null, does not throw), `clone` (does not throw `CloneNotSupportedException`), `compareTo` (reflexive/antisymmetric/transitive/consistent with equals). **5 built-in contracts** in total.
- **Explicit oracles — regression**: freezing the current actual output as an `assertEquals`.

**`equals`'s dual role (the easily confused point)**:
1. **Pruning tool**: deciding whether a new object is "equivalent" to an existing object in the pool, and discarding the sequence if so (s_4 belongs to this class);
2. **The contract being checked (oracle)**: checking whether the implementation satisfies the mathematical properties of equals (reflexive/symmetric/transitive/consistent with hashCode).
> The two are **different uses**: the former is "simplifying the equivalence classes of inputs", only the latter is "deciding right or wrong".

**(c) (2 marks)**

- **Value for this run**: `assertEquals("[2,6]", i5.toString())` records "the behaviour of the current version", i.e. a **change-detection baseline** (snapshot). If `toString` or `intersect` behaves differently after an upgrade, this assertion fails ⇒ it catches **regressions**.
- **Risk for future regression**: the oracle comes from **the output of the current program**, not from the specification. If `intersect` is already wrong today (e.g. `max` written as `min`, giving `[0,6]`), the assertion **freezes the bug as "correct behaviour"** ("turning an error into a specification"); when someone later fixes it, **this test fails**. Moreover it cannot decide at all whether "[2,6] is the correct intersection" ⇒ a **functional oracle** (an expected value derived from the specification) or manual judgement is needed.

**(d) (1 mark)** Example:

```java
assertEquals(new Interval(2, 6), i1.intersect(new Interval(2, 6)));
// or assert the specification directly:
assertEquals(2, i1.intersect(new Interval(2, 6)).lo());  // lo = max(lo1, lo2)
```

Why it is stronger: the expected value is derived from the **specification** intersect([l_1,h_1],[l_2,h_2]) = [max(l_1,l_2), min(h_1,h_2)], not copied from the current output; so when the implementation writes `Math.max` wrongly, or mishandles the boundary (l_2 > h_1, empty intersection), this assertion fails, whereas the regression assertion does not.

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 3 | 0.4 each for the 5 (class 0.2 + reason 0.2); the handling mechanisms of the three classes 1 (0.33 each) |
| (b) | 2 | the 5 built-in contracts 1 (4–5 of them earn full marks); **`equals`'s dual role 1** (saying only "used for equality" earns 0.5; missing the "contract checking" half loses 0.5) |
| (c) | 2 | the value of the regression baseline 0.75; the risk of "freezing the bug as a specification" 1.25 (writing only "the assertion may be wrong" earns 0.5) |
| (d) | 1 | the assertion based on the specification 0.5; explaining "why it is stronger" (it can kill the wrong implementation / the boundary) 0.5 |

### Common mistakes

1. **Confusing redundant with illegal**: s_4 is **legal but redundant** (`equals` equality), s_2 **violates the precondition** (illegal). The pruning criteria differ (`equals` vs precondition).
2. **Treating `equals` pruning as an oracle**: when `equals` is used to "deduplicate", it does not decide "whether the program is correct"; only **contract checking** (reflexive/symmetric/transitive…) is an oracle.
3. Believing a regression assertion "verifies correctness": it only freezes the status quo and can do nothing about **existing bugs**.

---

## Q5 (12 marks) Symbolic execution and concolic

### Model answer

**(a) (3 marks)** Concrete execution of `bar(5, 2)`:

| Variable / predicate | Value |
|---|---|
| x, y | 5, 2 |
| w = f(5) = 25 - 20 | **5** |
| w > 0 | **true** |
| y ≠ 3 | **true** (2 ≠ 3) |
| y · x = 2 · 5 = 10 > 100 | **false** |
| enters `assert false`? | **no** |
| returns w + y | 5 + 2 = **7** |

**Symbolic path condition** (a conjunction of atoms, each taken as true/negated according to the branch actually taken):

PC = ⟨ f(X) > 0,  Y ≠ 3,  ¬(Y · X > 100) ⟩

At (X,Y) = (5,2) it evaluates to ⟨T, T, F⟩; it is equivalent to the single formula ¬(f(X) > 0 ∧ Y ≠ 3 ∧ Y · X > 100).

**(b) (3 marks)**

- **Which one to negate**: negate **the last branch decision that was evaluated**, i.e. ¬(Y · X > 100) ⟶ (Y · X > 100), and **keep the prefix** f(X) > 0 ∧ Y ≠ 3.
  - Why: ① the prefix **shares a long prefix** with the seed execution's path, so the prefix is already satisfied by a concrete input and the new path is **most likely feasible**; ② negating a later decision only changes the last branch, so the search cost is the smallest. (If you negate an earlier decision, all constraints outside the prefix are invalidated and the new path is often unreachable.)
- **Why X can stay 5**: f(X) is a **non-linear / external function** and a linear solver cannot handle it; but this concrete execution has already **proved** that f(5) = 5 > 0 is true. Concolic's approach is **concretisation**: replace this subexpression with the **actual return value** from this execution, so f(X) degrades to the constant 5 and the prefix constraint is satisfied automatically.
- **Remaining constraint and solution**:

5 · Y > 100 ⟹ Y > 20 ⟹ Y_min = 21

**(c) (2 marks)** The new input is **`bar(5, 21)`**; step-by-step replay:

| Step | Computation | Result |
|---|---|---|
| w = f(5) | 25 - 20 | 5 |
| w > 0 | 5 > 0 | T |
| y ≠ 3 | 21 ≠ 3 | T |
| y · x | 21 × 5 = 105 | 105 > 100 ⇒ **T** |
| enters `if` | | ✅ |

⇒ `assert false` **is executed ⇒ the assertion fails**, and two tests (`(5,2)`, `(5,21)`) already catch this bug.

**(d) (4 marks)**

**1. Negate the first atomic condition** (requiring f(X) ≤ 0):

X² - 4X ≤ 0  ⟺  X(X - 4) ≤ 0  ⟺  0 ≤ X ≤ 4

Take X = 2 (Y arbitrary, e.g. 2): w = f(2) = 4 - 8 = -4 ≤ 0 ⇒ the outer `if` is false ⇒ it directly `return -4+2 = -2`, and **the assertion can never be triggered**.

The properties this illustrates:
- **A feasible path obtained by negation is not necessarily a useful path**: the new input executes, but it does not lead to the target; concolic only guarantees "covers a new path", not "covers the target statement".
- Hence you need a heuristic for **choosing which branch to negate** (usually trying from the last decision backwards), and you need to combine target-directed search (fitness / coverage) with concolic.
- It also shows that negating an earlier decision requires solving harder constraints (here a quadratic constraint; if f were an external API it would be **impossible to solve at all**).

**2. Four main limitations** (1 mark each, any four):

| # | Limitation | Illustration with this example |
|---|---|---|
| L1 | **Path explosion** | every extra branch doubles the number of paths; `bar` already has 8 paths for 3 predicates, and real programs cannot be exhausted |
| L2 | **Non-linear / external calls** | f(X) = X² - 4X cannot be solved by a linear solver, and if f were an external API you could not get inside it at all ⇒ only concretisation is possible, **sacrificing completeness** (a concretised degree of freedom can never be flipped back) |
| L3 | **Cannot prove "there is no bug"** | concolic only covers the paths it reaches; about the paths it does not reach (especially suspicious branches that are unsat) it says nothing. Symbolic execution must solve the whole tree to claim "unreachable", and that cost is usually prohibitive |
| L4 | **Depends on a good initial seed / the solver may time out** | the seed (5,2) here happens to be "just a little short" (only y is not large enough), which is why it is useful; if the seed were (0,0), w = 0 cannot even get past the first level |
| L5 | (optional) **Concretisation distorts the constraints** | after replacing with f(5) = 5 we only explore around X = 5, and other values of X are frozen |

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 3 | the concrete execution table (w, the 3 predicates, the return value) **1.5**; the three atoms of PC **1.5** (writing it as one big `!(...)` −0.5; missing Y ≠ 3 −0.5) |
| (b) | 3 | **pointing out that the "last" one is negated** (and stating the prefix is kept) **1**; **the reason for concretisation** (non-linear/external function + the prefix is already satisfied) **1**; solving Y > 20, Y_min = 21 **1** |
| (c) | 2 | the new input (5,21) 0.5; the step-by-step replay 1.5 (must show 105 > 100) |
| (d) | 4 | question 1 = 2 (solving 0 ≤ X ≤ 4 **1**, verifying it does not trigger **0.5**, stating the property **0.5**); question 2: 0.5 for each of the four limitations |

### Common mistakes

1. **Negating the three atomic conditions as a whole** (negating ¬(f(X) > 0 ∧ Y ≠ 3 ∧ YX > 100) directly) — that gives the complement of the original path, which is almost unreachable. Concolic negates **one** decision only and keeps the prefix.
2. **Negating the wrong condition**: negating f(X) > 0 (the first one) gives X ∈ [0,4], and this path cannot reach the assertion at all — the correct answer here is to negate the last one.
3. **Giving a solution that violates the prefix**: e.g. solving only Y · X > 100 to get X = 1, Y = 101 (w = -3 ≤ 0, still cannot get in). **The prefix must be satisfied as well.**
4. **Omitting "why X can still be 5"**: this is concolic's **entire selling point** (concretisation); omitting it means you have not answered the second half of part (b).

---

## Q6 (6 marks) Search-based generation

### Model answer

**(a) (3 marks)**

For T (a = 12, b = 1, c = 40):

| Branch | d(b_k, t_1) | v = d/(d+1) | Note |
|---|---|---|---|
| b_1: `a>10` | already covered (12 > 10) | d = 0, v = 0.000 | covered ⇒ d = 0 |
| b_2: `b>=5` | 5 - 1 + 0.1 = 4.1 | 4.1/5.1 = 0.80392 | off by 4 plus crossing the boundary |
| b_3: `c<0` | 40 - 0 + 0.1 = 40.1 | 40.1/41.1 = 0.97567 | off by 40, almost "hopeless" |

f_B(T) = (5 - 2) + (0 + 0.80392 + 0.97567) = 3 + 1.77959 = **4.77959 ≈ 4.780**

For S (a = 9, b = 4, c = 1):

| Branch | d(b_k, s_1) | v |
|---|---|---|
| b_1: `a>10` | 10 - 9 + 0.1 = 1.1 | 1.1/2.1 = 0.52381 |
| b_2: `b>=5` | 5 - 4 + 0.1 = 1.1 | 0.52381 |
| b_3: `c<0` | 1 - 0 + 0.1 = 1.1 | 0.52381 |

f_B(S) = (5 - 2) + 3 × 0.52381 = 3 + 1.57143 = **4.57143 ≈ 4.571**

**(b) (1.5 marks)**

- **S is fitter** (4.571 < 4.780).
- **S covers 0 branches, T covers 1 branch** — S covers **fewer** yet is fitter. This is **entirely consistent** with the intuition that "**everyone a little bit off** beats 'one perfect score with the rest hopelessly far'": T is distance 40 away on b_3 (v = 0.976) and provides almost no gradient; all three of S's branches are only 1 away (each v ≈ 0.524).
- What does the work is **the distance term Σ_{b_k} d(b_k, T)**: T's distance sum 1.780 > S's 1.571. The method-coverage term |F| - |F_T| is **the same on both sides (both = 3)** here, so it does not take part in the comparison.

**(c) (1.5 marks)**

- **What is delivered is the test suite with the highest coverage, not the one with the smallest fitness.** The original text says explicitly: *Select among these test suites the one with the highest coverage (not smallest fitness value)*.
- Reason: the fitness contains a **distance term** in order to give the search a **gradient** (hill climbing); it is a **guidance signal**, not the delivery objective. The delivery objective is coverage (branch by default).
- **Mutation-based oracle**: generate mutants → generate/optimise tests with "can it kill the mutant" as the objective → generate and **minimise the assertion set** from the mutants. It turns "is the assertion strong enough", a question that cannot be decided automatically, into "can this assertion distinguish the mutant from the original", which is decidable, thereby solving both "where do the tests come from" and "where do the asserts come from".

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 3 | f_B(T) 1.5 (0.25 per d, 0.15 per v, 0.3 for the sum); f_B(S) 1.5 (same structure). **Omitting the |F| - |F_T| = 3 term −0.5** |
| (b) | 1.5 | judging S fitter 0.5; pointing out "covers fewer yet is fitter" and explaining "the distance term provides the gradient" 1 |
| (c) | 1.5 | "select the highest coverage" 0.5; "fitness is only a guidance signal" 0.5; the role of the mutation-based oracle 0.5 |

### Common mistakes

1. **Getting the direction of fitness backwards**: f_B **smaller is fitter**.
2. **Forgetting the |F| - |F_T| term** (comparing Σ d directly). Here both sides are 3, so the conclusion is unchanged, but **no marks are given** — completeness of the formula is a marking point.
3. **Answering "select the smallest fitness" in (c)**. This is the trap the slides explicitly warn about.
4. **Adding 0.1 to an already covered branch**: the convention is "covered ⇒ d = 0", not 0 + 0.1 = 0.1. If T's b_1 were computed as v = 0.091, f_B(T) would become 4.871; it is still greater than S, but all the intermediate values are wrong.

---

## Q7 (8 marks) Tarantula

### Model answer

**(a) (2 marks)** NF = 3 (T_1, T_2, T_3), NS = 7 (T_4, …, T_10).

| Statement | Tests covering it | NEF | NES |
|---|---|---|---|
| S_1 | T_1–T_10 | 3 | 7 |
| S_2 | T_1–T_8 | 3 | 5 |
| S_3 | T_1–T_10 | 3 | 7 |
| S_4 | T_1, T_2, T_3, T_4, T_5, T_6, T_7 | 3 | 4 |
| S_5 | T_1, T_2, T_3, T_5 | **3** | **1** |
| S_6 | T_1, T_2, T_4, T_5, T_6, T_7 | 2 | 4 |
| S_7 | T_4, T_8, T_9 | 0 | 3 |
| S_8 | T_9, T_10 | 0 | 2 |

**(b) (3 marks)** X = NEF/3, Y = NES/7:

| Statement | NEF | NES | X = NEF/NF | Y = NES/NS | X + Y | Tarantula = X/(X + Y) |
|---|---|---|---|---|---|---|
| S_1 | 3 | 7 | 3/3 = 1.000 | 7/7 = 1.000 | 2.000 | 1/2 = **0.500** |
| S_2 | 3 | 5 | 1.000 | 5/7 = 0.714 | 1.714 | 1/1.714 = **0.583** |
| S_3 | 3 | 7 | 1.000 | 1.000 | 2.000 | **0.500** |
| S_4 | 3 | 4 | 1.000 | 4/7 = 0.571 | 1.571 | 1/1.571 = **0.636** |
| S_5 | 3 | 1 | 1.000 | 1/7 = 0.143 | 1.143 | 1/1.143 = **0.875** |
| S_6 | 2 | 4 | 2/3 = 0.667 | 0.571 | 1.238 | 0.667/1.238 = **0.538** |
| S_7 | 0 | 3 | 0.000 | 0.429 | 0.429 | **0.000** |
| S_8 | 0 | 2 | 0.000 | 0.286 | 0.286 | **0.000** |

**Handling of 0/0**: no statement here has NEF = NES = 0; if it occurs (a statement that is never executed), by convention record **0.0** (the approach in the slides).

**(c) (1.5 marks)** Ranking (**tie rule: equal scores share a rank; ranks follow competition ranking, so the next rank skips the used ones**):

| Rank | Statement | Tarantula |
|---|---|---|
| **1** | S_5 | **0.875** |
| 2 | S_4 | 0.636 |
| 3 | S_2 | 0.583 |
| 4 | S_6 | 0.538 |
| **5 (tied)** | S_1, S_3 | 0.500 |
| **7 (tied)** | S_7, S_8 | 0.000 |

**(d) (0.5 mark)** rank 1 = **S_5**. Because **X = 1.000** (**all** 3 failing tests executed it, so its failing participation is already at the maximum and there is no room for deduction) while **Y = 0.143** (only T_5 among the 7 passing tests executed it, so it is rarely "just passing through"), hence the denominator X + Y = 1.143 is small ⇒ the score is pushed to 0.875. **"Appearing only in failures and rarely in passes" is the most suspicious shape.**

**(e) (1 mark)**

- **T_5 is the passing test with coincidental correctness**: its coverage spectrum is {S_1, S_2, S_3, S_4, S_5, S_6}, **exactly the same** as the failing test T_1 (which also covers {S_1, …, S_6}) — it executed S_5 and still passed.
- After deleting T_5: NS: 7 → 6, and S_5's NES: 1 → 0 ⇒ Y = 0,

T(S_5) = (1/3) / (1/3 + 0) = **1.000**

(At the same time S_4 → 0.667, S_2 → 0.600, S_6 → 0.571 — the relative advantage of the real bug is increased overall; this is the same phenomenon as 0.833 → 1.0 in the slides.)

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 2 | NF = 3, NS = 7 **0.5**; the 8 rows of NEF/NES **1.5** (each wrong row −0.2; if S_5's NES = 1 is wrong, the whole row is lost) |
| (b) | 3 | X, Y and the final value for the 8 rows, 3 marks in total (about 0.375 per row; 1–2 wrong rows only −0.4, a wrong S_5 row −0.6); **giving only the final values without X, Y caps this part at 1.5** |
| (c) | 1.5 | correct order 1 (S_5 must be first); ties stated clearly 0.5 (not stating the tie rule while giving two different ranks −0.5) |
| (d) | 0.5 | pointing out S_5 + explaining with X = 1, Y = 1/7 |
| (e) | 1 | pointing out T_5 (coverage spectrum identical to T_1) 0.5; computing 1.000 0.5 |

### Common mistakes

1. **Mixing up NES and NS**: writing Y as NES/NF or NES/(NEF + NES) makes the whole question wrong. Y = NES/NS, the denominator is **the total number of passing tests (the constant 7)**.
2. **Recomputing NF, NS row by row**: NF and NS are **constants of the whole matrix**; only NEF, NES vary with the statement.
3. **Not stating the tie rule**: S_1 and S_3 have the same score 0.500; if you write "5th, 6th" you must say you break the tie by line number, otherwise marks are deducted.
4. Placing S_2 (0.583) before S_4 (0.636) — both have X = 1, so you should compare Y: the smaller Y, the more suspicious.

---

## Q8 (8 marks) Mutation testing

### Model answer

**(a) (2 marks)**

First compute the **actual outputs** of the original program and each mutant on the 4 inputs:

| Input v | Original | M_1 | M_2 | M_3 | M_4 | M_5 | M_6 |
|---|---|---|---|---|---|---|---|
| -3 | 0 | 0 | **-1** | 0 | 0 | 0 | 0 |
| 0 | 0 | 0 | **-1** | 0 | 0 | **-1** | 0 |
| 6 | 6 | 6 | 6 | 6 | 6 | **5** | 6 |
| 20 | 10 | 10 | 10 | 10 | **9** | 10 | **20** |

Kill matrix ("killed" = output differs from the original program):

| Mutant | T_1(-3) | T_2(0) | T_3(6) | T_4(20) | Verdict |
|---|---|---|---|---|---|
| M_1 | | | | | **surviving (in fact equivalent)** |
| M_2 | **killed** | **killed** | | | killed |
| M_3 | | | | | **surviving** |
| M_4 | | | | **killed** | killed |
| M_5 | | **killed** | **killed** | | killed |
| M_6 | | | | **killed** | killed |

**Rule for deciding "killed"**: take an **OR** over the **row** of that mutant — **at least one** test whose output differs from the mutant's means killed (it is not "different on all tests", nor "covered counts as killed"). Strongly kill requires **R + I + P** all to hold (the output really differs).

**(b) (2 marks)** **M_1 is an equivalent mutant.** Proof (three cases for v):

- v < 0: in the original `v<0` is true ⇒ r = 0; in M_1 `v<=0` is also true ⇒ r = 0. **Same.**
- v = 0: in the original `v<0` is false and `v>10` is false ⇒ else branch, r = v = 0; in M_1 `v<=0` is true ⇒ r = 0. **Same.**
- v > 0: in the original `v<0` is false; in M_1 `v<=0` is also false ⇒ from then on both execute **exactly the same** code. **Same.**

⇒ for **every** v the two outputs are the same ⇒ no test can kill it ⇒ **equivalent**, and it must be removed from the MS denominator.

> Key point: at v = 0 both routes give r = 0 (the boundary value is "additionally covered" but the result is unchanged); this is exactly why "the tests fail to kill it" is **not the same** as "equivalent", and equivalence needs an **argument**.

**(c) (2 marks)**

- killed = {M_2, M_4, M_5, M_6} = **4**.
- Total mutants = 6; equivalent = 1 (M_1).

MS = #killed / (#total - #equivalent) = 4 / (6 - 1) = 4/5 = **0.800 = 80.0%**

- Reason: an equivalent mutant **can never be killed** mathematically, and leaving it in the denominator makes 100% unreachable forever.
- **M_7 (Deletion, `r = v;` removed ⇒ javac reports "variable r might not have been initialized") is a stillborn mutant**: it is syntactically/semantically illegal and **does not compile**, therefore
  - it is **not counted in the numerator** (it is not killed);
  - it is **not counted in the denominator** (it is not a legal mutant, being neither killed nor alive).
  - MS then remains 4/(6-1) = **80.0%** (M_7 does not participate in the computation at all). Wrongly putting M_7 in the denominator gives 4/6 = 66.7%, which **underestimates** the test set.

**(d) (2 marks)**

**(i)** Killing M_3 (`v > 11`) requires v = 11:

| | Output |
|---|---|
| Original | 11 < 0 false, 11 > 10 **true** ⇒ r = 10 |
| M_3 | 11 < 0 false, 11 > 11 **false** ⇒ else branch, r = v = 11 |

10 ≠ 11 ⇒ **killed**. Principle: M_3 moves the threshold from 10 to 11, and only the **new boundary value 11** exposes it — the classic example of "mutation testing forces out boundary-value tests".

**(ii)** Operator classification:

| Mutant | Course's AST-level operator | Traditional abbreviation |
|---|---|---|
| M_1: `<` → `<=` | **Replacement** | **ROR** (Relational Operator Replacement) |
| M_3: `v > 10` → `v > 11` | **Replacement** (replacing the whole InfixExpression / constant) | the constant variant of **ROR** (CRP, constant replacement, is also acceptable) |
| M_6: `v > 10` → `v > 10 && v < 15` | **Tightening Condition** | — (tightening the condition; Loosening would be replacing `&&` with `\|\|`) |

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 2 | output table 1 (6 mutants × 4 inputs; up to 2 wrong cells not penalised); kill matrix 0.75; the decision rule "OR within a row / at least one" 0.25 |
| (b) | 2 | pointing out M_1 **0.5**; arguing in three cases (<0, =0, >0) **1.5**. Writing only "the tests cannot kill it" **earns 0** (explicitly forbidden by the question) |
| (c) | 2 | MS = 4/5 = 80% with numerator and denominator **1.5** (failing to remove the equivalent earns 0.5); M_7 is stillborn and **counted in neither** **0.5** |
| (d) | 2 | (i) v = 11 + verifying both outputs **1**; (ii) 0.33 per operator (answering ROR/Replacement for both M_1 and M_3 is fine) |

### Common mistakes

1. **Marking M_1 as surviving and stopping there**: surviving means "the existing tests cannot kill it"; **equivalent** means "no test can kill it" and requires a **proof**. Conversely, treating every surviving mutant as equivalent is also wrong.
2. **Not removing the equivalent from the MS denominator**: gives 4/6 = 66.7%, and the upper bound can never reach 100%.
3. **Counting stillborn mutants**: M_7 does not compile, so it is neither killed nor alive and **does not enter the denominator**.
4. **Writing that M_5 is killed only by T_3**: T_2 (v = 0) kills it too (r = v - 1 = -1). It is an OR within the row, so omitting it does not change the verdict, but the output table is wrong if you compute M_5(0) as 0.

---

## Q9 (8 marks) Automated program repair

### Model answer

**(a) (2 marks)**

| Patch | Plausible? | Correct? | Reason |
|---|---|---|---|
| P_1 `return (double) s / a.length;` | ✅ (t_1: 6/2 = 3.0; t_2: 3/2.0 = 1.5) | ❌ | fixes the integer division, but an **empty array** gives 0/0 and throws `ArithmeticException`, violating "return 0.0 for an empty array" ⇒ **incomplete (latent bug)** |
| P_2 `return s / 2.0;` | ✅ (6/2.0 = 3.0; 3/2.0 = 1.5) | ❌ | **hard-codes the "length" as 2**; for `[1,2,4]` it gives 7/2.0 = 3.5 while 2.333 is expected ⇒ **overfitting** |
| P_3 `if (a.length == 2) return s / 2.0; return s / a.length;` | ✅ (both tests have length 2) | ❌ | floating point only for length 2; other lengths still use integer division (truncation); an empty array still throws |
| P_4 `if (a.length == 0) return 0.0; return (double) s / a.length;` | ✅ | ✅ (assuming no `int` overflow) | handles the empty array and eliminates the integer division |

> One sentence on the logical relation is required: **correct ⇒ plausible, but not conversely**; the plausible set is usually **several orders of magnitude larger** than the correct set.

**(b) (2 marks)** Take

avg(new int[]{1,2,4})   expected = 7/3 = 2.333

| Patch | Actual output | Fails? | What is wrong |
|---|---|---|---|
| P_1 | 7/3.0 = 2.333 | passes | — |
| P_2 | 7/2.0 = **3.500** | **fails** | the denominator uses the constant 2.0 (treating the length as 2) |
| P_3 | length 3 ≠ 2 ⇒ takes `s / a.length` = 7/3 = `2` (**integer truncation**) ⇒ **2.000** | **fails** | floating point only when the length is 2; other lengths are still truncated |
| P_4 | 2.333 | passes | — |

> **Trap**: if you choose `[1,2,3]` (s = 6, length 3), P_3 returns 6/3 = 2, which happens to equal the expected 2.0 ⇒ **it cannot kill P_3**. You must choose an array whose **sum is not divisible by its length** (here 7/3 does not divide evenly).

**(c) (2 marks)**

- **P_1 = incomplete (incomplete / latent bug)**: it **fixes the main symptom** correctly (integer division), but does not handle the **boundary case** of an empty array — it is "not fixed enough", not "fixed in the wrong direction".
- **P_2 = overfitting**: the patch **only works for the inputs that appear in the test set**. It pins the **free variable** "length" to 2, which happens to match both tests (both length 2), so it passes; any other length is wrong.
- **Premise on which overfitting rests**: *"passing all tests ⇒ behaviour is correct"*, i.e. **the test set is a sufficient proxy for correctness**. When the test set is **weak** (incomplete coverage, or too weak an oracle — here t_1 uses `[2,4]`, where integer division 6/2 = 3 happens to equal the correct value, so not even the "integer division" bug is exposed), the set of plausible patches is far larger than the set of correct patches, and the search lands on solutions like P_2.
- Another premise: the `redundancy assumption` (the repair ingredients already exist elsewhere in the code) — P_2's `2.0` is "a constant copied from the test", not something that comes from the program semantics.

**(d) (2 marks)** Two fix-selection heuristics (any two):

| # | Heuristic | Applied here |
|---|---|---|
| H1 | **Prefer patches that "change a condition / add a guard" over patches that "change a pure expression"** (real bugs are mostly related to if conditions) | P_4 introduces the guard `if (a.length == 0)` (a condition-type repair, the shape SPR/Prophet prefer); P_2 merely replaces an expression with a constant |
| H2 | **Before and after a correct fix, the coverage (structural or data-flow) of the passing tests should be similar** | P_2 turns `a.length` from "used" into "not used at all" (one use is removed from the def-use data flow), so the coverage spectrum of passing tests near the change site **changes a lot**; P_4 still uses `a.length`, so the spectrum barely changes ⇒ P_4 is more credible |
| H3 | **Before and after a correct fix, the program state (value features) of the passing tests at the change site should be similar**; and the patch had better consist of **state-dependent expressions** | P_2's `2.0` is **unrelated** to the runtime state (it outputs s/2 for any input) ⇒ an anomalous value feature; P_4's condition `a.length == 0` is directly determined by the state |
| H4 | **Machine-learning ranking (Prophet)**: trained on 777 human fixes, learning modification features + program value features | P_2's "magic constant" rarely appears in human fixes; P_4's "empty check + cast" is a common human repair style ⇒ P_4 ranks higher |

⇒ combining H1 + H3 (or Prophet's modification features), P_4 is ranked before P_2.

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 2 | the 4 plausible verdicts 0.75 (you must actually substitute t_1, t_2; writing only "passes the tests" earns 0.25); the 4 correct verdicts 0.75; the sentence "correct ⇒ plausible" 0.5 |
| (b) | 2 | choosing the right input and computing the expected value correctly 1 (choosing an input such as `[1,2,3]` that **cannot kill P_3** earns 0 for this part); the two failing outputs 0.5; the two "what is wrong" 0.5 |
| (c) | 2 | naming P_1 "incomplete / missing boundary" 0.5; naming P_2 "overfitting" 0.5; **the premise** (the test set is a proxy for correctness / the tests are weak) 1 |
| (d) | 2 | the two heuristics 0.75 each; applying them concretely to compare P_4 with P_2 0.5. Naming them without applying them to this example caps it at 1 |

### Common mistakes

1. **Taking plausible for correct**: judging P_1 correct because it passes the two tests. It is plausible but **incomplete** (it crashes on an empty array).
2. **Saying only "add more tests"**: the question wants a **concrete input** + **why it kills**. Answering "add an array of length 3" without verifying whether P_3 really fails (with `[1,2,3]` it does not) earns nothing.
3. **Confusing overfitting with "incomplete"**: P_2 "fits the tests too closely", P_1 is "not fixed enough". Both need a stronger oracle / more tests, but the **mechanisms differ**.

---

## Q10 (7 marks) LLM for SE

### Model answer

**(a) (2 marks)**

| Input | Actual output | Expected output | Difference |
|---|---|---|---|
| `[1,2,2,3]` | i = 0: 1 ≠ 2 ⇒ c = 1; i = 1: 2 = 2 ⇒ c = 1; i = 2: 2 ≠ 3 ⇒ c = 2 ⇒ **2** | **3** | one short |
| `[5]` | `range(0)` does not loop ⇒ **0** | **1** | one short |

**Fault**: c starts counting from `0`, while `range(len(nums)-1)` compares only len - 1 adjacent pairs ⇒ **the last run of elements is never counted** (equivalently: c should be initialised to 1, or the loop should go to the last element and handle it separately). This is the classic **off-by-one**.

**(b) (2 marks)**

- **Name of the limitation**: **weak logical reasoning**. You may also write *insensitive to small perturbation / pattern matching* (as a supplement).
- **Mechanism**: the **shape** of this code is the extremely frequent "iterate + compare adjacent elements + count" template in the training corpus, and the model **reproduced it verbatim**; but the correct solution needs the invariant
  number of distinct values = 1 + #{i : nums[i] ≠ nums[i-1]}
  (the first element itself contributes one run), and the model **did not derive this invariant**, so it is "right shape, semantics off by one".
- **Why passing `[]` does not count**: `[]` hits the **boundary special case** `if not nums: return 0`, which has **nothing to do with** the loop logic. It only proves "the empty list is handled correctly", not "the count is correct". This precisely illustrates **reachability ≠ correctness**: the code being reachable and the result looking "reasonable" do not mean it is correct; without an oracle it cannot be decided.

**(c) (2 marks)**

| Strategy | Name and core idea | Concrete use on this task |
|---|---|---|
| **Strategy 1** | **Task transformation** t → t_1, t_2, …: do not change the model, change **the way the task is expressed**, splitting what the LLM is bad at into what it is good at, and then composing with SE techniques | see the three steps below |
| **Strategy 2** | **Knowledge injection**: fine-tuning / context in the prompt / prompt chaining (with feedback) / RAG / test-time compute | write a "boundary checklist (empty, single element, all equal, all distinct, with duplicates)" into the prompt; or retrieve similar solutions with RAG; or use test feedback for multi-round chaining |

**The three steps of Strategy 1 on this task (differential prompting)**:

1. **Infer the intent (t_1)**: let the LLM write the specification of `count_distinct` in its own words — "for a **non-decreasing** list, return the number of distinct values; return 0 for an empty list". This is a strength of the LLM.
2. **Generate a reference version (t_2)**: generate a **reference implementation** from that intent, e.g.

   ```python
   def ref(nums):
       if not nums: return 0
       return 1 + sum(1 for i in range(1, len(nums)) if nums[i] != nums[i-1])
   ```
3. **Differential testing**: run the PUT and the reference on a batch of inputs; a differing output is a failing test, and the reference's output is taken as the expected value. Take `nums=[5]`: the PUT gives 0 and the reference gives 1 ⇒ the failing test `count_distinct([5]) == 1` is found.
   > Hardening: generate **several** references and take the "consistent output" as expected ("Consistent outputs of the reference versions are likely to be correct"), to reduce the risk that a single reference is itself buggy.

**(d) (1 mark)**

- The advice: **"Always validate (test) LLMs' answers"**.
- How to carry it out here: do not take the LLM's self-assessment "my code is correct" at face value; instead (i) use **differential testing** against the reference to find counterexamples such as `[5]` and `[1,2,2,3]`; (ii) decide with an **independent specification/oracle** (the three examples given in the question + the boundary checklist); (iii) actually run the tests and record the commands and results.
- A sentence for extra credit: the other three pieces of advice are "**do not use** the LLM **alone** / use it **only on common tasks** / **augment it with SE techniques**"; this example is a textbook case of "using the LLM alone to generate code directly" failing.

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 2 | the actual outputs of the two inputs **1** (0.5 each, must show the intermediate c); pointing out "the last run is not counted / off-by-one" **1** |
| (b) | 2 | the name of the limitation (weak logical reasoning) **0.5**; the mechanism (reproducing a frequent shape, not deriving the +1 invariant) **1**; "`[]` only covers the boundary special case, reachability ≠ correctness" **0.5** |
| (c) | 2 | the names and core ideas of the two strategies **1** (0.5 each); the three steps of Strategy 1 (infer intent → reference → differential) **1** (any missing step −0.4) |
| (d) | 1 | writing "Always validate" **0.5**; explaining how to carry it out here (differential testing / independent oracle / really running) **0.5** |

### Common mistakes

1. **Treating "the LLM can infer the intent" as "the LLM can judge correctness"**: being able to write the specification ≠ being able to decide reliably whether an output is right. The course says explicitly that the LLM *cannot reliably reason about if a program is correct* and cannot serve as an oracle.
2. **Saying only "the LLM hallucinates"** without explaining the mechanism with this example: the question wants the "**pattern matching vs invariant derivation**" layer.
3. **Writing Strategy 1 as "let the LLM think a few more steps"**: that is not task transformation but prompt chaining (one of the means of Strategy 2).

---

## Q11 (8 marks) Harness Engineering

### Model answer

**(a) (2.5 marks)**

Agent = LLM Model + Harness

| # | Core element | Responsibility | Corresponding engineering / protocol |
|---|---|---|---|
| 1 | **Agent Loop** | Reason → Act → Observe → Update, turning one attempt into a better next attempt | **Loop Engineering** |
| 2 | **Context / Memory Management** | managing the updating of context and memory (working memory, retrievable long-term memory) | **Context Engineering** |
| 3 | **Tool Interface** | act on and observe the environment (read files, modify tests, run tests) | **MCP** (the protocol layer for connecting external services) |
| 4 | **Control / Guard Mechanisms** | limiting, validating and constraining execution (allowed actions, file scope, permissions, stopping conditions) | **Graph Engineering** (using a workflow graph to specify states/branches/retries/recovery) |

**The essence in one sentence**: a harness is a **runtime engineering layer** that turns a **stateless, unreliable** language model into an agent that is **reliable, stateful**, can use tools, can find errors and repair itself, and can pursue long-term goals.

**(b) (2 marks)**

| Symptom | Component missing/failing | Concrete fix |
|---|---|---|
| 1. repeatedly submits the same assertion with the same expectation, no new evidence | **State / Memory** (working memory, plus the attempt records of the **Logger**) | explicitly store in State the `target / requirement / assertions already tried / latest observation / next action` and an **attempt count**; a rule requires "each iteration must add evidence (a newly looked-up requirement or file, a more discriminating assertion, a changed execution result, a smaller test case)", otherwise a re-run is not allowed; the Logger records every action for replay |
| 2. modifies `ReportWriter.java` to make the tests pass | **Control / Guard** (boundary + guardrail; the file scope of Actions) | design-time **boundary**: expose only `READ_FILE / SEARCH / EDIT / RUN_TESTS`, and the target whitelist of `EDIT` contains only the generated test file; a runtime **guardrail** (`tool_input_guardrail`) checks the target before EDIT and a violation trips the **tripwire** and aborts; also state in the prompt "You may only edit the generated test file" |

> Also creditable: answering "**Observations** return only pass/fail (they do not tell the agent 'the file exists but its content was not checked'), so it believes it has succeeded" — this explains the other half of symptom 1, but the main cause of symptom 2 is still the guard.

**(c) (1.5 marks)**

| # | artifact | Category | Reason |
|---|---|---|---|
| ① | the current prompt + the observation of the latest `RUN_TESTS` | **Working Memory** (~local variables) | valid only for the **current decision cycle**; it is the agent's scratchpad (current prompt, latest observation, next action, context retrieved by RAG), refreshed by observe/update, i.e. **short-term** memory |
| ② | the Scope Boundaries of `AGENTS.md` | **Semantic Memory** (~constants) | **durable policy / facts / boundaries**, loaded **at startup** and resident throughout (always-on long-term memory), carried by `AGENTS.md` |
| ③ | the 5-step workflow of `SKILL.md` | **Procedural Memory** (~function parameters) | **reusable procedures / skills / tool-usage rules / templates**, **loaded on demand** (progressive loading); "skills do not always reside in memory; they are loaded on-demand" |
| ④ | the failure traces and self-reflection of the first 3 attempts | **Episodic Memory** (~global stacks or queues) | **historical traces / logs / chain-of-thought / self-reflection**, long-term but **continuously updated**, and **compressed/summarised** under the context-window limit (also the target of KV-cache optimisation and memory compression) |

**The two key differences between AGENTS.md and SKILL.md**:

| Dimension | `AGENTS.md` | `SKILL.md` |
|---|---|---|
| **Loading time** | **always-on**: loaded at startup, resident in durable memory during execution | **on-demand / progressively loaded**: loaded when its description matches, and can be unloaded after use |
| **Memory category** | **Semantic** (durable policy: mission, validation requirements, scope boundaries, progress control, reporting) | **Procedural** (task-specific procedure: workflow, state management, troubleshooting, when to use / when NOT to use) |

> One more complete sentence: `AGENTS.md` sets **policy**, `SKILL.md` gives the **procedure**, and **the harness enforces** these policies at runtime ("Use AGENTS.md for durable project policy and rules, SKILL.md for reusable procedures, and the harness to enforce control at runtime").

**(d) (2 marks)**

| Dimension | **Harness Engineering** | **Loop Engineering** | **Graph Engineering** |
|---|---|---|---|
| **Objective** | make the agent **safe, reliable, observable and effective** | improve the agent's **next attempt** with **iteration and feedback** | **model the agent's workflow as a graph** (nodes manipulate context, edges control routing) |
| **Scope** | the **framework**: environment, tools, permissions, prompts, actions, observations, state, validation, logging, evaluation, sandboxing | the part of the harness **focused on iteration and feedback** | a technique **focused on orchestration** (representing workflow control) |
| **What it does NOT mandate** | it does **not require repeated agent reasoning** (a classic test harness can be one-shot) | it does **not require a graph framework** (a single `while` loop is enough) | it does **not automatically provide good feedback / validation / safety**; those must be engineered separately |
| **Typical failure** | tools exist but **observations are poor, permissions are unsafe, validation is weak, no usable state** | the agent **repeats the same mistake, loops forever, or stops too early** | many branches but **unclear state, poor transition conditions, unhandled failure paths** |

(An extra row for credit: **What it adds** — harness: makes model behaviour **executable, constrainable, measurable, recoverable**; loop: turns **one-off actions** into an **adaptive process**; graph: makes **branching, persistence, recovery and long flows** explicit.)

**Why "just drawing a graph" is not enough (2–3 sentences + a counterexample)**: a graph only specifies the **shape of the control flow** (who can reach whom); it **does not provide** the quality of observations, the strength of validation, the design of state, or a **stopping policy**. Counterexample (strengthening weak assertions): on the `Run test → Evaluate result` edge of the graph, if the Observation is only `pass/fail` and does not say "**the file exists, but the content assertion is missing**", the agent judges "the test passed" as `[correct]` and **wraps up early** (the classic loop failure: "stops too early"); conversely, if the `[failing test]` edge has no **stopping condition / evidence-increment rule**, the agent **retries the same assertion forever** ("loops forever"). So the graph must be backed by the harness's observations/validation and the loop's stopping condition; the three are **complementary, not substitutes** (and the terminology is itself not yet standardised — different labs' harness hooks differ).

### Marking breakdown

| Part | Marks | Marking points |
|---|---|---|
| (a) | 2.5 | 0.4 per element (name + responsibility); the four engineering/protocol correspondences 0.5 (all correct only); the "essence" sentence 0.4 (must contain **stateless/unreliable → reliable/stateful**) |
| (b) | 2 | symptom 1 → State/Memory (+Logger) **0.5** + fix **0.5**; symptom 2 → Control/Guard (boundary + guardrail) **0.5** + fix **0.5** |
| (c) | 1.5 | the 4 categories 0.25 each (1 in total); the two differences between AGENTS.md and SKILL.md 0.5 (**"one is policy, one is procedure" is not enough**; you must mention "loading time" or "Semantic vs Procedural") |
| (d) | 2 | the table 4 rows × 3 columns **1.5** (0.375 per row); the argument that "the graph is not enough" **0.5** (it must contain a **concrete counterexample from this task**; a generic answer earns 0.2) |

### Common mistakes

1. **Taking Loop/Graph to be the whole harness**: the three layers have **different focuses**, and the harness has the largest scope (environment, permissions, prompt, observation, state, validation, logging, sandbox); loop and graph are its two focus points "iteration" and "orchestration".
2. **Confusing boundary with guardrail**: boundary is the **exposure scope at design time** (allowed-action list, file scope, permission), while a guardrail is the **runtime check and blocking** (tripwire). "Only the test file may be edited" is the design of the boundary, but **enforcing** it relies on the guardrail.
3. **Getting the CoALA category wrong**: `AGENTS.md` = **Semantic** (always-on durable policy), `SKILL.md` = **Procedural** (procedure loaded on demand); the Logger's logs → **Episodic** (compressible/summarisable), **not** Working Memory; `CLAUDE.md`/`README.md` loaded at startup are Semantic too.

---

# Self-scoring sheet

> How to use: after finishing, go through the marking points question by question and fill in "my score"; for the reason for lost marks write only **the single most important one** (to help rank your second-round revision).

| Question | Topic | Full marks | My score | Reason for lost marks (one sentence) |
|---|---|---|---|---|
| Q1 | Basic concepts: fault/error/failure, RIP, static vs dynamic, testing vs debugging, oracle | 10 | | |
| Q2(a) | Graph coverage: NC/EC/EPC/PPC, prime path, infeasible TR | 10 | | |
| Q2(b) | Data-flow coverage: DU pair, du-path, ADC/AUC/ADUP, subsumption | 8 | | |
| Q3 | JUnit and coverage: statement / branch / condition, assertion strength | 7 | | |
| Q4 | Randoop: feedback-directed, contracts, illegal/redundant, regression tests | 8 | | |
| Q5 | Symbolic execution / concolic: PC, negation, solving, concretisation, limitations | 12 | | |
| Q6 | EvoSuite: GA process, hand-computed fitness, mutation-based oracle | 6 | | |
| Q7 | Fault localisation: hand-computed Tarantula and ranking, coincidental correctness | 8 | | |
| Q8 | Mutation testing: kill matrix, equivalent mutant, mutation score, operators | 8 | | |
| Q9 | APR: plausible vs correct, overfitting, fix selection | 8 | | |
| Q10 | LLM for SE: long tail, the two strategies, limitations, validation | 7 | | |
| Q11 | Harness: four elements, six components, CoALA, the Loop/Graph/Harness three layers | 8 | | |
| **Total** | | **100** | | |

---

## Summary by topic (for finding weak spots)

| Topic | Questions | Full marks | My score | Target (≥ 80%) |
|---|---|---|---|---|
| 1. Basic concepts | Q1 | 10 | | 8 |
| 2. Graph coverage + data-flow coverage | Q2 | 18 | | 14.4 |
| 3. JUnit and coverage | Q3 | 7 | | 5.6 |
| 4. Random / feedback-directed test generation | Q4 | 8 | | 6.4 |
| 5. Symbolic execution / concolic | Q5 | 12 | | 9.6 |
| 6. Search-based generation | Q6 | 6 | | 4.8 |
| 7. Fault localisation | Q7 | 8 | | 6.4 |
| 8. Mutation testing | Q8 | 8 | | 6.4 |
| 9. Automated program repair | Q9 | 8 | | 6.4 |
| 10. LLM for SE | Q10 | 7 | | 5.6 |
| 11. Harness Engineering | Q11 | 8 | | 6.4 |
| **Total** | | **100** | | **80** |

## Second-round revision advice (match your lost marks)

| If you lost marks in | Go back to |
|---|---|
| Q2(a)(iii)(v) | the algorithm for generating prime paths ("extend while you can; when you cannot, it is prime"), the definition of an infeasible TR |
| Q2(b)(ii) | the definition of **def-clear**: any intermediate node that redefines the variable kills it; the differing simple-path requirements of test paths and du-paths |
| Q3(a)3 | condition coverage and branch coverage **do not imply each other** (be able to give an example for both directions) |
| Q5(b) | concolic's 5-step loop; **why the prefix is kept**, **why concretisation** |
| Q7 | NF, NS are constants; Y = NES/NS; the tie rule |
| Q8(c) | MS = killed / (total - equivalent); stillborn mutants are excluded from both |
| Q9 | the logical relation between plausible/correct; "adding tests" ≠ "strengthening the oracle" |
| Q11 | the **What it does NOT mandate** column of the three-layer comparison table (the easiest one to forget when revising) |
