# ARIN5305 Final review notes 04 — LLM for SE and Harness Engineering

> Covers: `40-LLM.txt` (Is LLM a Dependable Coding Copilot?, 95 pages), `41-Harness.txt` (Foundations of Harness Programming & Engineering, 103 pages), `30-Review.txt` p76–p98 (the review deck).
> Principle: **the slides only**. Inference that the slides do not give and that I added is always labelled **【mine】**; anything the slides never touch is labelled **【not covered in slides】**.
> Exam-format reminder: open hard-copy notes, 2 hours, **handwritten**. → These notes are deliberately built as "tables + skeleton sentences" so they are easy to hand-copy into a crib sheet; for essay questions memorise the six-part skeleton in §4.

---

## 0. Page cross-reference (so the two decks line up)

User/review-deck page ↔ original lecture page (the same slide has different numbers in the two decks):

| Content | Review deck `30-Review` | Lecture `41-Harness` | Lecture `40-LLM` |
|---|---|---|---|
| Findings / Advice table | p81 | — | p95 |
| Desirable vs Undesirable | p89 | p54 | — |
| Loop / Graph / Harness three-way comparison | p98 | p97 | — |
| Agent = LLM + Harness (the four elements) | p82 | p13–15 | — |
| The four CoALA memories | p86–87 | p22–24 | — |
| AGENTS.md full text | p90–91 | p60–61 | — |
| Cordis / Fiber | p95–96 | p78–79 | — |

One key fact: **the Findings/Advice on review p81 is exactly p95 of 40-LLM**; the two texts are identical. If an exam question says "p81", it means the review deck.

---

## 1. Exam map (read this first to decide what to memorise)

| # | Question type | Typical wording | Answer skeleton (copy this order when writing) | Source |
|---|---|---|---|---|
| 1 | **Concept discrimination** | "Difference between harness engineering / loop engineering / graph engineering?" "Boundary vs guardrail?" "Semantic vs procedural memory?" | one-sentence definition → then "what it governs / what it does not" → finally one typical failure | 41 p13/35–36/95–97; 30 p82/98 |
| 2 | **Given a scenario, say which harness component is missing** | "An agent keeps editing the wrong file / loops forever / cannot see the test output — which component is missing?" | symptom → missing component → what observation/limit that component should provide → which failure it prevents | 41 p20–21/39–50/54 |
| 3 | **Given a bad prompt / bad harness design, find and fix the problem** | "Evaluate this harness design" "Rewrite this prompt" | walk the four desirable/undesirable items on p54 + the five misconceptions on p18 → give the rewritten prompt (with allowed files / current issue / return one action / attempt count) | 41 p18/54; 30 p89 |
| 4 | **Essay: limitations of LLMs on SE tasks and how to cope** | "Can an LLM replace a software engineer?" "Why can't we just let an LLM generate tests?" | limitation (weak logical reasoning / long tail / hallucination / made-up properties / cannot judge correctness) → one remedy per limitation (Strategy 1/2 + SE validation) → conclusion: humans keep "what", LLMs do "how" | 40 p7/26/27/28/95 |
| 5 | **Long tail / the two strategies** | "What is the long tail? Give two examples of each strategy and compare their costs" | the long-tail picture → Strategy 1 (task transformation) vs Strategy 2 (knowledge injection, 5 means) → when each applies and at what cost → often combined | 40 p27–28 |
| 6 | **Classify artefacts into the four CoALA memories** | "Classify these artefacts as working/semantic/procedural/episodic" | apply three tests: "always-on? + lifetime + carrier" | 41 p22–24; 30 p86–87 |
| 7 | **AGENTS.md vs SKILL.md division of labour** | "Why should this rule go into AGENTS.md rather than SKILL.md?" | durable policy vs task-specific procedure → then the token argument for progressive loading | 41 p59–66/94; 30 p90–92 |
| 8 | **Design question (the most likely big question)** | "Design a harness that makes an agent strengthen a weak assertion" | see the six-part template in §4: components → policy → stop conditions → reporting → evaluating reliability | 41 p9–12/20–21/37–38/60–61 |
| 9 | **Platform / theory question** | "What does the Agents SDK do?" "Cordis's temporal/spatial composability and confluence?" "Fiber lifecycle" | memorise the three-step flow on p28, the three properties on p78, the five states + disposers on p79 | 41 p28–30/76–79 |

**The topic in one sentence**: LLMs are capable but unreliable (§2); the harness is the layer that engineers that unreliable model into a reliable agent (§3); the exam tests both "do you know the concepts" and "can you design one" (§4).

---

## 2. LLM for SE

### 2.1 The SE tasks an LLM can do (memorise this one passage)

The sentence on slide p27: LLMs can facilitate various SE tasks:

| Task | English | Evidence / extension on the slides |
|---|---|---|
| Code generation | code generation | RQ-1, 240 LeetCode problems (p81–85) |
| Code summarisation | code summarization | RQ-3, Sc/Si similarity (p88–91) |
| Code review | code review | only listed among the tasks (p27), **【not covered in slides】** experiments |
| Code analysis | code analysis | only listed (p27) |
| Test generation | test generation | Differential Prompting (p38–54) |
| Fault localization | fault localization | only listed (p27) |
| Code repair | code repair | RQ-2, Refactory (p86–87) |
| Requirement analysis | requirement analysis | the SDLC figure on p9–19; the "refine requirements" loop |
| (extension) Intention inference | intention inference | **this is the LLM's strength**: p30/p36/p52 (100% correct inference on 30/40 questions) |

**The division-of-labour conclusion that runs through the whole lecture (p14)**:
> Division of labor — **Humans focus on "what"; LLMs focus on "how".**
> And "In the foreseeable future, human will maintain a major role in LLM-based software development" (p13).

### 2.2 Core limitations (the most frequently examined point of this topic)

| # | Limitation | Slide wording / evidence | Immediate consequence |
|---|---|---|---|
| L1 | **weak logical reasoning** | "A fundamental limitation of LLM is that it is weak in logical reasoning. Answers that require logical reasoning are not necessarily correct." (p7) | the generated program "looks right" but is semantically wrong |
| L2 | **long tail of training data** | "LLM training data has a very long tail"; every SE task t falls in some zone of the long tail (p27) | good on common tasks, collapses on rare ones |
| L3 | **hallucination / making up properties** | "they often make up stories (or properties) based on the code that LLMs have learnt" (p95); "ChatGPT may make up a code summary based on training samples similar to the given buggy code" (p91) | produces confident but invented "properties/evidence" (e.g. coverage implications, expected outputs) |
| L4 | **cannot reliably judge program correctness** | "Cannot reliably reason about if a program is correct" (p12); "LLM Chat cannot tell whether a program is correct or not" (p36) | cannot serve as a test oracle, nor as the final arbiter in a review |
| L5 | cannot state the actual output / expected output | the three challenges on p36 | cannot complete test judgement on its own |
| L6 | generated tests are mostly false positives | "More likely a false positive than a true positive" (p26); "test cases generated by LLMs can result in many false positives, even they generate many test cases achieving high code coverage" (p34) | high coverage ≠ effective tests |
| L7 | insensitive to small perturbations of familiar code | "LLMs are relatively insensitive to small perturbation in the code that they have often seen" (p61) | sees a "familiar shape" and reuses the remembered implementation |
| L8 | ignores the given constraints | in the gcd completion experiment "May ignore the given constraint" (p77–78) | task constraints must be enforced by the harness/tests |
| L9 | repair is not minimal | "repaired programs may not exercise the minimal changes necessary" (p93) | patches are hard to review and may bring unrelated changes |

### 2.3 Counterexample walk-through: `max_sublist_sum` (must memorise; use it as the example in essays)

**Requirement (p6)**: given an integer list `nums`, return the maximum possible sum of any **contiguous sub-list**.

**The code the LLM generated (p6, verbatim)**:

```python
def max_sublist_sum(nums):
    if not nums:
        return 0
    max_sum = nums[0]
    for i in range(1, len(nums)):
        if nums[i] > nums[i-1]:
            max_sum += nums[i]
        else:
            max_sum = nums[i]
    return max_sum
```

**The fact given on the slides (p8)**: Input `[4, -5, 2, 1, -1, 3]` → **Output: 2**, **Expected output: 5** (sublist `[2, 1, -1, 3]`).

**【mine】Step-by-step hand computation (you can draw this table in the exam to show "why it is wrong")**:

| i | `nums[i]` | Compare `nums[i] > nums[i-1]` | Branch taken | `max_sum` |
|---|---|---|---|---|
| — | — | — | initialise `max_sum = nums[0]` | 4 |
| 1 | -5 | -5 > 4? no | reset | **-5** |
| 2 | 2 | 2 > -5? yes | accumulate | -3 |
| 3 | 1 | 1 > 2? no | reset | **1** |
| 4 | -1 | -1 > 1? no | reset | **-1** |
| 5 | 3 | 3 > -1? yes | accumulate | **2** |

Returns 2 ≠ 5.

**Why it is wrong (three layers; the exam marks them layer by layer)**:

1. **Algorithm layer**: it misreads "maximum subarray sum" as the local pattern "**accumulate whenever adjacent elements increase**".
   - it lacks the invariant over the two states (the correct version is Kadane's, on p22):
     `cur_max = max(cur_max + num, num)`; `max_sum = max(max_sum, cur_max)`.
   - it **never maintains a global optimum**: `max_sum` only keeps "the current run", and once a decrease appears all the accumulated value is thrown away, so the better subarray that crosses the negative number (`[2,1,-1,3]`, sum 5) can never be found.
   - it uses `max_sum` both as "current run sum" and as "historical best", **forcing two roles into one** — that is the root of the bug.
2. **Specification layer**: the requirement "if all numbers are negative the maximum sum is 0" is not implemented. For `[-2, -4, -6, -5]` the same logic hand-computes to **-11** where **0** is expected (p15 Test 4). Likewise `[-1, 2]` hand-computes to 1 where 2 is expected (p15 Test 2) — exactly the two ✗ marks on p17.
3. **LLM layer (the explanation the slides want)**: this is not a "typo" but **weak logical reasoning (p7)**: the model retrieves from its training data the high-frequency code shape "loop + compare adjacent elements + accumulate" ("insensitive to small perturbation" p61 / "make up stories or properties" p95), and does **surface pattern matching** instead of deriving the invariant. That is why it passes common cases such as `[]`→0 (p15 Test 1) yet collapses on inputs that need real reasoning.
4. **An important accompanying fact**: another buggy version `mp1` actually outputs **4** on the same input (p32–35) where 5 is expected → on the same "simple" task the whole LLM family (ChatGPT / GPT-4 / Vicuna) **exhibits the test oracle problem together** (p32). So this is not an occasional slip of one model.

**This one example supports four arguments at once in an answer**: (1) weak logical reasoning; (2) cannot judge correctness; (3) tests are needed to expose it (p34); (4) SE techniques (differential testing) are needed to remedy it (p41–46).

### 2.4 The long-tail picture (p27, one sentence you must memorise)

> **Horizontal axis = Amount of Training Data, vertical axis = Task. Every SE task t falls in some specific zones of the long tail, where LLM training is insufficient.**

- Corollary 1: **there is a long tail even inside one task** — "sorting" is very common, but "subarray sum where a tie must be resolved stably + all-negative returns 0" slides into the long tail. So "common task" is a matter of degree, not a binary property.
- Corollary 2: p27 states explicitly **"We favor open models over closed models"** — only open models can be fine-tuned / deployed locally, which is what the first item of Strategy 2 presupposes.
- Corollary 3: this explains why p57 says Differential Prompting only works when "similar code can be found in public repositories" — **finding no similar code = sitting deep in the long tail**, where the inferred intention will be "incomplete or contains errors" and no good reference version can be produced.

### 2.5 The two strategies (p28, table you must memorise)

p28 splits the "research view" into two questions and then gives two strategies:

> **Benchmarking**: evaluate a model M's true performance on a specific task.
> **Empirical studies**: characterize the required/missing knowledge for a specific task by model M.
> **Strategy 1**: Develop an effective SE transformation from t to t1, t2, … where M is well trained on t1, t2, …
> **Strategy 2**: Develop effective SE techniques to enrich M's knowledge for t by embedding the missing knowledge.

#### Strategy 1 — task transformation t → t1, t2, … (move the task into the LLM's "comfort zone")

| Item | Content |
|---|---|
| Core idea | do not change the model, change **how the task is expressed**: decompose/rewrite "task t that the LLM is bad at" into "t1, t2, … that it is good at", then use SE means to compose the sub-results into an answer for t |
| Canonical instance in the slides | **Differential Prompting** (p37–47): instead of asking the LLM directly for a failing test (t, long tail), split it into:<br>t1 = "infer the program's intention" (p30/p36/p52, an LLM strength)<br>t2 = "generate a reference version from the intention" (p40, an LLM strength)<br>then use **differential testing** to compare the outputs of the PUT and the reference → obtain a failing test (p41) |
| Other evidence of the same family | the test oracle problem on p32–35 also "routes around the oracle"; p58–60 further use **backward analysis + forward analysis + symbolic execution** to scale a "unit-level failing test" up to a PUT-level failing test (s(y) abstraction + Symvalic Execution Builder); p23–25 **failure-driven test generation** (generate a failing test → feedback → repeat) |
| When it applies | the task itself needs reasoning/judgement the LLM lacks, but **can be decomposed into sub-tasks it has seen plenty of**; and an automatable "composer" exists (differential testing, symbolic execution, constraint solving) |
| Cost | (1) requires **extra design of the transformation and the composer** (the engineering cost is on the SE side, not the model side); (2) depends on the premise that **"similar code exists"** (p57 is explicit: only works for common coding tasks; otherwise intention inference is incomplete/wrong and no reference can be generated); (3) the reference itself may be buggy → introduces **false positives** (p42–45: mr1 outputs 5 and mr2 outputs 5, yet on `[-1,2]` mr1 outputs 1 and mr2 outputs `-inf`, so the two references have different bugs); (4) the assumption that multiple references agree only means "likely to be correct", not a guarantee (p45) |

#### Strategy 2 — knowledge injection (enrich M's knowledge for t)

p28 lists 5 means; for each we give "when it applies / cost":

| Means | How (slide basis) | When it applies | Cost / risk |
|---|---|---|---|
| **Model fine-tuning** | adapt the model with domain data | the task is frequent, data is plentiful, domain rules must be "baked" into the model | needs annotated/training data and compute; invalidated as soon as the model is updated; the reason p27 says "favor open models" is precisely that a closed model cannot do this step. **【not covered in slides】** concrete cost and effect data |
| **Context in prompts** | write the missing knowledge straight into the prompt | the knowledge is small, the task is one-off, reproducibility is required | limited by the context window; p70 points out that "giving too much context at once degrades reasoning, loses focus"; p18 points out that a prompt is not the whole agent |
| **Prompt chaining (with additional feedback between prompts)** | several prompt rounds with **feedback** (test results/failure messages) in between | tasks needing "try—correct" (repair, test strengthening, debugging) | rounds↑ → tokens and latency grow linearly; needs **stop conditions** or it loops forever (p97's typical failure for the loop dimension: "loops forever, or stops too early"); feedback quality decides success (bad feedback = going round in circles, see the p54 undesirable) |
| **Retrieval-Augmented Generation (RAG)** | retrieve from an external knowledge base and paste into the context | the knowledge base is large, changes often, and should not go into the weights | retrieval quality is the ceiling; retrieved results pollute the context; the recalled content itself may be wrong. **【not covered in slides】** evaluation details of RAG |
| **Test-time compute / Test-time training (TTT)** | sample more / try more / adapt online at inference time | tasks where "a few tries are needed to get it right" | compute cost grows with the number of attempts. Empirical support in the slides: p87 "Multiple attempts are often needed for finding a correct repair"; p84 5 attempts per problem; p50–54 each experiment repeated 10 times |

**Strategy 1 vs Strategy 2 in one sentence (for the end of an essay)**:
> Strategy 1 changes **the shape of the task** to accommodate the model; Strategy 2 changes **the model's/context's knowledge** to fit the task. The former stakes reliability on SE's automated composers, the latter on knowledge supply and multi-round feedback; **real systems use both** (Differential Prompting is at once a Strategy 1 transformation + a Strategy 2 prompt chaining with feedback).

### 2.6 Benchmarking vs Empirical study (easily confused, must be separated)

| Dimension | Benchmarking | Empirical study |
|---|---|---|
| Definition on p28 | evaluate a model M's **true performance** on a specific task | **characterize the required/missing knowledge** for a specific task by model M |
| The question it answers | "how strong is it?" (a score) | "why does it fail? what knowledge is missing?" (the mechanism) |
| Output | pass rate, precision, repair rate | failure modes, knowledge gaps, directions for improvement (→ fed straight into Strategy 1/2) |
| Slide instances | RQ-1 240 LeetCode problems (p81–85); RQ-2 1783 buggy Refactory programs (p86–87); RQ-4 7 CodeForces problems (p54) | RQ-2 distribution of intention-inference success (p52); RQ-3 Sc vs Si similarity distribution (p88–91); the "anatomy" analysis on p57 (why it only works on common tasks) |
| Relation | first benchmarking tells you the gap, then empirical study tells you **which knowledge is missing**, finally Strategy 1/2 fills it | same |

### 2.7 Key empirical numbers (for a handwritten crib sheet; 2–3 are enough)

**RQ-1 code generation (p81/p84–85)**
- Benchmark: LeetCode **240 = 2×4×3×10** (2 periods 2016–2020 / 2022; 4 task classes Array/String/Hash table/Sorting; 3 difficulty levels; 10 problems per combination); **5** attempts per problem.
- Reading "8 (0.66)": 8 of the 10 problems produced a correct program in some attempt; on average **66%** of the generated programs were correct.
- Consistent with the OpenAI report (p85, GPT-4 vs GPT-3.5): LeetCode easy **31/41 vs 12/41**; medium **21/80 vs 8/80**; hard **3/45 vs 0/45** → the harder, the worse.
- Three models (p83): ChatGPT (2022-11), Codex (2021-06), CodeGen (2022-03, **open-source local**).

**RQ-2 program repair (p86–87, Refactory: 2442 correct + 1783 buggy, 5 common task classes)**

| Problems | #LoC | #Buggy | GPT Top-5 | GPT AVG-5 | Dex Top-5 | Dex AVG-5 |
|---|---|---|---|---|---|---|
| Seq Search | 10 | 575 | 89.0% | 17.8% | 63.3% | 14.3% |
| Uniq Dates | 28 | 435 | 74.0% | 14.9% | 61.4% | 12.5% |
| Dup Elim | 7 | 308 | 97.7% | 19.5% | 83.8% | 17.9% |
| Sorting Tup | 9 | 357 | 87.7% | 17.5% | 58.3% | 12.0% |
| Top-k Elm | 11 | 108 | 97.2% | 19.3% | 50.0% | 15.7% |
| **Overall** | 14 | 1783 | **87.1%** | **17.4%** | **64.6%** | **14.1%** |

- The huge gap between Top-5 and AVG-5 (87.1% vs 17.4%) is **the most persuasive number in the whole lecture**: the LLM "can do it" but is **extremely unstable**. Quote it in an essay to argue "many attempts are mandatory + validation is mandatory".
- Reference: Refactory reaches overall **90.8%** with a 1 min budget (p86) → the LLM is "comparable to state-of-the-art" (p93), not crushing it.
- Extra: **a high-quality test suite matters** (p87); adding the problem description to the prompt gives only a "slight improvement" (p86).

**RQ-3 code summarisation (p88–91)**
- Define Sc = similarity between the summary of a correct implementation and the original problem description; Si = similarity for an incorrect implementation; similarity is computed with **BERT embeddings**.
- Intuition: if a summary reflected correctness, then distribution(Sc) ≠ distribution(Si).
- Result (p91): **for buggy implementations, ChatGPT's summary is equally similar to the original problem description** → it "**makes up** a summary from similar buggy code in the training samples", i.e. a **hallucinated summary**, which cannot be used as a correctness signal.
- Counterexample (p90): for a buggy implementation with "Missing return statement" the summary says "Does not return anything" (in that case the summary does point at the symptom), but **over the whole distribution** it still cannot serve as a correctness signal — **do not** use it as evidence that "the LLM can judge correctness".

**The three Summary points for RQ-1/2/3 (p92–94, usable as the closing sentence of an essay)**
- Generation: ChatGPT beats the then-SOTA LLMs; it can generate (nearly) correct code for **simple common tasks**; **the test suite is key to evaluating generation quality**; a precise and concise problem description helps.
- Repair: comparable to SOTA; many simple common tasks are fixed within 5 attempts; but **the repair is not minimal**; "ChatGPT is a helper to programmer, but **not yet an autonomous, dependable coding assistant**".
- Summarisation: it cannot always give a complete summary; it can "hint" at the intended behaviour of a buggy program → a research opportunity: **can this hint be leveraged to generate test oracles**.

### 2.8 Findings / Advice table (review p81 = lecture p95, **must memorise**)

| Findings | Advice |
|---|---|
| LLMs can perform common coding tasks | **Avoid using LLMs alone** |
| However, they often **make up stories (or properties)** based on the code that LLMs have learnt | **Use LLMs mainly on common tasks** |
| Using LLMs alone to solve coding tasks (**even the common ones**) is not effective | **Always validate (test) LLMs' answers** |
| — | **Augmenting LLMs with existing SE techniques can significantly boost its dependability** |

> Memory hook: **"never alone / common only / always verify / add SE"** (the 4 advices). Note "even the common ones" — even common tasks cannot be done alone; this is the most counter-intuitive point and the easiest to examine.

### 2.9 The full Differential Prompting flow (the only case study explained in depth)

1. **Observation**: the naïve approach of asking directly for a failing test fails (p38). Example: the LLM gives `[1, -1, 2]` — "reaches the faulty statement, but cannot lead to an incorrect output" (actual output = expected output = 2). So "reaching the faulty statement" ≠ "exposing the fault".
2. **Key insight**: the LLM **can infer intention** (p30, p39).
3. **Transformation**: use the inferred intention to generate **reference version(s)** (p40 assumes a single correct version → but that is unreliable; p43–44 generate two buggy versions mr1 and mr2).
4. **Differential**: when the PUT and the reference differ, that input is a failing input; take the reference's output as the expected output (p41).
5. **Hardening**: use **several** reference versions and take the "**consistent output**" as expected (p45–46):
   > "Insight: **Consistent outputs of the reference versions are likely to be correct**."
6. **Evaluation** (three RQs on p48): RQ1 how often a failing test is found; RQ2 intention-inference success rate; RQ3 rate of good reference generation.

**Results (p50, 40 QuixBugs buggy programs, gpt-turbo-3.5, 10 runs)**

| Method | FT-IA | FT-Ia | FT-ia | Passing | Invalid | No Soln | Precision |
|---|---|---|---|---|---|---|---|
| Pynguin (ASE22) | 8% | 2% | 0% | 32% | 56% | 0% | NA |
| Direct Prompting | 29% | 19% | 8% | 30% | 15% | 0% | 43.9% |
| **Differential Prompting** | **75%** | 2% | 0% | 0% | 0% | 23% | **97%** |

- **The test classification on p49 (you must be able to explain it)**: `FailingTest-IA` = causes a failure ✓ and the assertion is correct ✓; `-Ia` = causes a failure but the assertion is wrong; `-ia` = neither fails nor asserts correctly; `Passing/Invalid` = passes / throws.
  > "A test input is **failing** if it causes a failure in the incorrect version. An **assertion is correct** if the input does not cause failure for the correct version."
- On correct programs (p51): Differential Prompting has 97% "No Soln" — **not finding a failing test on a correct program is a good thing** (no false alarms).
- Data after the training cutoff (p54, 7 CodeForces problems): FT-IA 41%, precision **87%** (Direct Prompting only 7% / 9%) → it still holds on unseen problems, but "No Soln" rises to 53% (a larger proportion found nothing = the long tail showing up).
- RQ2 (p52): **30/40** problems correct in all 10 runs (100%); **7** problems 70–90%; **3** problems only 10–30% → "intention is inferable" also has a long tail.
- RQ3 (p53): a good reference is defined as one that passes the bug-revealing tests shipped with the buggy program (p53/p57); Differential Prompting clearly produces more good references.
- **The five sentences of the p61 Summary** (a template for the conclusion paragraph): naïve LLM generation of failing tests is **ineffective**; LLMs are pretrained on common coding tasks; they are **insensitive to small perturbations** of familiar code; they **can infer intention**; therefore **differential testing** can find failing tests effectively.

---

## 3. Harness Engineering

### 3.1 Definition: Agent = LLM Model + Harness (p13, the core of the core)

The original text (p13):
> An agent harness contains **four core elements**. It is a **runtime engineering layer** that wraps one or more language models and turns them into an agent that can reliably complete tasks in an external environment. It **transforms stateless, unreliable language models into a reliable, stateful agent that can use tools, detect mistakes, self-repair, and pursue long-running goals.**

How to memorise it piecewise (use these points in the exam):

| Half-sentence | Keywords |
|---|---|
| Input side | stateless, unreliable |
| Output side | reliable, **stateful**, use tools, **detect mistakes**, **self-repair**, pursue long-running goals |
| Essence | a runtime engineering layer — not a prompt, not the SDK itself |

**Why a harness is needed (p4–5)**:
- "Much of an agent's performance comes from its surrounding system"; "**A harness decides what the agent can do next and what feedback it sees**".
- **Decoupling**: the harness decouples the backend LLM from the deployment runtime → users can keep the same sessions / workflows / rules / tools / scripts / guardrails / resources and only swap the underlying model.
- Users can own the infrastructure: sandbox, storage, approval, credentials are all harness components.
- The harness can be continuously improved as the environment evolves.
- p93: the harness lets an agent do long tasks reliably and **mitigates context rotting and "getting lost in the middle"**.

**The harness also has to start from the "test harness" (p6–9)**:
- Harness = execution control layer: prepare inputs and the environment (clean JVM, classpath, temp files) → invoke the PUT → collect outputs and observations → clean up side effects → may retry.
- "**Harness engineering includes loop engineering**: the harness can run, observe, adjust, and retry" (p6).

### 3.2 Classical vs Agent Harness (p16, four lines you must memorise)

| Dimension | Classical test harness | Agent harness |
|---|---|---|
| Input | Fixed input | **Dynamic task context** |
| Flow | Single sequence (setup→execute→assert→report→cleanup) | **Repeated interaction loop** (reason→act→observe) |
| Feedback | Pass/fail verdict | **Detailed observations** (compilation errors, test results…) for the next action |
| Planning | No planning | **Planning and recovery** |
| Positioning (p92) | **verify** (a verdict) | **support problem solving** (especially when the LLM has to generate/revise tests) |

### 3.3 The four core elements (p13) + where Context/Loop/Graph/MCP sit

```
                    ┌────────────── LANGUAGE MODEL ──────────────┐
                    │                                            │
  AGENT LOOP ───────┤  Loop: Reason - Act - Observe - Update      │◄── Loop Engineering
  CONTEXT/MEMORY ───┤  Manages updates of context/memory         │◄── Context Engineering
  TOOL INTERFACE ───┤  Acts and observes the environment          │◄── MCP connects external services
  CONTROL/GUARD ────┤  Limits, verifies, constrains execution     │◄── Graph Engineering (workflow graph)
                    └────────────────────────────────────────────┘
```

| Core element | What it governs (p13/p14) | Related concept | Where that concept sits among the four |
|---|---|---|---|
| **Agent Loop** | Reason→Act→Observe→Update (elaborated loop in the figure on p15) | **Loop Engineering** | only responsible for "turning one attempt into a better next attempt" (p14); it is part of the harness |
| **Context / Memory Management** | manages the updates of context and memory | **Context Engineering** | it is one of the four elements, specialised |
| **Tool Interface** | act and observe on the environment | **MCP** | MCP = the protocol layer that connects external services |
| **Control / Guard Mechanisms** | limit, verify, constrain execution | **Graph Engineering** | specify behaviour with a workflow graph (state/branch/retry/recovery) |

> Note: in the original p13 the four terms are **marginal notes on a figure**, and the positional information is lost when the text is extracted. The "where it sits" mapping in the table above is **【mine】** (the most natural pairing by meaning: Loop↔Agent Loop, Context↔Context/Memory, MCP↔Tool Interface, Graph↔behaviour specification of Control/Guard). If the exam only asks "what are the four elements", you need not write this mapping; if it asks "where do Context Engineering / Loop Engineering / Graph Engineering / MCP each sit", answering with the qualitative wording of p14/p95 is safer.

**Four sentences that fix the relationships (p14 + p95)**:
- Loop engineering **is the control-loop design inside harness engineering**: it turns one attempt into the next better attempt.
- Context engineering governs "what the model sees"; it is one of the four elements.
- Graph engineering governs "how behaviour is modelled as a graph"; it is one **orchestration technique** of the harness (p97: a focused orchestration technique).
- MCP governs "how the tool interface connects to external services".

### 3.4 The six components (p20–21) + "what happens without X"

| Component | Role (slide wording) | Key boundary (p43–52) | **Without it → typical failure (【mine】, built from the symptoms on p54/p18/p56)** |
|---|---|---|---|
| **Controller** | implements **loop control**; decides whether to ask for another attempt after a weak or incorrect assertion | decides "retry / stop" | the agent stops after one round, or **retries the same failure forever** (p97's typical loop failure: "repeats the same mistake, loops forever, or stops too early"); no stop condition = burning tokens |
| **Actions** | bounded, executed by pre-defined tools (read file / edit test file / run tests); mid-level granularity (p41) | expose only read/search/edit/run tests/inspect logs (p39) | either it can do nothing (too fine: one token per change, noisy and inefficient); or a single coarse `repair()` hides "what was actually changed" (too coarse: brittle, hard to debug); **arbitrary shell commands** lead to edits of unrelated files (p39) |
| **Sandbox** | isolated execution so the agent can safely write/delete temporary files; controls the FS, controls the network, prevents destructive actions (p52) | must not touch unrelated files/network, must not delete | the agent edits the PUT or system files, leaks secrets/credentials, deletes the wrong report file (p52); no reproducibility (p39 reproducibility) |
| **State / Memory** | remembers the goal, the files already inspected, past actions and observations; **a compact working memory, not the full transcript** (p48–49) | store summaries & history, not full raw transcript | every failure **starts from scratch** (p49 "State helps the backend LLM avoid starting over after every failure"); it forgets the attempt count and repeats the same assertion; the context blows up → context rotting |
| **Observations** | converts raw output into a **structured short conclusion** (Status / Summary / Next step); the observation space = file content / test output / compiler errors / exit codes (p44) | raw output must be filtered into a short status message | the agent drowns in **hundreds of lines of build log / a long stack trace** (p45); it only receives pass/fail → "a passing test can hide a bad patch" (p55), so it cannot see the crucial fact "the assertion is too weak" and cannot correct itself |
| **Logger** | records every action, every observation, timestamps, **attempt counts**; supports replay/debugging (p47) | **logs are for replay/debug, not for the backend LLM to reason over directly** (p47) | it cannot compare the first and the second attempt; failures are unexplainable and cannot be replayed (p47); "does not record the attempt number" (p54 undesirable); dumping logs into the model pollutes the context instead |

**Data flow between the components (p20–21 / p37; use this directly for a drawing question)**

```
Backend LLM ──recommends action──► Harness ──► Program under Test
      ▲                              │  └──► Generated Test
      │                              │  └──► Test Runner
      │                              ▼
   Prompt Builder ◄── State/Memory ◄── Observations (structured)
        ▲                                   │
        └──────────── Logger (side channel) ◄┘
```

**The three questions on p12 (a general mnemonic for "which component is missing")**: the agent needs reliable tools to answer
1. **Which files matter?** → State/Memory + the file scope of Actions
2. **What actions are allowed next?** → Control/Guard + Actions
3. **How to log the attempt so the next try builds on what was learned?** → Logger + Observations

### 3.5 Boundaries vs Guardrails (p35–36, extremely frequently examined)

| Dimension | **Boundary** | **Guardrail** |
|---|---|---|
| Essence | **design limits**: define what the harness exposes from the outset | **runtime checks**: check at runtime and **block** bad actions |
| Implementation | allowed-action list, file scope, execution permissions (the LLM cannot bypass them) | `input_guardrail` / `output_guardrail` / `tool_input_guardrail` / `tool_output_guardrail` (p31–32) |
| When | design time (before exposure) | at runtime, on the input / tool / output boundaries |
| Example | only allow read/search/edit/run-test on the target file; **do not expose an arbitrary shell, do not expose unrelated paths** | reject an edit that "changes the PUT although the task is to strengthen a test" |
| Relation | **boundaries define safety policies/guidelines; guardrails are runtime checks of boundaries customized to a task** (p35) | same |

**Why bounded actions matter (p39, four to memorise)**:
1. Prevent **wrong-file edits** (editing `ReportWriter.java` instead of the generated test)
2. Prevent **arbitrary commands** (a shell command changing unrelated files)
3. **Reduce search space** (only read/search/edit/run tests/inspect logs)
4. **Improve reproducibility** (the test always uses a temporary output file; **validate dependency of outputs on inputs**)

**Action granularity (p41)**: too coarse → brittle/hard to debug; too fine → noisy/inefficient; **mid-level is best** (read file, edit file, run tests), "good harnesses mirror useful developer actions".

### 3.6 The four CoALA memories (the main battlefield of classification questions)

Source: `Sumers, Yao, Narasimhan, Griffiths (2024), Cognitive Architectures for Language Agents, TMLR`.
CoALA = **C**ognitive **A**rchitectures for **L**anguage **A**gents; it provides a unified taxonomy of language-agent memory.

| Type | CoALA analogy | Definition / what it stores | Typical carrier (as listed on the slides) | always-on? | Lifetime / updates | Human analogy |
|---|---|---|---|---|---|---|
| **Working Memory** | ~**local variables** | the agent's **scratchpad**: the active context of the current decision cycle — the current prompt, the **latest observation**, the next action, the **context retrieved by RAG** | the current prompt + state; "Prompt + State" in the context window (p66) | **yes** (but only for the current cycle) | **short-term**; refreshed on every observe/update in each decision cycle, never stored long-term | the draft I am computing right now |
| **Semantic Memory** | ~**constants** | **durable facts, concepts, borders(boundaries), domain rules** | the various `.md` files: **README.md, CLAUDE.md, AGENTS.md**, knowledge base, **RAG** | **yes (always-on long-term)** | **loaded when the agent starts** and kept in durable memory for the whole run (p59); changes need humans/version control | **What I know about the world** |
| **Procedural Memory** | ~**function parameters** | the **workflow, executable skills, tool usage rules, guardrails, templates** the current task needs | reusable **SKILL.md** (+ scripts/examples/resources) | **no** — **progressively loaded** (on demand) | long-term memory but **loaded on demand**; "Skills do not always reside in memory; they are loaded on-demand" (p62); it can be unloaded after use | **How I perform a specific task** |
| **Episodic Memory** | ~**global stacks or queues** | **historical trajectories, logs, chain-of-thoughts, self-reflection notes** (the record of past failures/successes) | logs/trajectories (the Logger's output), state summaries | **no** (injected after compression) | **long-term but continuously updated**; limited by the context window, so **the agent periodically compresses/summarises**; **it is the target of KV cache optimisation and memory compression**; a new Google finding: **memory compression can be driven by states** | **What happened to me before** |

**Three tests for a classification question (you can hand-write this as a small procedure)**:
1. Is it valid only "for the current step"? → **Working**
2. Is it "long-term, declarative, facts/rules, loaded at start-up"? → **Semantic** (the carrier is usually a `.md` policy/knowledge file)
3. Is it "an executable procedure/skill, loaded on demand"? → **Procedural** (carrier SKILL.md)
4. Is it "a record of what happened, which gets compressed"? → **Episodic** (logs/trajectories/reflection)

**An important limitation on p24**: **"Not all agents require all four types of memories"** (a simple reflex agent / a customer-support agent / a coding agent each need a different set) — **【not covered in slides】** which types each agent class uses, so do not invent it in the answer.

**Easily confused pairs (the traps the exam likes best)**:
- **AGENTS.md = Semantic** (durable policy/rules/facts), **SKILL.md = Procedural** (procedure/workflow). Both are "long-term", but one is always-on and the other on-demand.
- **The Logger's logs** feed two layers at once: **Episodic** (history for future decisions) and humans for replay; but **logs do not enter the LLM's reasoning context directly** (p47 boundary) — writing "logs belong to working memory" is wrong.
- **KV cache / memory compression** targets **Episodic**, not Semantic.

### 3.7 AGENTS.md vs SKILL.md (p59–66, p94)

**The design principle of p65/p94 (one sentence you must memorise)**:
> Use **AGENTS.md** for **durable project policy and rules**, **SKILL.md** for **reusable procedures**, and **the harness** to **enforce control at runtime**.

| Dimension | **AGENTS.md** (= agent/custom instructions) | **SKILL.md** (= skill) |
|---|---|---|
| What it is | **always-on (or default) instructions** capturing project-level knowledge, coding guidelines, preferences | **reusable capability** (code reading / test writing / patch refinement) |
| What it governs (p60–61) | **durable policy**: Mission, **Validation Requirements**, **Scope Boundaries**, **Progress Control**, **Reporting Requirements** | **task-specific procedure**: workflow, state management, troubleshooting, when to use / when NOT to use |
| When it is loaded | **loaded when the agent starts**, resident in durable memory for the whole run (p59) | **loaded on-demand / progressively loaded** (p62/p70) |
| Belongs to | **Semantic memory** | **Procedural memory** |
| Who enforces it | **the harness enforces these rules at runtime** | the harness still has to manage execution / cleanup / retries itself (p65) |
| Writing tips | policy-like and decidable ("Treat a test as strong only when a relevant incorrect behavior would cause it to fail") | concrete steps + scripts + examples + references |

**The section structure of AGENTS.md (p60–61; copy these six sections verbatim in a design answer)**

1. **Mission**: Improve a weak test/assertion to verify a stated, observable requirement. A strengthened check must be **narrow, reproducible, and capable of distinguishing the intended behavior from a relevant incorrect behavior**.
2. **Role of This File**: this file defines **durable policy** (evidence standards, scope boundaries, progress rules, reporting requirements); **the task-specific `SKILL.md` provides the concrete procedure / inputs / examples**; **the harness enforces these rules at runtime**. (This section is itself often examined as the source wording for the "division of labour".)
3. **Validation Requirements**: read the requirements/PUT/existing tests → state which requirement the assertion is supposed to verify → explain why the existing check is weak/incomplete/overly broad → the oracle must rest on **observable behavior**, not on implementation details or unsupported assumptions → **run and record command/result/observation** → **a test counts as strong only when a relevant incorrect behavior would make it fail** → "Program outputs should depend on inputs".
4. **Scope Boundaries**: change only the target test/assertion/harness artifact you are authorised to touch; **when the task is only to strengthen a test you must not modify the PUT**; do not modify the spec, expand the task, or fake a pass with unrelated files; use only relevant files/tools/execution targets.
5. **Progress Control**: keep the target / requirement / proposed assertion / latest observation / next action explicit; **every iteration must add new evidence** (a newly checked requirement or file, a more discriminating assertion, a changed execution result, a smaller and clearer test case); **do not rerun the same assertion with the same expected observation**; **stop conditions: a requirement-backed check passes / no supported strengthening remains / the iteration or time budget is exhausted**.
6. **Reporting Requirements**: report the requirement, the original check, the strengthened check, the observed result; explain why it is stronger and in scope; **distinguish a genuine verification gap from an invalid input / unsupported expectation / unrelated failure**.

**The structure of SKILL.md (p62–64)**

```markdown
---
name: test-debugging
description: Use when diagnosing failing tests or flaky behavior.
---
# Test Debugging Skill
When asked to debug a test failure:
1. Read the failing test and the implementation.
2. Identify the smallest reproducible check.
3. Run the narrowest relevant test command.
4. If the failure is caused by an assertion mismatch, explain the exact expectation gap.
5. If the failure is caused by missing setup, list the setup steps needed.
Use supporting files in this folder when needed:
- [test template](./templates/test-template.py)
- [common failure patterns](./knowledge/failure-patterns.md)
```

- **The YAML header has exactly two fields: `name` + `description`**. The job of `description` is to **state "what it does + when to use it"** (p62).
- The body typically has three blocks (p64): **Workflow** (read the target code → check existing conventions → generate tests → run the check → **strengthen the assertion so the requirement is fully checked**), **State management** (record actions and observations, **count the number of attempts**), **Troubleshooting** (on failure, first decide whether the assertion itself is wrong).
- Also write **When to Use This Skill** and **When NOT to Use** (pointing at other skills such as run-tests / migration / writing-mstest-tests) to avoid false triggering.
- File layout (p63): `my-repo/AGENTS.md` + `skills/<skill-name>/{SKILL.md, templates/, knowledge/, references/, scripts/, examples/, resources/}`.
- Why **progressive loading / on-demand loading** (p70): keep the main SKILL.md under **500 lines / ~5,000 tokens** and put details in `references/` for **progressive disclosure**; "Too much context at a time **degrades the model's overall reasoning ability**, causing it to lose focus and attention".
- How it is implemented (p66): load the relevant skill instructions **silently into the context**; the usual organisation of the context window (outside→in): **Agent instructions → Tool descriptions → Active Skills → Prompt + State**.

**The 5 Skill Best Practices (p68–72, usable as a short-answer question)**

| # | Principle | Key point | Counterexample |
|---|---|---|---|
| 1 | **The description is the trigger** | write a **clear, detailed, slightly pushy** description: what it does + when to run it | writing only "generates reports" → the agent uses its base knowledge and **does not load the skill** |
| 2 | **Build from Expertise** | comes from real runbooks / real artifacts / project experience | generic platitudes ("validate inputs", "handle errors appropriately") do not enrich knowledge |
| 3 | **Spend Context Wisely** | < 500 lines / 5k tokens; details go into `references/` (progressive disclosure) | too much context → degraded reasoning, loss of focus |
| 4 | **Make Use of Scripts** | give deterministic steps to scripts/tools | letting the LLM do arithmetic on the fly → arithmetic errors (column totals ≠ row totals), inconsistent results across runs; a tiny rewording of the prompt changes the procedural logic and breaks the pipeline |
| 5 | **Vet a Skill before running it** | audit third-party skills, scripts and directory structure before installing/executing them | **>35% of public skills have security flaws, 13% contain critical threats (prompt injection / malware)**; an unvetted script can read the local FS, expose env vars, and steal API keys (data exfiltration) |

### 3.8 Desirable vs Undesirable harness behaviour (review p89 = lecture p54, must memorise)

| Desirable | Undesirable |
|---|---|
| **Limits the agent to relevant files** | **Let the agent edit arbitrary files** |
| **Returns a compact failure summary** | **Gives a huge wall of log text** |
| **Records every action** | **Does not record the attempt number** |
| **Suggests the next allowed step** | **Fails to tell the agent what to do next** |
| **Prompt with clear instructions** (example below) | **Bad prompt example: "Fix everything."** |

**A good prompt example (p54 / p20 / p53 combined; memorise this version for the exam)**:
```
You are helping strengthen a generated test.
Goal: verify that ReportWriter writes the expected content.
Attempt: 1
Allowed: you may only edit the generated test file. Do not modify the PUT. Do not delete files.
Current issue / latest observation: the file exists, but the content assertion is weak (content not checked).
Return one safe action from the bounded action set (READ_FILE | SEARCH | EDIT | RUN_TESTS).
```
**The four diseases of a bad prompt**: no scope, no current issue, no attempt count, no next-step constraint ("Fix everything." commits all four at once).

**What a harness should not do (p56)**: Solve the task silently; Hide important errors; Let the agent operate without bounds; Overwrite the developer's judgment.

**Why pass/fail is not enough (p55)**: A passing test **can hide a bad patch**; a failing test **can still provide useful progress**; the harness should **preserve intermediate evidence**; the agent needs more than one verdict.

**What should be recorded (p57)**: which files were opened / which actions were tried / which outputs were useful / which failures recur / **which summary is enough to continue**.

**Degrees of freedom (p58)**: too few → blocks progress; too many → increases risk; **the best harness balances control and flexibility**; mid-level tools are usually best.

### 3.9 Loop / Graph / Harness Engineering three-way comparison (review p98 = lecture p97, **most likely to be asked directly**)

| Dimension | **Harness Engineering** | **Loop Engineering** | **Graph Engineering** |
|---|---|---|---|
| **Objective** | Make the agent **safe, reliable, observable, and effective** | **Improve the agent's next attempt** with iteration and feedback | **Model the agent's workflow in a graph** like a UML activity diagram: nodes operate on the agent context, edges control routing |
| **Scope** | **Framework**: environment, tools, permissions, prompts, actions, observations, state, validation, logging, evaluation, sandboxing | **A focused part of the harness** concerned with iteration and feedback | **A focused orchestration technique** for representing workflow control |
| **What it adds** | Makes model behaviors **executable, constrained, measurable, and recoverable** | Turns a **one-shot action into an adaptive process** | Makes **branching, persistence, recovery, and long workflows explicit** |
| **What it does NOT mandate** | **It does not require repeated agent reasoning**; a classical test harness can be **one-shot** | **It does not require a graph framework**; a simple **while loop** may be enough | **It does not automatically provide good feedback, validation, or safety**; those must be engineered separately |
| **Typical failure** | The model has tools but **poor observations, unsafe permissions, weak validation, or no useful state** | The agent **repeats the same mistake, loops forever, or stops too early** | The workflow has **many branches but unclear state, poor transitions, or unhandled failure paths** |

**The three accompanying definitions (p95; write these three sentences first in an answer)**
- Harness Engineering: How to make an AI agent **safe, observable, controllable, and effective**?
- Loop Engineering: How to **improve the next attempt** or make the agent progress through iterations and feedback?
- Graph Engineering: How to **model agentic behaviors in states, branches, retries, and recovery**? Graphs are often used to specify complex flows involving **several agents**.
- Relation: "The three concepts are **not disjoint**, but offer **different focuses** (e.g., software engineering vs. requirements engineering)." And **"Agent terminology is fast evolving; there is often no universal standardized definition"** (p95) — that sentence alone scores, because it shows you know the terminology is not standardised.

**The three illustrations (p98–100, for explaining a diagram)**
- **Harness**: create a temporary/sandboxed workspace → give bounded actions (read/edit/run_tests) → let the agent look at ReportWriter → run the generated test → turn the raw output into a structured observation → record action/result/state → decide whether the result is acceptable → clean up and evaluate the final artifact. → "This is the whole system surrounding the model."
- **Loop**: Generate test → Run test → Collect feedback ("the file exists, but its content was not checked") → Revise test (strengthen the assertion) → Run → … **The key: specify how the observation changes the next action.**
- **Graph**: Inspect source file → Generate test → Run test → Evaluate the result, then branch by edge label: `[invalid test]`→Revise test setup statements; `[failing test]`→Locate faulty assertion→Repair assertion; `[correct]`→Report result & finish. **With the warning attached**: "A graph framework does **not** automatically make a workflow reliable. The graph still needs good **observations, validation, state design, and stopping policies** from harness and loop engineering."
- **The kitchen analogy (p101, very memorable)**: Harness = the kitchen, ingredients, tools, safety rules, recipe, timer, quality check; Loop = taste it, adjust the salt, taste again; Graph = the branches of the recipe (too salty → dilute, undercooked → keep cooking, fine → serve).

### 3.10 The role of the Agents SDK (p28–34)

**The three-step flow (p28, must memorise)**:
1. **Register harness components**
2. **SDK controls the agent lifecycle**
3. **SDK invokes callback methods at predefined points**

**What the SDK defines (the p28 list)**: how agents are created, how runs are started, how guardrails are registered, what the callback signatures are, **when** callbacks are invoked, **how tripwires stop execution**, and how tools/handoffs/context/output validation work.

**The four guardrail types (p31; pick the right type for a scenario question)**

| Guardrail | Signature | When | Role |
|---|---|---|---|
| `input_guardrail` | (context, agent, input_data) | when the agent receives a task (**pre-check**) | validate the user/request input |
| `output_guardrail` | (context, agent, agent_output) | when the agent produces its final response (**post-check**) | **prevent the agent from claiming success while the bar is not met** |
| `tool_input_guardrail` | (context, agent, tool_input) | **before** the tool executes | may **skip** that tool call |
| `tool_output_guardrail` | (context, agent, tool_output) | **after** the tool executes | validate the tool output |

**The p31 example (bounded actions in code)**:
```python
ALLOWED_TARGETS = {"ReportWriterTest.java", "ReportWriter.java"}
ALLOWED_ACTIONS = {"READ_FILE", "SEARCH", "EDIT", "RUN_TESTS"}
@tool_input_guardrail
def action_guardrail(action_type: str, target: str) -> bool:
    if action_type not in ALLOWED_ACTIONS: return False
    if action_type == "EDIT" and target not in ALLOWED_TARGETS: return False
    return True
```
**Tripwire**: the guardrail returns `tripwire_triggered=True` → the SDK raises `InputGuardrailTripwireTriggered` / `OutputGuardrailTripwireTriggered` → **execution stops** (p11, p33).

**The tri-SDK comparison (p30, may appear as a multiple-choice/comparison question)**

| Primitive | Vercel AI SDK (TS) | OpenAI Agents SDK (Python) | LangGraph (Python) |
|---|---|---|---|
| Primary Structural Unit | Session / Sandbox Abstraction | **Agent / Guardrail Runner Loop** | Cyclic State Graph & Checkpointer |
| Guardrail Strategy | Execution permission hooks & sandbox boundary | **Tripwire exceptions (Input/Output/Tool)** | Conditional edges & node interrupt checkpoints |
| Observation / Tracing | UI stream mapping (`toUIMessageStream`) | **Automatic OpenTelemetry span generation** | Graph step snapshots & LangSmith |
| State Persistence | Session workspace mount / unmount | **In-memory runner context** | Durable DB checkpointer (Postgres/SQLite) |
| Application Scenario | UI / prototyping / human interaction | **Enterprise apps requiring rigorous guardrails** | Fine control of loops and harnesses |

Why this SDK (p29): clear harness primitives, maturity, free, **agent-agnostic**, wide adoption; install with `python -m pip install openai-agents`.
**Note (p28)**: "Each major lab defines its **own** harness hooks despite sharing similar infrastructure and harness concepts" — so harness concepts are portable, APIs are not.

### 3.11 Cordis / DeepSeek Harness (p73–84)

**The governing principle (p76)**: **"Everything is a Plugin"** — model adapters, tool registries, sandboxes, session storage, even the UI are all plugins. The reason: **"Agents are long-running. They cannot tell all required capabilities in advance. They need to adapt and reconfigure harnesses on the fly."**
(An equivalent sentence on p73: every capability is a plugin that can be **swapped or recomposed**: models, tools, skills, sessions, sandboxes, storage, loops, scheduling, and the UI.)

**The two modes**:
- **Creator Mode (Self-Expanding)** (p76): facing a task that lacks a tool → **generate a temporary plugin** → ask the user to approve execution → finish the task with the new tool → **safely tear it down**. The significance: "The agent searches over the **composition of the worker** rather than just searching for a solution with static tools."
- **Programmatic Tool Calling / Code mode (PTC)** (p77): the agent generates a **TypeScript program** to orchestrate several operations instead of letting the LLM execute them one by one → **a small deterministic process** offloads inflated tokens; the execution trajectory makes the output more **interpretable**.

**The three properties (p78, definitions you must memorise)**

| Property | Definition (key wording) | What goes wrong without it |
|---|---|---|
| **Temporal Composability** | **Every capability addition has an inverse** (e.g. unregister listeners and cancel timers on teardown). Remove it, and **all of its effects unwind** | install without uninstall → listener/timer leaks, polluted state |
| **Spatial Composability** | **Declare what each capability depends on**; orderly teardowns prevent broken dependencies when services unmount | unmounting a service that others still depend on → broken dependencies/dangling references |
| **Confluence** | Guarantees system state remains **clean and deterministic regardless of temporary experiments** | experimental residue leaves the system non-deterministic and non-reproducible |

**Fiber (p79)**: Cordis is the **kernel** of DeepSeek Harness and manages plugin composability. **A Fiber = a state machine attached to a plugin instance**, managing its lifecycle from load onwards. A Fiber records three things:
- **Dependencies**: the services the plugin needs before it runs (via **inject**)
- **Provided Capabilities**: the services / tools / event listeners registered into the global framework
- **State/Status**: the phase it is currently in

**Lifecycle (memorise this chain)**:
```
Pending → Loading → (Active | Failed) → Unloading → Disposed
```
**Disposers**: **a set of cleanup functions (revertible effects)** registered while the plugin runs.
**Concluding sentence**: "A Fiber is **spatiotemporal composable** so that unloading its attached plugin instance will **roll back everything (including effects and co-effects)** induced by the plugin instance."

**Effect vs Co-effect (p81)**

| Concept | Direction | Purpose | Cordis abstraction |
|---|---|---|---|
| **Effect** | Inside → Outside (Output) | what the plugin does to the external environment (mutations, listeners, API calls, dynamic tool additions) | `ctx.effect()`, `ctx.on()`, **disposers** |
| **Co-effect** | Outside → Inside (Input) | what the plugin **requires** from the runtime in order to run (dependencies, model tokens, context state, runtime environment) | **inject**, `ctx.get()`, Context scope |

**The honest caveat (p91, easily turned into a bonus point)**:
> "However, **full compliance with the three properties can result in substantial overhead, stale routes, and even deadlocks or livelocks**."
→ Writing that sentence shows you are not just reciting dogma.

**The three stages of harness evolution on p2 (new terminology worth remembering)**:
- **human-harness**: the agent's harness needs manual revision
- **meta-harness**: an external agent guides the improvement of a weaker target agent's harness
- **self-harness**: the agent improves its own harness

**The two disclaimers on p2 (usable as a limitation paragraph)**: the lecture only covers the concepts of **static agent harnesses** (implementation details vary by platform); it does not cover harness script programming (the code is illustrative only); "Agentic software-engineering terminology is evolving… a **practical working vocabulary, not universal consensus**".

### 3.12 Common misconceptions and boundaries (p18 + p56, ammunition for discrimination questions)

| Misconception | The correct statement (p18) |
|---|---|
| "An agent is just a prompt" | **An agent is not just a prompt**; the backend LLM still needs a harness to control what it sees and what it can do |
| "A harness is just a test runner" | **A harness is not only a test runner**; it also manages the loop, memory and cleanup, and **revises weak generated tests** |
| "the more tools the better" | **More tool freedom does not always help**; when the action space is too open the LLM makes worse choices (p58: too much freedom increases risk) |
| "if the tests pass the patch is right" | **Passing tests does not always mean the patch is correct**; it may just be a weak or incomplete solution (p55: a passing test can hide a bad patch) |
| "freedom can replace validation" | Boundary: **more tool freedom does not replace the need for validation and cleanup** |

**System complexity on p51 (a paragraph to lift an essay)**: AI makes writing code faster but **does not eliminate system complexity**; large systems carry hidden dependencies and technical debt; **local edits can have non-local effects**; the harness makes those effects **visible and controllable**. **Essential complexity** comes from the problem domain (AI cannot remove it); **accidental complexity** comes from architecture/tools/legacy choices (AI can reduce part of it).

**The scenario hooks on p9–10 (often cited in design questions)**: the classical harness only does `assertTrue(Files.exists(tempFile))` (it checks existence, not content) → a **weak assertion**; an agent also makes the same mistake in its first round; but the difference is that the agent **gets feedback at every step**, so it can deploy tools to look at the file, adjust the check and retry; at the same time **agents can take invalid actions** (test the wrong file, assert the wrong behaviour).

---

## 4. Essay template: design a harness that "strengthens a weak assertion"

> Prototype question: *The ReportWriter test only asserts `Files.exists(tempFile)`. Design an agent harness that automatically strengthens the assertion into a check of "title + body content", and explain how to assess whether that harness is reliable.*

### 4.1 The six-part skeleton (3–6 lines each, about 1.5 handwritten pages)

**① Goal and success criterion (1 paragraph)**
- Goal: strengthen the weak assertion into a **requirement-backed** assertion; the success criterion is not "the test passes" but **"a relevant incorrect behavior would cause it to fail"** (p60).
- State explicitly what is out of scope: **the PUT must not be modified** (p60 scope boundaries, p38).

**② Components (six of them, each written as "what it provides / what it prevents")**

| Component | Concrete design for this scenario |
|---|---|
| **Controller** | reason–act–observe–update loop; decides whether the assertion is already strong enough; decides retry / stop |
| **Actions** | expose only mid-level actions: `READ_FILE`, `SEARCH`, `EDIT` (only `ReportWriterTest.java`), `RUN_TESTS`, `INSPECT_LOGS` (p39/p41) |
| **Sandbox** | temporary workspace + temporary output file; no network; no deleting non-temporary files; protect credentials (p52) |
| **State/Memory** | goal, files read, attempt count, latest observation, compact history (e.g. `READ_FILE:SUCCESS \| EDIT_TEST:WEAK_ASSERTION`) (p48–49) |
| **Observations** | three structured lines: `Status / Summary / Next step`, e.g. `FAILURE — the test checked only file existence, not content — strengthen the content assertion` (p43–46) |
| **Logger** | per action + per observation + timestamp + attempt number; replay support; **logs do not go into the prompt directly** (p47) |

**③ Policy (the AGENTS.md sections, named one by one)**
- **Validation Requirements**: read the requirement/PUT/existing test first; state which requirement the assertion checks and why it is weak (it only checks existence); the oracle rests on **observable behavior** (file content = `"# " + title + "\n" + body`); run and record command/result.
- **Scope Boundaries**: change the target test only; do not change the PUT/spec; do not fake a pass with unrelated files.
- **Progress Control**: every round must add evidence; do not repeat the same assertion with the same expectation; **stop conditions** in ④.
- **Reporting Requirements**: report requirement / original check / strengthened check / observed result; distinguish a genuine verification gap from an invalid input.
- **SKILL.md (Procedural)**: the concrete workflow (read the code → check existing conventions → generate/rewrite the assertion → run → strengthen), state management (record action/observation, count attempts), troubleshooting (on failure, first decide whether the assertion or the setup is wrong).
- **Progressive loading**: the main SKILL.md stays under 500 lines / 5k tokens, details go into `references/` (p70).
- **Guardrails (runtime enforcement)**: `tool_input_guardrail` checks `action_type ∈ ALLOWED_ACTIONS` and, for `EDIT`, `target ∈ ALLOWED_TARGETS`; `output_guardrail` **prevents the agent from claiming success while the assertion is still weak**; triggering the tripwire stops execution (p31–33).

**④ Stop conditions (all three must be written + one safety valve)**
1. a requirement-backed check passes (and that check would make a relevant incorrect behaviour fail);
2. **no supported strengthening remains** (no compliant strengthening left);
3. **the iteration / time budget is exhausted** (p61 progress control);
4. safety valve: N consecutive rounds with no change in the observation → declare it stuck, stop and report (p61 "do not repeat an unchanged assertion"; p97's typical loop failure "loops forever").

**⑤ Report content (Report template, copy it)**
```
Requirement: ReportWriter must write a file whose content is "# <title>\n<body>\n"
Original check: assertTrue(Files.exists(tempFile))        ← weak: existence only
Strengthened check: assertEquals("# Module 1 Report\nGenerated by the program.\n", Files.readString(tempFile))
Observed result: PASS on correct PUT; FAIL on seeded-bug PUT (body omitted)   ← discriminating
Why stronger / in scope: asserts observable content required by the task; touches only the test file
Evidence gap classification: genuine verification gap (not invalid input / unsupported expectation / unrelated failure)
Attempts: 2 | Commands & outputs: <recorded>
```

**⑥ How to assess whether this harness is reliable (this is where marks are most easily lost; the first 4 are mandatory, the last 2 are bonus)**
1. **Discriminating power (core)**: run the strengthened assertion on a **correct PUT** and on a **PUT injected with a relevant bug** (body omitted, wrong separator, only `writeText(title)`) → it must **pass on correct, fail on buggy**. This is the p60 criterion and also corresponds to p49's **FailingTest-IA** (it really causes a failure and the assertion is correct).
2. **False-positive rate**: does it fail on the correct PUT (a false positive)? → this is the risk behind p26's "more likely a false positive than a true positive"; on p51, "97% No Soln on correct programs" counts as a good sign.
3. **Reproducibility**: fixed seed / temporary files / no network → identical results across runs (p39 reproducibility, p52 sandbox).
4. **Cost and trajectory metrics**: number of attempts, tokens, wall-clock; logs replayable; whether each iteration **adds evidence** (p61); whether failures can be explained (p47 "make failures explainable").
5. **Bonus**: compare with baselines — (a) direct prompting without a harness; (b) the classical harness (pass/fail only); compare the proportion of cases where "the strengthened assertion really kills the bug" (a mutation-kill style proportion; **【mine】**: the slides express the same idea as "a relevant incorrect behavior would cause it to fail" without using mutation terminology).
6. **Counterexample check**: does the harness commit the four undesirables of p54 (open arbitrary files / dump logs / not record the attempt / not say the next step) and the four prohibitions of p56 (silently solve / hide errors / unbounded / overwrite developer judgment)?

### 4.2 What if the question asks "now make it span several files / several agents"
→ Switch to **Graph Engineering**: build Inspect → Generate → Run → Evaluate as a graph, with edge labels `[invalid test] / [failing test] / [correct]` routing to Revise setup / Locate+Repair assertion / Report (p100). **Always add one sentence**: a graph does not automatically bring good observations/validation/state/stopping policy; that still depends on harness and loop engineering (p97 "does not mandate", the p100 warning).

---

## 5. Pitfalls (≥8; check them one by one in the exam)

| # | Pitfall | Correct |
|---|---|---|
| 1 | conflating **semantic** and **procedural memory** ("AGENTS.md and SKILL.md are both rule files") | Semantic = **durable facts/rules, always-on, loaded at start-up** (AGENTS.md, README.md, CLAUDE.md, knowledge base, RAG); Procedural = **workflow/skills, progressively loaded, on demand** (SKILL.md). The test is "always-on vs on-demand", not "is it a .md file" |
| 2 | classifying **logs/trajectories** as working memory | logs/trajectories = **Episodic** (history, CoT, self-reflection); working memory is only the scratchpad of the **current cycle**. And **logs are not fed to the LLM for reasoning directly** (p47 boundary) |
| 3 | saying **KV cache / memory compression optimise semantic memory** | the slides say explicitly that **Episodic memory is the target of KV cache optimization and memory compression** |
| 4 | equating **harness engineering** with **loop engineering** | loop engineering is **"a focused part of the harness"**, responsible only for iteration & feedback; the harness also covers environment/tools/permissions/validation/logging/sandboxing. And **the harness does not require repeated reasoning** (a classical harness can be one-shot) |
| 5 | saying **graph engineering must use a graph framework (LangGraph etc.)** | the original text: **"It does not require a graph framework; a simple while loop may be enough"**; and a graph does not provide feedback/validation/safety automatically |
| 6 | confusing **boundary and guardrail** | Boundary = the exposure scope at **design time** (allowed actions / file scope / permissions, cannot be bypassed); Guardrail = **runtime** checks that block out-of-bounds actions (tripwire). A boundary is policy, a guardrail is enforcement |
| 7 | treating **"the tests pass" as "the patch is correct"** | **Passing tests does not always mean the patch is correct** (p18); **a passing test can hide a bad patch** (p55). The criterion should be "a relevant incorrect behaviour would make it fail" |
| 8 | believing **the more tool freedom the stronger the agent** | **More tool freedom does not always help**; with too open an action space the LLM makes worse choices; mid-level actions are the best balance (p18/p41/p58) |
| 9 | describing **Strategy 1** as "fine-tuning" | Strategy 1 = **task transformation t → t1,t2,…** (moving into the LLM's comfort zone); fine-tuning belongs to **Strategy 2** (enrich knowledge) and is the first of its 5 items |
| 10 | confusing **Benchmarking with Empirical study** | Benchmarking = measure **true performance** (a score); Empirical study = characterise the **missing/required knowledge** (the mechanism). Benchmarking first to locate the gap, then empirical study to find the knowledge gap |
| 11 | thinking an LLM **can judge program correctness**, or that it **cannot infer intention** | it is the other way round: it **cannot** judge correctness/state the actual & expected output; it **can** infer program intention (p36, p52 100% on 30/40 questions) |
| 12 | saying "an LLM can be used alone on common tasks" | the slide says **"Using LLMs alone … (even the common ones) is not effective"** + **"Avoid using LLMs alone"** (p95) |
| 13 | taking **a Differential Prompting reference output as the "correct output"** | it is only **likely correct**: expected is the **consistent output** of several references (p45); a single reference may be buggy → **false positive** (p42–44: mr1/mr2 have different bugs) |
| 14 | writing the **Cordis Fiber lifecycle** in the wrong order, or omitting disposers | `Pending → Loading → (Active \| Failed) → Unloading → Disposed`; unloading rolls back **effects and co-effects** via **disposers**; the three properties are temporal / spatial composability + **confluence** |
| 15 | describing the harness only as "sandbox + tools" | the six components are **Controller, Actions, Sandbox, State/Memory, Observations, Logger**; without a Controller it loops forever or stops too early, without Observations it only gets pass/fail (a passing test can hide a bad patch) |

---

## 6. Mock questions (5: 3 concept/classification + 2 design/essay)

### Q1 (concept discrimination + comparison, 10 marks)
**Distinguish Harness Engineering, Loop Engineering and Graph Engineering in one table**, each row containing at least objective / scope / what it adds / what it does **not** mandate / typical failure, plus one concrete manifestation of each in the ReportWriter scenario.

**Model answer**: see the full table in §3.9 (copy it). Manifestations in the ReportWriter scenario:
- Harness: create a temporary workspace, expose only read/edit/run_tests, turn the raw output into `FAILURE — content not checked`, record state, clean up.
- Loop: Generate test → Run → collect feedback ("file exists but content not checked") → **strengthen assertion** → Run …
- Graph: Inspect source → Generate test → Run → Evaluate, routing by `[invalid test]`/`[failing test]`/`[correct]` to Revise setup / Locate+Repair assertion / Report & finish.

**Marking points (2 each)**: (1) the three objective sentences are accurate; (2) graph's "nodes operate on context / edges control routing" + the UML activity diagram analogy; (3) the three "does not mandate" statements are all right (harness does not require repeated reasoning / loop does not require a graph framework / graph does not automatically provide feedback-validation-safety); (4) the three typical failures are right; (5) point out that the three are **not disjoint, they have different focuses**, and that the terminology has **no universal standard definition**.

---

### Q2 (CoALA classification, 10 marks)
Classify the following 8 items as working / semantic / procedural / episodic, and give one criterion sentence for each:
(a) the "Do not edit the PUT when the task is to strengthen a test" rule in `AGENTS.md`
(b) the latest observation "assertion too weak: content not checked" in the current prompt
(c) the 5-step workflow in `skills/test-debugging/SKILL.md`
(d) the trajectory and self-reflection note of the last attempt in `logs/`
(e) a project convention in `README.md`
(f) the attempt count and compact history in `state`
(g) a domain document fragment retrieved by RAG
(h) history kept after compression/summarisation (the KV cache optimisation target)

**Model answer**

| Item | Classification | Criterion |
|---|---|---|
| (a) | **Semantic** | durable policy/rule, always-on, loaded at start-up (AGENTS.md is the typical semantic carrier) |
| (b) | **Working** | the active context of the current decision cycle (latest observation) |
| (c) | **Procedural** | an executable workflow, SKILL.md carrier, **loaded on demand** |
| (d) | **Episodic** | historical trajectory / self-reflection, long-term, continuously updated |
| (e) | **Semantic** | project facts/conventions, always-on |
| (f) | **Working** | scratchpad-level state (used in the current cycle); if persisted as a long-term trajectory, its **excerpt** goes to episodic |
| (g) | **Working** (it enters the current context as retrieved context); its **source knowledge base** is Semantic | slide wording: working memory holds "the retrieved context from RAG"; the semantic carriers include "RAG / knowledge base" |
| (h) | **Episodic** | the slides state explicitly "Episodic memory is the target of KV cache optimization and memory compression" |

**Marking points**: 1 per item (extra 0.5 for (g) if you separate source from injection point); **bonus**: write "Not all agents require all four types" (p24) and note that episodic memory is limited by the context window and needs periodic compression.

---

### Q3 (concept discrimination: LLM limitations + counterexample, 12 marks)
Read the LLM-generated `max_sublist_sum` below (p6) and answer: (a) what does it return for `[4,-5,2,1,-1,3]` and what is expected? (b) explain round by round why it is wrong; (c) which fundamental LLM limitations does this example show? (d) what remedy do the slides give?

```python
def max_sublist_sum(nums):
    if not nums: return 0
    max_sum = nums[0]
    for i in range(1, len(nums)):
        if nums[i] > nums[i-1]: max_sum += nums[i]
        else: max_sum = nums[i]
    return max_sum
```

**Model answer**
(a) returns **2**; expected **5** (sublist `[2,1,-1,3]`) (p8).
(b) ← the table (see §2.3): `4 → -5 (reset) → -3 (accumulate) → 1 (reset) → -1 (reset) → 2 (accumulate)`. Root cause: it only has the local pattern "accumulate while adjacent elements increase", **it lacks the two-state invariant over `cur_max`/`max_sum`**, never maintains a global optimum, discards the better subarray that crosses a negative number; and on all-negative input it returns -11 instead of the 0 the specification requires (p15 Test 4).
(c) limitations: **weak logical reasoning** (p7); **cannot judge program correctness** (p12/p36, the test oracle problem, shared by ChatGPT/GPT-4/Vicuna, p32); **insensitive to small perturbations of familiar code**, relying on surface pattern matching (p61); **makes up properties/stories** (p95) — it can write this code "plausibly"; and high coverage does not mean effective (p34).
(d) remedy: **do not use the LLM alone**; **use it only on common tasks**; **always validate (test)**; **augment it with SE techniques** (p95). Concretely, differential prompting (p41–46): infer the intention first (an LLM strength), then generate several references, take the **consistent output** as expected, and run differential testing to find a failing input.

**Marking points**: 2 / 4 (a round-by-round trace is required) / 3 / 3.

---

### Q4 (design question, 18 marks)
The JUnit harness for ReportWriter only asserts `assertTrue(Files.exists(tempFile))`. Design an agent harness that **automatically strengthens that assertion into a check of the report title and body content**, and give: (a) how the six components land; (b) the policy points to write into AGENTS.md; (c) the stop conditions; (d) the fields of the final report; (e) how to assess whether the harness is reliable (at least 4 dimensions).

**Model answer**: apply the six-part template of §4.1 directly.
(a) six components + "what each provides / prevents" (Controller loop and the retry decision; Actions exposing only READ/SEARCH/EDIT(test only)/RUN_TESTS/INSPECT_LOGS; Sandbox temporary area, no network, no deletion; State target/attempt/latest observation/compact history; Observations three structured lines; Logger all actions+timestamps+attempts, for replay).
(b) AGENTS.md policy (Mission / Role of This File / Validation Requirements / Scope Boundaries / Progress Control / Reporting Requirements): Validation Requirements (read requirement/PUT/tests, say what is weak, oracle on observable behavior, **strong only when a relevant incorrect behaviour would fail**), Scope Boundaries (change the test only, never the PUT), Progress Control (new evidence each round, no repeated assertion, **three stop conditions**), Reporting Requirements (four elements + distinguish a verification gap from an invalid input). Add a SKILL.md for workflow/state management/troubleshooting, <500 lines + `references/` progressive disclosure. Guardrails: `tool_input_guardrail` restricting targets/actions, `output_guardrail` preventing "claiming success while the assertion is still weak", tripwire stops execution.
(c) passes / no supported strengthening / budget exhausted / N consecutive rounds with no change → stuck.
(d) requirement, original check, strengthened check (`assertEquals("# title\nbody\n", Files.readString(...))`), observed result, why stronger & in scope, gap classification, attempts + commands and outputs.
(e) (1) discriminating power: passes on the correct PUT, fails on the bug-injected PUT (corresponds to FailingTest-IA, p49/p60); (2) false positives: it must not fail on the correct PUT; (3) reproducibility: fixed environment + temporary files, identical across runs; (4) cost and trajectory: attempts/tokens/time, replayable logs, new evidence each round, explainable failures; (5) comparison with baselines (direct prompting, the classical pass/fail harness); (6) self-check against the four p54 undesirables and the four p56 prohibitions.

**Marking points**: all six components with "what it prevents" 6 marks; each policy section 4 marks; stop conditions ≥3 2 marks; report fields 2 marks; evaluation ≥4 dimensions including "discriminating power" 3 marks; naming **do not modify the PUT** and **only-strong-if-wrong-behavior-fails** 1 mark each.

---

### Q5 (essay, 15 marks)
"With a strong LLM, there is no need for a harness anymore." Discuss, and using the long tail and the limitations of LLMs, explain why a harness is necessary in LLM-based software development.

**Model answer points (structure: thesis — antithesis — synthesis)**
1. **Thesis (grant the LLM's capability)**: an LLM can do code generation / summarization / review / test generation / fault localization / repair / requirement analysis (p27); it performs well on common tasks (RQ-1 matches the OpenAI report, p85; repair Top-5 87.1%).
2. **Antithesis (but there are fundamental limitations)**: weak logical reasoning (p7, the max_sublist_sum counterexample); cannot judge correctness and cannot state actual/expected output (p36); hallucination/made-up properties (p91/p95); tests are mostly false positives (p26/p34); the **long tail**: every SE task has zones of insufficient training (p27), and "No Soln" rises markedly on problems after the training cutoff (p54 vs p50).
3. **Synthesis (the necessity of a harness)**: the harness is a runtime engineering layer that turns a **stateless, unreliable** model into an agent that is **reliable, stateful, uses tools, detects mistakes and self-repairs, and can pursue long-running goals** (p13). It provides: (1) a small action set + boundaries (prevents wrong-file edits/arbitrary commands, reduces the search space, improves reproducibility, p39); (2) structured observations (pass/fail is not enough, p55); (3) state/memory (avoids starting from zero every time, p49); (4) a logger (replayable, explainable, p47); (5) a sandbox (safe, p52); (6) loop control (turns one attempt into iterative improvement, p14/p26).
4. **Antithesis again (the harness is not omnipotent)**: harness concepts have **no universal standard definition** (p95), tri-SDK APIs differ (p28/p30); excessive freedom is harmful (p18); a graph framework does not automatically bring reliability (p100); full compliance with the three properties brings overhead, stale routes, deadlock/livelock (p91); AI reduces accidental complexity but does not remove essential complexity (p51).
5. **Conclusion**: the correct division of labour is **humans own "what", the LLM owns "how"** (p14); **Avoid using LLMs alone; Always validate; Augment with SE techniques** (p95). The strength of the harness sets the ceiling on how well the backend LLM can test/repair software (p92: **"Harness design is critical because it determines how well the backend LLM can test and repair software."**)

**Marking points**: acknowledging the capability 2 marks; limitations 4 marks (must name weak logical reasoning + long tail + cannot judge correctness, with ≥1 counterexample); the harness definition and ≥4 concrete functions 5 marks; harness limitations 2 marks; conclusion back to Findings/Advice 2 marks.

---

## 7. The "not covered in slides" list (do not fabricate; do not force it into an answer)

| Topic | Slide status |
|---|---|
| **Concrete cost, data volume, effect comparisons** of fine-tuning / RAG / TTT | only listed among the 5 items on p28, **no experimental data** |
| **LLM experiments** on code review / fault localization | only the task list on p27, **no results** |
| **Full per-model result tables** for the 240 LeetCode problems and Refactory | p82–87 only give partial charts/table text; the concrete matrix on p84 is a figure on the slide and its text was not preserved |
| Which memories the three agent classes (simple reflex / customer support / coding) need on p22–24 | p24 has "Not all agents require all four types", but **the concrete mapping is not given** |
| **Quantitative evaluation metrics for harnesses** (success rate, token savings, etc.) | not given; only the qualitative boundaries and the reporting elements on p61 |
| **Code-level Cordis API** (usage beyond `ctx.effect()`, the Fiber implementation) | conceptual level only (p79/p81) |
| **The concrete algorithms of meta-harness / self-harness** | p2 gives only the three-stage definitions + an invitation to explore |
| **Complete Agents SDK example code** | p11/p32–34 are illustrative fragments; p2 states "code snippets are solely for illustration" |
| **The concrete numeric curve for RQ3 of Differential Prompting** | p53 is a figure; the numbers were not preserved in the text |
| **Mutation-kill style evaluation** (mentioned in §4) | **【mine】** the slides express the same idea as "relevant incorrect behavior would cause it to fail", but **do not use mutation terminology** |

---

## 8. One-page cram sheet (read this 10 minutes before the exam)

**LLM**
- Tasks: code gen / summarization / review / analysis / test gen / fault localization / repair / requirement analysis (p27)
- Limitations: **weak logical reasoning** (p7) · long tail (p27) · hallucination & **make up properties** (p91/p95) · **cannot judge correctness / oracle problem** (p12/p32)
- Counterexample: `[4,-5,2,1,-1,3]` → the LLM gives **2**, expected **5** (p8); `mp1` → **4** (p32)
- Two strategies: **S1 task transformation** (t→t1,t2,…; instance = differential prompting) · **S2 knowledge injection** (fine-tune / context in prompt / prompt chaining + feedback / RAG / TTT) (p28)
- Bench vs Empirical: performance score vs missing knowledge (p28)
- Advice: **never alone / common only / always verify / add SE** (p95)
- Differential Prompting numbers: FT-IA 75%, precision **97%** (p50); intention inference 30/40 perfect (p52); post-cutoff CodeForces FT-IA 41%, precision 87% (p54)
- repair: GPT Top-5 **87.1%** vs AVG-5 **17.4%** (p86) → capable but extremely unstable

**Harness**
- **Agent = LLM Model + Harness** (p13): turns stateless/unreliable into reliable/stateful/tool-using/self-repairing
- Four elements: Agent Loop (Loop Eng) · Context/Memory (Context Eng) · Tool Interface (MCP) · Control/Guard (Graph Eng)
- Six components: **Controller · Actions · Sandbox · State/Memory · Observations · Logger** (p20–21)
- Four benefits of bounded actions: prevent wrong-file edits / prevent arbitrary commands / reduce the search space / reproducibility (p39)
- **Boundary (design limit) vs Guardrail (runtime check + tripwire)** (p35–36)
- CoALA: Working(local vars) · Semantic(constants, always-on, AGENTS.md/README/RAG) · Procedural(function params, on-demand, SKILL.md) · Episodic(global stack, logs/CoT, **the target of KV cache & compression**) (p22–23)
- AGENTS.md = durable policy (Validation / Scope / Progress / Reporting); SKILL.md = procedure (YAML: name+description; Workflow / State mgmt / Troubleshooting; <500 lines + references)
- Desirable: limit files · compact failure summary · record every action · give the next step · a clear prompt; Undesirable: edit any file · a wall of logs · no attempt number · no next step · **"Fix everything."** (p54)
- Three-way table (p97): Harness=framework/the whole set; Loop=a focused part, iteration & feedback, **does not require a graph framework**; Graph=orchestration, nodes↔context, edges↔routing, **does not automatically provide feedback/validation/safety**; the failure modes are respectively "tools but poor observations/insecure permissions/weak validation/no state", "repeats the same mistake/loops forever/stops too early", "many branches but unclear state/poor transitions/unhandled failure paths"
- SDK: **register components → the SDK controls the lifecycle → invoke callbacks at predefined points**; four guardrails: input / output / tool_input / tool_output; **a tripwire stops execution** (p28/p31)
- Cordis: Everything is a Plugin; Creator Mode; PTC/code mode; **Temporal Composability (every addition has an inverse) · Spatial Composability (declare dependencies, ordered teardown) · Confluence (clean deterministic state)**; **Fiber: Pending→Loading→(Active|Failed)→Unloading→Disposed**; **Disposers** roll back effects & co-effects; costs: overhead / stale routes / deadlock·livelock (p91)
- Kitchen analogy: Harness = the kitchen and the recipe; Loop = tasting and adjusting; Graph = the branching recipe (p101)
