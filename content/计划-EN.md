# ARIN5305 Final Plan (2026-11-29 → 2026-12-10)

> Exam: **Thu 2026-12-10, 19:00–21:00, Rm 1527, Lift 22, Section L1, instructor CHEUNG, Shing-Chi**
> Format: 2 hours, **open hard-copy notes** (printed notes allowed; no computer, no network)
> Your budget: **5–6 h/day × 11 days ≈ 58 h**
> Materials prepared for you: `notes/` (4 topic notes), `materials/` (all slide PDFs + text versions), `mock/` (mock paper)
> **Review site**: local `~/Documents/GitHub/0x0addc001/arin5305-review`, live **https://0x0addc001.github.io/arin5305-review/**
> (structure: Spec = Plan/Overview/Progress; Docs = Cheat sheet/Notes/Slides; Tests = Flashcards/Practice/Timed exam/Mock paper/Self-assessment)

---

## 0. One-page overview (read this page first, then follow the days)

### What this exam looks like
The course is "**how AI / automation solves SE problems**". The exam does not test recited definitions; it tests **applying the techniques to concrete programs**:

| Question type | Estimated share | What you must do |
|---|---|---|
| **Hand computation** (graph-coverage TRs, prime paths, def-use, path conditions, Tarantula, mutation score) | ~55% | memorise the **template + how to write intermediate values**, drill until one question takes 15 min |
| **Code analysis** (given a program, tell fault/error/failure; given tests, judge assertion strength) | ~15% | write the "complete state (including PC)", construct counterexamples |
| **Essay / design** (APR overfitting, LLM limits, harness design, three-layer comparison) | ~30% | memorise the three-part pattern "mechanism → assumption → counterexample/improvement" |

### Five things you must score in full (best value for time)
1. **Prime paths / graph-coverage TRs** — almost always examined, fixed algorithm, 5 drills make it safe.
2. **Tarantula / Ochiai by hand + ranking** — one-line formula, just plug the matrix, easiest full marks.
3. **Mutation score** — remember to subtract equivalent mutants from the denominator; one slip and everything is wrong.
4. **Concolic by hand** (path condition → negate → solve new input) — template, 3 steps.
5. **Loop / Graph / Harness three-layer table + CoALA four memory types** — pure memory, memorise and score.

### Three high-risk areas (where people lose most)
- **Data-flow coverage ADC/AUC/ADUP** — definitions look alike; a wrong TR is zero → D2 focus block.
- **Deciding equivalent mutants** — a wrong denominator wrecks the mutation score → D5 focus block.
- **Writing empty essays** — no counterexample, no number → use the "three-part template" in `notes/`.

### How to use me every day (tutoring agreement)
- Start of day: tell me "today is D_k"; I give a **10-minute kick-off recap + 3 warm-up questions**.
- While solving: send your handwritten answer (photo→text or typed); I **mark it against the rubric points** and name the exact line that lost marks.
- When stuck: ask "why are these two paths the TRs?"; I give the **minimal counterexample**, not a whole lecture.
- End of day: send me the 3 formulas/conclusions of the day; I help you add them to the cheat sheet.

### The most important strategic call (the core of an open-notes exam)
**The real preparation for this exam is building a 6-page cheat sheet**, not "reading the slides 13 times".
Every day's last 30 minutes go into the cheat sheet → by D10 you hold a self-written, question-ordered A4 double-sided sheet (3 sheets / 6 pages), and you flip to it by question number during the exam.

---

## 1. Scope of the exam (evidence-based, not guessing)

### 1.1 In scope (`30-Review.pdf` = the instructor's revision deck, a strong scope signal)
`materials/txt/30-Review.txt`, 101 pages, covering:

| Review page | Topic | Corresponding slides |
|---|---|---|
| p3–p13 | static vs dynamic analysis, fault/error/failure, RIP, testing vs debugging | 10-Intro, 12-OverviewTesting |
| p14–p27 | graph coverage (NC/EC/EPC/PPC/CPC), prime-path algorithm, data-flow coverage, instrumentation, subsumption | 13-StructuralCoverage |
| p28–p37 | random / feedback-directed generation (Randoop, Sapienz industrial deployment) | 16-RandomTesting |
| p38–p54 | symbolic execution, concolic, constraint solving, challenges | 17-SymbolicExecution |
| p55 | EvoSuite (search-based + genetic algorithm + mutation-generated assertions) | 20-EvoSuite |
| p56–p62 | fault localisation (Tarantula, GZoltar) | 18-FaultLocalization |
| p63–p75 | mutation operators, GenProg/SPR/SemFix/Prophet/SapFix/Repairnator | 19-Mutation, 21-APR |
| p76–p81 | LLM for SE (long tail, two strategies, Findings/Advice) | 40-LLM |
| p82–p98 | harness engineering (four elements, six components, CoALA, AGENTS.md/SKILL.md, three-layer comparison, Cordis) | 41-Harness |

### 1.2 **Do not revise** (evidence: absent from the review deck, marked "additional reading" on the course page, or the line is commented out)
`22-Regression`, `23-Pointer Analysis`, `24-Slicing & Taint`, `25-Vulnerability`, `26-MSR`, `27-Experimentation`, `28-Concurrency`, `11-Pattern-Based Static Analysis`.

> Exception: if D10 is fully done and you still have energy, read only `14-CodeCoverage` (statement/branch/condition coverage, strongly related to D2, 30 minutes).
> Do **not** grind pointer analysis or slicing "for completeness" — they do not appear on a single page of the revision deck.

### 1.3 Weighting (my estimate, used to allocate time)

| Module | Est. marks | Evidence | Time |
|---|---|---|---|
| Basic concepts (fault/error/failure, RIP, oracle) | 10 | the first question every year | 3h |
| Graph coverage + data-flow coverage | 18 | 14 review pages + 2 self-assessment sets | 9h |
| JUnit / coverage / assertion strength | 7 | 58-slide deck, tied to the oracle topic | 3h |
| Random & feedback-directed (Randoop) | 8 | 62-slide deck + Sapienz industrial case | 4h |
| Symbolic execution / concolic | 12 | 17 review pages + a full worked example | 7h |
| Search-based (EvoSuite) | 6 | one week of lectures, 1 review page | 3h |
| Fault localisation (Tarantula/Ochiai) | 8 | classic hand-computation question | 4h |
| Mutation testing | 8 | links EvoSuite's oracle and APR's mutants | 4h |
| Automated program repair | 8 | 100-slide deck, many tools to compare | 5h |
| LLM for SE | 7 | new emphasis, essay questions | 4h |
| Harness engineering | 8 | new emphasis (2 weeks + 17 review pages) | 5h |
| Mock exam + wrong answers + cheat sheet | — | — | 8h |

---

## 2. The 11 days (master table)

| Day | Date | Topic | Hours | Output |
|---|---|---|---|---|
| **D0** | Sun 11/29 | Diagnostic + build the skeleton | 3h | diagnostic score, cheat-sheet skeleton |
| **D1** | Mon 11/30 | Basic concepts + graph coverage (NC/EC/EPC/PPC, prime paths) | 6h | cheat sheet P1 |
| **D2** | Tue 12/01 | Data-flow coverage + subsumption + JUnit/coverage/assertions | 6h | cheat sheet P2 |
| **D3** | Wed 12/02 | Random/feedback-directed (Randoop) + symbolic execution | 6h | cheat sheet P2–P3 |
| **D4** | Thu 12/03 | Concolic drill + EvoSuite | 5h | cheat sheet P3 |
| **D5** | Fri 12/04 | Mutation testing + fault localisation (Tarantula) | 6h | cheat sheet P3 |
| **D6** | Sat 12/05 | Ochiai/ranking + program repair (GenProg/SPR/SemFix/Prophet/SapFix) | 6h | cheat sheet P4 |
| **D7** | Sun 12/06 | LLM for SE | 4h | cheat sheet P4 |
| **D8** | Mon 12/07 | Harness engineering (four elements / six components / CoALA / three-layer table) | 6h | cheat sheet P5 |
| **D9** | Tue 12/08 | **Mock paper A (2h timed) + marking + error attribution** | 6h | score report, wrong-answer log |
| **D10** | Wed 12/09 | Redo wrong answers + finalise and print the cheat sheet + oral self-test | 6h | **printed cheat sheet** |
| **D11** | Thu 12/10 | Light review (cheat sheet only) → exam at 19:00 | 2h | — |

> Flexibility rule: **if you fall behind on any day, cut D7's LLM depth first, then D4's EvoSuite — never cut D1/D2/D5** (the hand-computation marks cannot be lost).

---

## 3. Detailed daily tasks

### D0 · Sun 11/29 · Diagnostic + skeleton — 3h

| Block | Time | Do this |
|---|---|---|
| ① | 30min | Read §0–§2 of this plan; skim the **table of contents** of the four `notes/` files (do not read the body) so you know what each contains |
| ② | 90min | **Closed-book diagnostic**: do parts (a)–(f) for the 4 programs in `materials/txt/Ex-Test1Q.txt` (findLast / lastZero / countPositive / oddOrPos). **Do not look at the answers**; if you cannot, write "no idea" |
| ③ | 60min | Compare with the full answers in `notes/01-测试基础与覆盖.md`, and tag each item: ① concept not understood ② description incomplete (e.g. PC missing) ③ no idea at all. Write the conclusion in "diagnostic conclusion" below |

**Exit criterion**: you can state the difference between `fault / error / failure` and know which example shows "fault executed but no error" (`square(2)`: `x+x` happens to equal `x*x` for 2).
**Diagnostic conclusion (fill in)**: ______________________

---

### D1 · Mon 11/30 · Basic concepts + graph coverage — 6h

| Block | Time | Material | Action |
|---|---|---|---|
| ① Concepts | 2h | `notes/01` §1–§2; `materials/12-OverviewTesting.pdf` p1–p20 | memorise "fault/error/failure + RIP + reachability ≠ observability"; construct one "fault but no failure" input each for `numZero` and `square` |
| ② Graph coverage | 2.5h | `notes/01` §3; `materials/13-StructuralCoverage.pdf` p1–p40 | hand-write the definitions of NC/EC/EPC/PPC, the **prime-path layer-by-layer algorithm** (Len 0 → Len 1 → …, `!` terminates, `*` loops), and the subsumption diagram |
| ③ Hand computation | 1.5h | worked examples in `notes/01`; `materials/txt/Ex-Test2.txt` | **without answers**, redo graph 0–6 from review p14: write the NC/EC/EPC TRs → then the 9 prime paths for PPC → build a minimal test set |

**Exit criterion**: given any 5–8-node CFG, list all prime paths and write the PPC test-path set **within 20 minutes**.
**Self-test**: from memory, explain "why PPC subsumes EPC/EC/NC while CPC is infeasible".

---

### D2 · Tue 12/01 · Data-flow coverage + JUnit/coverage — 6h

| Block | Time | Material | Action |
|---|---|---|---|
| ① Data flow | 2.5h | `notes/01` §4; `13-StructuralCoverage.pdf` p40–p70 | memorise def/use (c-use, p-use) / du-path / du(ni,nj); **hand-compute** the three questions "All-defs / All-uses / All-du-paths for X" from review p20–p23, writing each TR |
| ② Subsumption | 1h | `notes/01` §3.6 | draw the complete subsumption diagram from memory (including ADUP ⊒ AUC ⊒ ADC) and give 3 "incomparable" counterexamples |
| ③ JUnit/coverage | 2.5h | `notes/02` §2–§3; `materials/15-JUnit.pdf` | write 1 strong and 1 weak assertion on the same method and explain why the weak one "always passes"; statement vs branch vs condition coverage, using `x>0 && y>0` |

**Exit criterion**: given a 7-node graph and one variable, write the ADC/AUC/ADUP TRs in **15 minutes** and point out which TR needs "the loop executed twice".
**Output**: cheat sheet P1 finished (all formulas of the coverage part + one worked example).

---

### D3 · Wed 12/02 · Randoop + symbolic execution — 6h

| Block | Time | Material | Action |
|---|---|---|---|
| ① Randoop | 2h | `notes/02` §4; `16-RandomTesting.pdf` | memorise the 5 built-in oracles (contracts); explain why redundant/invalid inputs are discarded; state the 4 limitations (weak oracles, spurious failures…) |
| ② Symbolic execution | 3h | `notes/02` §5; `17-SymbolicExecution.pdf` p1–p20 | hand-derive the **full symbolic execution tree** of `foo(x,y)` doing three swaps: write `⟨x→…, y→…, PC⟩` at each step, ending with `a>b ∧ b-a>0` **UNSAT** (the assert is dead code) |
| ③ Practice | 1h | mock question 1 in `notes/02` | redo it without looking, checking the algebra |

**Exit criterion**: answer "can symbolic execution prove the absence of bugs?" (yes, if every path's assert condition is UNSAT) and explain how it differs fundamentally from random testing.
**Pitfall check**: after swapping, `x=b, y=a`, so the condition is `b-a>0`, **not** `a-b>0`.

---

### D4 · Thu 12/03 · Concolic drill + EvoSuite — 5h

| Block | Time | Material | Action |
|---|---|---|---|
| ① Concolic | 3h | `notes/02` §6; `17-SymbolicExecution.pdf` p25–p36 | hand-run from `foo(15,10)`: collect the PC → negate one condition → solve the constraint → new input `foo(15,21)` → **feed back to verify** it reaches the assert |
| ② EvoSuite | 1.5h | `notes/02` §7; `20-EvoSuite.pdf` | memorise the 8 GA steps; write the fitness formula (branch distance `d` + covered=0 / not executed=1); explain "why EvoSuite generates assertions by mutation" and "which individual is finally chosen" |
| ③ Review | 0.5h | — | reproduce the three-method comparison table from `notes/02` from memory |

**Exit criterion**: given a program with `if (z > 100 && y > 20)` plus an initial input, write the PC, the negated constraint and the new input **within 10 minutes**.
**Output**: cheat sheet P2 finished.

---

### D5 · Fri 12/04 · Mutation testing + Tarantula — 6h

| Block | Time | Material | Action |
|---|---|---|---|
| ① Mutation | 2.5h | `notes/03` §2; `19-Mutation.pdf` | memorise mutant / killed / alive / equivalent / MS formula; for `if (i > 0) return "Bar"; else return "Foo!";` hand-write 5 mutants and judge equivalence; explain strong vs weak kill (the three RIP lines) |
| ② Mutation-score drill | 1.5h | mock questions in `notes/03` | given program + tests + kill matrix, **compute MS by hand and say which surviving mutant needs which input** |
| ③ Tarantula | 2h | `notes/03` §1; `18-FaultLocalization.pdf` | row by row on the `mid()` example (review p56–p62): `X=NEF/NF, Y=NES/NS, T=X/(X+Y)`, check 0.5/0.625/0.714/0.833 |

**Exit criterion**: within 15 minutes, complete an 8×6 coverage matrix → Tarantula scores → ranking (including ties).

---

### D6 · Sat 12/05 · Ranking advanced + program repair — 6h

| Block | Time | Material | Action |
|---|---|---|---|
| ① Ochiai | 1.5h | `notes/03` §1.5 | memorise the Ochiai formula, compare its ranking with Tarantula on the same matrix, explain why they differ |
| ② APR | 3h | `notes/03` §3; `21-APR.pdf` | memorise the general pipeline (localisation → generate-and-validate → selection); GenProg (insert/replace/delete + crossover, fitness = passing tests); SPR (potentially guarded control statement, 38/69 vs GenProg 16 vs AE 25); SemFix (symbolic execution + constraints → `bias = b + 100`); Prophet (learns ranking from 777 human fixes); SapFix/Repairnator (templated fix, revert, CI bot) |
| ③ Essay template | 1.5h | `notes/03` §4 | write the three-part "plausible fix ≠ correct fix": mechanism → assumption (tests are strong enough) → counterexample (`if (x==3) return 9;` passes all tests but is wrong) |

**Exit criterion**: in 3 minutes explain "what search space GenProg / SPR / SemFix each explore, and why SPR fixes more".

---

### D7 · Sun 12/06 · LLM for SE — 4h

| Block | Time | Material | Action |
|---|---|---|---|
| ① Tasks and limits | 1.5h | `notes/04` §2; `40-LLM.pdf` | memorise the list of SE tasks LLMs can do + three categories of limitation (weak logical reasoning / long tail / hallucination); **hand-write** the `max_sublist_sum` counterexample: input `[4,-5,2,1,-1,3]`, LLM outputs 2, expected 5, and state which invariant is missing |
| ② Two strategies | 1.5h | `notes/04` §2.4–2.6 | Strategy 1 (task transformation t → t1,t2…) and Strategy 2 (fine-tuning / context / prompt chaining+RAG / test-time compute & TTT); for each write "when it applies + cost" |
| ③ Essay | 1h | `notes/04` §2.7 | memorise Findings/Advice (never use an LLM alone, only for common tasks, always verify, augment with SE techniques) |

**Exit criterion**: when asked "can an LLM decide program correctness?", give a counterexample + mechanism + remedy (testing/formal methods/SE augmentation) within 2 minutes.

---

### D8 · Mon 12/07 · Harness engineering — 6h

| Block | Time | Material | Action |
|---|---|---|---|
| ① Definition and four elements | 1.5h | `notes/04` §3; `41-Harness.pdf` p1–p30 | memorise `Agent = LLM + Harness`; four elements (agent loop / context-memory / tool interface / control-guard); six components (Controller, Actions, Sandbox, State/Memory, Observations, Logger) — **for each, be able to answer "what happens without it"** |
| ② CoALA + AGENTS/SKILL | 2h | `notes/04` §3.4–3.5 | classify the four memory types: `AGENTS.md`=semantic, `SKILL.md`=procedural, logs/traces=episodic, `latest observation`=working; the object compressed by KV cache = episodic; explain the division of labour between AGENTS.md (durable policy) and SKILL.md (task procedure) |
| ③ Three-layer table + design | 2.5h | `notes/04` §3.6–3.7 | **write p98's Loop / Graph / Harness three-layer table from memory** (objective / scope / what it adds / does not mandate / typical failure); then write a harness design that "strengthens a weak-assertion agent" (components + policy + stopping condition + report fields) |

**Exit criterion**: within 5 minutes draw the 4-row three-layer table, and for each of "agent loops forever / edits random files / dumps huge logs" point out which layer to fix.

---

### D9 · Tue 12/08 · Mock paper A — 6h

| Block | Time | Do this |
|---|---|---|
| ① | 120min | **strictly timed 2 hours** on `mock/模拟卷A-题目.md`, only your own cheat sheet allowed (simulating real conditions) |
| ② | 90min | mark against `mock/模拟卷A-答案与评分.md`, **scoring per rubric point** (not just the final number) |
| ③ | 90min | error attribution in three classes: (i) wrong formula (ii) missing intermediate step (iii) concept unknown. For each, write one "how to prevent next time" |

**Exit criterion**: score ≥ 70/100; if below 70, move the two weakest modules to D10 morning for a redo.

---

### D10 · Wed 12/09 · Fill gaps + finalise the cheat sheet + print — 6h

| Block | Time | Do this |
|---|---|---|
| ① | 2h | redo every wrong answer from D9 (**without looking**), then check again |
| ② | 2h | finalise the cheat sheet: reorder by question number, turn the 5 must-score items into **template cards** (see §4.2), each ≤ half a page |
| ③ | 1h | **print** (double-sided, A4, 2–3 sheets) and do a "flip test": point at a random question type and you must find the page within 10 seconds |
| ④ | 1h | oral self-test: facing a blank cheat sheet, explain each module's "mechanism → assumption → counterexample" (if you cannot, you have not memorised it) |

**Exit criterion**: printed sheet in hand, and you can answer "which page has the Tarantula formula" within 5 seconds.

---

### D11 · Thu 12/10 · Exam day — 2h + exam

- Morning (2h): **cheat sheet only**, no new questions. Focus: prime-path algorithm, def-use definitions, concolic three steps, Tarantula, MS denominator, three-layer table.
- 30 minutes before: no reading; from memory write the 5 formulas (Tarantula, Ochiai, MS, fitness, MS equivalent-mutant correction).
- In-exam strategy (see §5.3).

---

## 4. Open-notes exam strategy

### 4.1 Cheat-sheet structure (already produced as `速查.pdf`, 6 A4 pages = 3 double-sided sheets, organised by question type rather than by chapter)
| Page | Content | Question type |
|---|---|---|
| **P1** | concept table (fault/error/failure, RIP, oracle, coverage formalisation) + the five graph criteria + prime-path algorithm + subsumption + **a full worked example** | Q1, Q2 |
| **P2** | data flow (def/use/du-path/ADC/AUC/ADUP worked example) + three instrumentation types + strong/weak JUnit assertions + Randoop contracts + symbolic execution | Q2, Q3, Q4 |
| **P3** | concolic five steps + three-method comparison table + EvoSuite (8 GA steps / fitness formula) + mutation (MS / equivalent mutants / operators) + Tarantula/Ochiai **filled sample matrix** | Q5, Q6 |
| **P4** | APR tool comparison table + LLM (long tail, 5 approaches, Findings) + harness (four elements / six components / CoALA / **three-layer table**) | essay questions |
| **P5** | five answering templates (graph coverage / data flow / concolic / Tarantula-mutation / three-part essay) | whole paper |
| **P6** | number list (0.833, 38/69, 777, 1.82 vs 0.273…) | essay evidence |

> After editing → run `python3 tools/build_pdf.py 速查.md 速查.pdf` to regenerate the PDF (Chrome required).

### 4.2 Five template cards (each ≤ half a page, copy straight onto the answer sheet)
1. **Tarantula card**: matrix template + `X=NEF/NF`, `Y=NES/NS`, `T=X/(X+Y)` + one line "note NES is the **number** of passing tests that executed the line, NS is the total" + tie handling.
2. **Mutation-score card**: `MS = killed / (total − equivalent)` + "stillborn mutants are not counted in the denominator" + "the three RIP lines of weak vs strong kill".
3. **Concolic card**: ① concrete execution records the path ② write `PC` at each step ③ negate one condition ④ solve the new input ⑤ **feed back and verify**.
4. **Prime-path card**: layer by length; `!` terminates, `*` loops (a path whose first and last node are the same is recorded once); the PPC test set is not unique.
5. **Three-part essay card**: `mechanism (what it does + why it works) → assumption (what it relies on) → counterexample/improvement (what if the assumption fails)`.

### 4.3 Time allocation in the exam room (120 minutes)
| Phase | Time | Do this |
|---|---|---|
| 0–5 min | 5 | read the whole paper, mark "computation" and "essay" questions, decide the order |
| 5–75 min | 70 | **do all computation questions first** (unique answers, certain marks), 15–20 min each; if over time, write the formula for partial credit and move on |
| 75–105 min | 30 | essays: list 3 points first (1 minute), then expand; **every claim needs a concrete example or number** |
| 105–118 min | 13 | go back to skipped questions; check units / denominators / ranking ties / final conclusion sentence |
| 118–120 | 2 | check name and student ID, and that answers are on the right lines |

> Handwriting: for computation questions **you must show intermediate values** (`NEF=1, NF=1, X=1.000`) — marks are for the steps; for essays **use bullets and numbers**, not a single prose block.

---

## 5. Daily check-off sheet (print and stick on the desk)

| Day | Date | Topic | Blocks ①②③ done | Exit criterion met | Cheat sheet updated | Notes |
|---|---|---|---|---|---|---|
| D0 | 11/29 | Diagnostic | ☐☐☐ | ☐ | ☐ | |
| D1 | 11/30 | Concepts + graph coverage | ☐☐☐ | ☐ | ☐ | |
| D2 | 12/01 | Data flow + JUnit | ☐☐☐ | ☐ | ☐ | |
| D3 | 12/02 | Randoop + symbolic execution | ☐☐☐ | ☐ | ☐ | |
| D4 | 12/03 | Concolic + EvoSuite | ☐☐☐ | ☐ | ☐ | |
| D5 | 12/04 | Mutation + Tarantula | ☐☐☐ | ☐ | ☐ | |
| D6 | 12/05 | Ochiai + APR | ☐☐☐ | ☐ | ☐ | |
| D7 | 12/06 | LLM | ☐☐☐ | ☐ | ☐ | |
| D8 | 12/07 | Harness | ☐☐☐ | ☐ | ☐ | |
| D9 | 12/08 | Mock paper A | ☐☐☐ | ☐ (≥70) | ☐ | score: ___ |
| D10 | 12/09 | Wrong answers + finalise | ☐☐☐☐ | ☐ | ☐ (printed) | |

---

## 6. Material index

| File | Content | When to use |
|---|---|---|
| [`notes/01-测试基础与覆盖.md`](notes/01-测试基础与覆盖.md) | concepts, graph coverage, data flow, instrumentation, full answers to Ex-Test1Q | D0–D2 |
| [`notes/02-自动化测试生成.md`](notes/02-自动化测试生成.md) | JUnit, oracles, Randoop, symbolic execution tree, concolic, EvoSuite | D2–D4 |
| [`notes/03-定位-变异-修复.md`](notes/03-定位-变异-修复.md) | SBFL row-by-row computation, mutation operators and MS, the whole APR tool chain | D5–D6 |
| [`notes/04-LLM与Harness.md`](notes/04-LLM与Harness.md) | LLM limits and strategies, harness six components, CoALA, three-layer comparison | D7–D8 |
| `materials/*.pdf` | all slides (renamed `NN-Topic.pdf`) | read alongside |
| `materials/txt/*.txt` | full text of the slides (searchable) | check wording, copy definitions |
| `materials/txt/Ex-Test1Q.txt` / `Ex-Test2.txt` | course self-assessment (fault/error/failure + graph coverage) | D0, D1 |
| `mock/模拟卷A-题目.md` + `模拟卷A-答案与评分.md` | 2-hour full mock + rubric points | D9 |
| `速查.md` / `速查.pdf` | 6-page A4 cheat sheet (generated; add to it daily, finalise and print on D10) | all along + exam room |

---

## 7. Risk plan

| Risk | Early signal | Response |
|---|---|---|
| More than 2 days behind | at the end of D4, D3 is still unfinished | cut EvoSuite close reading (memorise fitness + comparison table only), cut the LLM long-tail details (keep just the 5 approaches) |
| Repeated computation errors | the same question type wrong twice | stop drilling, return to the "template card", fix the **format for writing intermediate values**, then do 3 more of the same type |
| Concepts will not stick | cannot explain in the oral self-test | switch to "example-driven memory": bind each concept to a program (fault→`numZero`, concolic→`foo(15,10)`, MS→`foo(i)`) |
| Pre-exam anxiety | on D10 you are still opening new material | **forbidden** to open new topics; only wrong answers + cheat sheet + oral test |
| Not enough exam time | the D9 mock overruns | strictly enforce "15 minutes per question, over time write the formula and leave"; essays list 3 points before expanding |

---

*Plan generated on 2026-11-29. Tell me your progress any time; I will adjust the schedule after D5 according to what is actually done.*
