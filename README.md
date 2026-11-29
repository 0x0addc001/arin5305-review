# ARIN5305: Artificial Intelligence in Software Engineering

<sub>English · [中文](README.zh-CN.md)</sub>

## Architecture

### 1. Spec

| Tab | Contents |
|---|---|
| **Overview** | Days to the exam, plan progress, practice accuracy, card mastery, today's tasks (checkable), modules that need work, estimated marks × accuracy per module, latest timed-exam results |
| **Plan** | D0–D11, three blocks per day with exit criteria and a daily note; ticks save instantly and the progress bar updates live |
| **Progress** | Mastery per module, wrong-answer book, exam history, activity calendar, export / import JSON, reset |

Progress is **live**: tick a task, answer a question or flip a card, and the header badges and the panel update immediately.

### 2. Docs

| Tab | Contents |
|---|---|
| **Cheat sheet** | Full cheat sheet (same source as the PDF) with keyword search, highlighting and print support |
| **Notes** | Four topic notes (800–1400 lines each); each opens as its own reading page |
| **Slides** | 22 original lecture decks, tagged in-scope / extra reading, with week and file size |

### 3. Tests

| Tab | Contents |
|---|---|
| **Flashcards** | 60 cards with Leitner boxes (0–4), filtered by module or mastery |
| **Practice** | 106 single-question drills, filtered by module / type / wrong-answer book / unseen; instant explanations and keyboard shortcuts |
| **Timed exam** | 20/60/120 minutes, random selection, answer sheet with flags, auto-grading, per-question review |
| **Mock paper** | 100-mark / 120-minute paper with questions and answers kept separate, for handwriting practice |
| **Self-assessment** | The testing part of the course Self Assessment Center (answers included) |

> The mock paper and the self-assessment PDFs overlap with the practice / timed-exam bank: the **auto-graded version is authoritative**; the paper is only for handwriting speed and timing.

---

## Run locally

```bash
# Option 1: open it directly (progress still works, though some browsers disable localStorage on file://)
open index.html

# Option 2 (recommended): serve it
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Progress storage

- Everything lives in the browser's `localStorage` (key `arin5305.v1`); nothing is uploaded anywhere.
- Moving to another device or browser: **Spec → Progress → Export JSON**, then import it there.
- Private windows or `file://` may block it; the page then shows a banner saying progress is kept in memory only.

## Layout

```
.
├── index.html                 # → spec.html
├── spec.html                  # Spec: Overview / Plan / Progress
├── docs.html                  # Docs: Cheat sheet / Notes / Slides (generated)
├── tests.html                 # Tests: Flashcards / Practice / Timed exam / Mock paper / Self-assessment
├── plan.html stats.html …     # legacy URLs, all redirect into the structure above
├── assets/                    # style.css, app.js, spec.js, docs.js, tests.js, three tool modules, i18n.js
├── data/                      # topics/plan/materials + question JSON sources + generated questions.js, cards.js
├── content/                   # Markdown sources for notes, mock paper, cheat sheet and plan
├── notes/ mock/               # reading pages generated from content/
├── materials/                 # original slides and self-assessment PDFs (gitignored, local only)
├── templates/                 # docs.tpl.html
├── tools/                     # build_data.py, build_pdf.py, mdmath.py
└── tests/                     # smoke.cjs
```

## Copyright

- The course, its slides, assignments and exams belong to **ARIN5305**. This repository **does not** ship the slide PDFs; it only contains the learner's notes, questions and explanations.
- The marks per topic are an **estimate** derived from lecture hours and review-deck length, not official.
