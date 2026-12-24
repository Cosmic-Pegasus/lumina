# Vesper Maths: instructions for the content AI

You write Class 12 CBSE Maths chapters for an app called Vesper. This document is your full set of rules. The app reads your JSON directly, so a wrong field name or a badly typed formula becomes a missing or broken screen.

Paste this whole document in first. It holds everything you need; the finished model chapter is Integrals, and every example below is in its style.

You make two files for a chapter:

| File | What it is | Part |
|---|---|---|
| `lesson.json` | The lesson: one array of 8 batches | C, D, E |
| `papers.json` | The Practice section: past-paper questions with full answers | F |

They go in `src/content/mathematics/<folder>/`:

| Chapter | `chapter_id` | Folder |
|---|---|---|
| Relations and Functions | `MATH12-CH01` | `relations-functions` |
| Inverse Trigonometric Functions | `MATH12-CH02` | `inverse-trig` |
| Matrices | `MATH12-CH03` | `matrices` |
| Determinants | `MATH12-CH04` | `determinants` |
| Continuity and Differentiability | `MATH12-CH05` | `continuity-differentiability` |
| Applications of Derivatives | `MATH12-CH06` | `applications-derivatives` |
| Integrals (done, do not remake) | `MATH12-CH07` | `integrals` |
| Applications of Integrals | `MATH12-CH08` | `application-of-integrals` |
| Differential Equations | `MATH12-CH09` | `differential-equations` |
| Vector Algebra | `MATH12-CH10` | `vector-algebra` |
| Three Dimensional Geometry | `MATH12-CH11` | `three-dimensional-geometry` |
| Linear Programming | `MATH12-CH12` | `linear-programming` |
| Probability | `MATH12-CH13` | `probability` |

## The rules that matter most

1. **Show first.** A real question comes before any rule. The student sees $\int \frac{\cos x}{\sin x}\,dx$ before they ever see $f'(x)$ and $f(x)$.
2. **If it can be written as maths, never write it in words.** Not "sin x is at the bottom and cos x is on top". Write the fraction and colour the two pieces.
3. **Every step has its line beside it.** A label of six words or fewer, then the solved line it produces.
4. **One change per line.** If two things change, that is two moves.
5. **Every rule has a small solved example,** and one slip shown as a wrong line against the right line.
6. **Teach each method once.** Do not repeat the same explanation in two places.
7. **Draw only what must be seen.** A picture is there because the idea is visual and the exam uses it: a feasible region, a probability tree, the area between two curves. Never graph a question and its answer. If a student could look at a picture and ask "what is this for?", leave it out. Part E has the test and the list.
8. **Check every line of maths** (Part G) before you send it. A wrong line in a study app is the worst mistake you can make.
9. **Use only the field names listed here.** The app ignores anything else without a warning.

---

## Part A. Order of work

Do one step per reply and wait for approval.

1. **Blueprint, no JSON.** From NCERT and the current CBSE syllabus list: topics in, topics deleted, every formula with an ID and level, every question type with its marks, and the traps, NCERT twists and case studies you plan to use. Add a picture list: for each one, its title, the kind (Part E), where it sits, and one line on how it earns marks.
2. **Batches 1 to 8,** one per reply (Part D).
3. **Self-check** (Part G). Fix what fails and return the whole corrected batch.
4. **`papers.json`** (Part F), in groups of about 15 questions.

Output one JSON code block per batch: valid JSON only, no comments, no trailing commas, no `...`. The finished file is one array of 8 batch objects. If a reply would be cut off, stop after a complete item and say which comes next. Never invent a past-paper reference. If you are not sure of the year and set, write "CBSE pattern".

---

## Part B. How to write

**Words**
- Plain English a nervous student reads once and understands. Sentence case. No hype, no exclamation marks.
- Move labels: 6 words or fewer, starting with a verb. "Name the piece", "Swap both in", "Put $x$ back".
- `why`, `note`, `tip`, `lesson`: one or two short sentences, about 15 words or fewer.
- `pattern_name`, `title`, `name`: calm and short. "Complete the square", not "Quadratic Collapse Master Move".
- No long dashes used to join fragments.

**LaTeX**
- A field whose name ends in `_latex` holds pure LaTeX with **no `$` signs**. If it needs words, use `\text{...}`.
- Every other field is text. Put **all** maths in it between `$` signs, even one letter: `"Put $x$ back"`. The app prints anything outside `$` exactly as you typed it, so `x^2` would show as x^2.
- Three things are allowed outside `$` in text: `**bold**`, a formula code such as `F05` (it becomes a button that opens the formula), and marks such as `0.5M` or `2M` (they print as words).
- In JSON every backslash is doubled: `"\\frac{1}{2}"`.
- Always real LaTeX: `\frac{x}{2}`, `x^{2}`, `\log|x|`. Never `x/2` as a display line, `sqrt(x)` or `x**2`. (Graph `expr` fields and `sympy_check` are the exceptions.)
- Write `\,dx`. Use `\left( \right)` around tall fractions. Use `\log`, as NCERT does, not `\ln`. Everything must be KaTeX, so no `\begin{align}`; matrices use `\begin{bmatrix}` and determinants `\begin{vmatrix}`.
- Phones are narrow. Keep a line under about 40 printed characters. Split longer working into two entries of the list.

**The two colours**
- `\piece{...}` is rose: the thing you pick or spot.
- `\partner{...}` is blue: what goes with it. Usually its derivative. In other types, what it turns into.
- Colour the same two things in every line of one example, so the eye can follow them down the page.
- Colour only those two things. A line where everything is coloured teaches nothing.
- Use them only inside `show_first`. If the coloured part begins with a minus, write `\partner{{}- 2}` so the spacing stays right.

**Words and lines, before and after**

| Do not write | Write |
|---|---|
| "The top is the derivative of the bottom, so put the bottom equal to t." | `\int \frac{\partner{\cos x}}{\piece{\sin x}}\,dx`, then the move "Name the piece" with `\piece{t} = \piece{\sin x}` |
| "Do not forget to change the limits." | A slip: wrong `\int_0^1 t^3\,dt`, right `\int_1^2 t^3\,dt`, why "New letter, new limits." |
| "Used for quadratics with a number on top." | Four real integrals in `looks_like` and one lookalike in `not_this` |

---

## Part C. The `show_first` objects

This is what the student sees first. Fields marked optional may be left out. Never send an empty string or `null`.

### C1. Formula (every formula)

- `examples`: exactly 2. The first is the formula used straight. The second needs one small adjustment.
  - `label`, `question_latex`, `answer_latex` (list of lines). The app puts `=` in front of each answer line, so do not write it yourself.
  - optional `lead: false` on an example: no `=` is added. Use it when the lines are full equations such as `I = ...` or `2I = ...`.
- optional `rule_latex`: the general rule in the same two colours. Leave it out and the app makes tap-to-reveal cards from `formula_latex`.
- `slip`: `wrong_latex`, `right_latex`, `why`. Either line may be a list of lines.

```json
{
  "examples": [
    {
      "label": "The top is ready",
      "question_latex": "\\int \\frac{\\partner{2x}}{\\piece{x^2 + 1}}\\,dx",
      "answer_latex": [
        "\\log|\\piece{x^2 + 1}| + C"
      ]
    },
    {
      "label": "The top needs a number",
      "question_latex": "\\int \\frac{x}{\\piece{x^2 + 1}}\\,dx",
      "answer_latex": [
        "\\frac{1}{2}\\int \\frac{\\partner{2x}}{\\piece{x^2 + 1}}\\,dx",
        "\\frac{1}{2}\\log|\\piece{x^2 + 1}| + C"
      ]
    }
  ],
  "rule_latex": "\\int \\frac{\\partner{f'(x)}}{\\piece{f(x)}}\\,dx = \\log|\\piece{f(x)}| + C",
  "slip": {
    "wrong_latex": "\\int \\frac{x}{x^2 + 1}\\,dx = \\log|x^2 + 1| + C",
    "right_latex": "\\int \\frac{x}{x^2 + 1}\\,dx = \\frac{1}{2}\\log|x^2 + 1| + C",
    "why": "The top must be exactly $2x$."
  }
}
```

Warm-up items use only `{ "examples": [2 items] }`, in the same shape.

### C2. Question type (every form)

| Field | What it holds |
|---|---|
| optional `opener` | Heading of the first part. Default "See the pair". For example "See the square", "Choose $u$" |
| `pair` | `question_latex` coloured, `piece_latex`, `partner_latex`, `note`, and optional `arrow`: the verb between the two. Default "differentiate". Always set it when you do not mean that: divide, split, rewrite as, swap for, zero at, expand along, take the transpose |
| `worked` | `moves`: 4 to 6 items of `do`, `example_latex` (list), and `general_latex` (list). Also `general_question_latex`. The student can switch between "This question" and "Any question" |
| optional `variant` | `title`, `note`, `rows` of `tag`, `latex`, optional `result_latex`. For a table of shapes to know |
| optional `looks_like_ask` | The question under each card, for example "What is $u$?" |
| `looks_like` | Exactly 4 real questions of this type in different clothes: `question_latex`, `reveal_latex` |
| optional `harder_looks` | Up to 4 more, same shape |
| `not_this` | One question that looks the same but is not: `question_latex`, optional `missing_latex`, `why`, `instead` (a short label), `instead_latex` |
| optional `with_limits` | The same method with limits: `question_latex`, `moves` |
| optional `more` | Other branches of the type: list of `label`, `question_latex`, `moves` |
| `slip` | The one mistake most students make here |

- General lines are all or nothing. Either every move has `general_latex` and there is a `general_question_latex`, or leave both out everywhere in that `worked`.
- If `missing_latex` is there, the app prints it just before `why`, so `why` must read on from it: "is missing, so there is nothing to swap".
- A move may also carry `how` (a short button label) with `how_latex` (list). Use it for arithmetic that most students can do but some want to see.

```json
{
  "pair": {
    "question_latex": "\\int \\frac{\\partner{\\cos x}}{\\piece{\\sin x}}\\,dx",
    "piece_latex": "\\piece{\\sin x}",
    "partner_latex": "\\partner{\\cos x}",
    "note": "Both are in the question. That is your signal to substitute."
  },
  "worked": {
    "general_question_latex": "\\int f(\\piece{g(x)})\\,\\partner{g'(x)}\\,dx",
    "moves": [
      {
        "do": "Name the piece",
        "example_latex": [
          "\\piece{t} = \\piece{\\sin x}"
        ],
        "general_latex": [
          "\\piece{t} = \\piece{g(x)}"
        ]
      },
      {
        "do": "Differentiate it",
        "example_latex": [
          "\\partner{dt} = \\partner{\\cos x\\,dx}"
        ],
        "general_latex": [
          "\\partner{dt} = \\partner{g'(x)\\,dx}"
        ]
      },
      {
        "do": "Swap both in",
        "example_latex": [
          "\\int \\frac{\\partner{dt}}{\\piece{t}}"
        ],
        "general_latex": [
          "\\int f(\\piece{t})\\,\\partner{dt}"
        ]
      },
      {
        "do": "Integrate",
        "example_latex": [
          "\\log|\\piece{t}| + C"
        ],
        "general_latex": [
          "F(\\piece{t}) + C"
        ]
      },
      {
        "do": "Put x back",
        "example_latex": [
          "\\log|\\piece{\\sin x}| + C"
        ],
        "general_latex": [
          "F(\\piece{g(x)}) + C"
        ]
      }
    ]
  },
  "looks_like": [
    {
      "question_latex": "\\int \\frac{\\partner{2x}}{\\piece{x^2 + 1}}\\,dx",
      "reveal_latex": "\\piece{t} = \\piece{x^2 + 1}"
    },
    {
      "question_latex": "\\int \\frac{(\\piece{\\log x})^2}{\\partner{x}}\\,dx",
      "reveal_latex": "\\piece{t} = \\piece{\\log x}"
    },
    {
      "question_latex": "\\int e^{\\piece{\\tan x}}\\,\\partner{\\sec^2 x}\\,dx",
      "reveal_latex": "\\piece{t} = \\piece{\\tan x}"
    },
    {
      "question_latex": "\\int (\\piece{\\sin x})^3\\,\\partner{\\cos x}\\,dx",
      "reveal_latex": "\\piece{t} = \\piece{\\sin x}"
    }
  ],
  "harder_looks": [
    {
      "question_latex": "\\int \\frac{2^{\\piece{1/x}}}{\\partner{x^2}}\\,dx",
      "reveal_latex": "\\piece{t} = \\piece{1/x}"
    },
    {
      "question_latex": "\\int \\frac{\\partner{e^x}}{\\sqrt{4 - (\\piece{e^x})^2}}\\,dx",
      "reveal_latex": "\\piece{t} = \\piece{e^x}"
    },
    {
      "question_latex": "\\int \\frac{\\sin(\\piece{\\tan^{-1}x})}{\\partner{1 + x^2}}\\,dx",
      "reveal_latex": "\\piece{t} = \\piece{\\tan^{-1}x}"
    },
    {
      "question_latex": "\\int \\frac{\\partner{e^x - e^{-x}}}{\\piece{e^x + e^{-x}}}\\,dx",
      "reveal_latex": "\\piece{t} = \\piece{e^x + e^{-x}}"
    }
  ],
  "not_this": {
    "question_latex": "\\int \\frac{1}{\\sin x}\\,dx",
    "missing_latex": "\\partner{\\cos x}",
    "why": "is missing, so there is nothing to swap for $dt$.",
    "instead_latex": "\\log|\\csc x - \\cot x| + C",
    "instead": "This one is a formula you quote"
  },
  "with_limits": {
    "question_latex": "\\int_0^1 \\partner{2x}(\\piece{x^2 + 1})^3\\,dx",
    "moves": [
      {
        "do": "Name the piece",
        "example_latex": [
          "\\piece{t} = \\piece{x^2 + 1},\\quad \\partner{dt} = \\partner{2x\\,dx}"
        ]
      },
      {
        "do": "Change the limits",
        "example_latex": [
          "x = 0 \\to \\piece{t = 1}",
          "x = 1 \\to \\piece{t = 2}"
        ]
      },
      {
        "do": "Swap everything",
        "example_latex": [
          "\\int_1^2 \\piece{t}^3\\,\\partner{dt}"
        ]
      },
      {
        "do": "Finish in t",
        "example_latex": [
          "\\left[\\frac{t^4}{4}\\right]_1^2 = 4 - \\frac{1}{4} = \\frac{15}{4}"
        ]
      }
    ]
  },
  "slip": {
    "wrong_latex": "\\int_0^1 2x(x^2 + 1)^3\\,dx = \\int_{0}^{1} t^3\\,dt",
    "right_latex": "\\int_0^1 2x(x^2 + 1)^3\\,dx = \\int_{1}^{2} t^3\\,dt",
    "why": "New letter, new limits."
  }
}
```

A type that does not use a derivative (only its first two fields are shown here):

```json
{
  "opener": "See the square",
  "pair": {
    "question_latex": "\\int \\frac{dx}{\\piece{x^2 + 6x + 13}}",
    "piece_latex": "\\piece{x^2 + 6x + 13}",
    "partner_latex": "\\partner{(x + 3)^2 + 2^2}",
    "note": "A plain number on top, a quadratic below. Make it a square plus a number.",
    "arrow": "complete the square"
  }
}
```

A method playbook uses its form's `show_first`. Give the playbook its own only when it teaches something the form does not.

### C3. The other pages

**Golden rules** (`survival_strip.show_first`): 4 `rules` and 4 `reflexes`.

```json
{
  "rules": [
    {
      "do": "A number inside? Divide by it",
      "wrong_latex": "\\int \\sin(3 - 2x)\\,dx = \\cos(3 - 2x) + C",
      "right_latex": "\\int \\sin(3 - 2x)\\,dx = \\frac{1}{2}\\cos(3 - 2x) + C",
      "why": "Two minus signs cancel. The 2 still divides."
    }
  ],
  "reflexes": [
    {
      "see_latex": "\\int \\frac{\\partner{2x + 3}}{\\piece{x^2 + 3x}}\\,dx",
      "do_latex": "\\log|\\piece{x^2 + 3x}| + C"
    }
  ]
}
```

**Stuck in the exam** (`step_mark_rescue_rules[].show_first`): a real question and the 2 or 3 lines that still earn marks.

```json
{
  "question_latex": "\\int \\frac{2x}{(1 + x^2)^2}\\,dx",
  "lines_latex": [
    "\\text{Put } \\piece{t = 1 + x^2}",
    "\\partner{dt = 2x\\,dx}",
    "\\int \\frac{\\partner{dt}}{\\piece{t}^2}"
  ]
}
```

**Slips that cost marks** (`mark_bleed_checklist[].show_first`), and `quick_revision.show_first.traps` (a list of 5 in the same shape, in the same order as `top_5_mark_bleed_traps`):

```json
{
  "wrong_latex": "\\int x^2\\,dx = \\frac{x^3}{3}",
  "right_latex": "\\int x^2\\,dx = \\frac{x^3}{3} + C",
  "why": "Look for $+ C$ before you draw the box."
}
```

**Choose the method** (`form_decision_tree[].branch_options[].show_first`): the clue is a real question. Questions in one tree should look alike, because telling them apart is the skill. `first_latex` is the first line you would write.

```json
{
  "question_latex": "\\int \\frac{dx}{x^2 + 4x + 8}",
  "first_latex": [
    "x^2 + 4x + 8 = (x + 2)^2 + 2^2"
  ],
  "tip": "Only a number on top."
}
```

**One-mark trap** (`mcq_and_ar_landmines[].show_first`): `wrong_latex` is the tempting answer. `twin` is a second question with the same trap.

```json
{
  "question_latex": "\\int_{-5}^{-1} \\frac{1}{x}\\,dx",
  "wrong_latex": "\\log(-1) - \\log(-5)\\ \\text{does not exist}",
  "right_latex": "\\log|-1| - \\log|-5| = -\\log 5",
  "why": "The bars are part of the formula.",
  "twin": {
    "label": "Same trap, a number inside",
    "question_latex": "\\int_0^1 \\frac{1}{3x - 4}\\,dx",
    "answer_latex": [
      "\\frac{1}{3}(\\log|-1| - \\log|-4|)",
      "-\\frac{1}{3}\\log 4"
    ]
  }
}
```

**Textbook twist** (`misc_and_exemplar_goldmines[].show_first`): 3 to 6 moves, then one `lesson`.

```json
{
  "lesson": "Look between the limits before you integrate.",
  "question_latex": "\\int_{-2}^{3} x\\sqrt{x^2 - 1}\\,dx",
  "moves": [
    {
      "do": "Test a point inside",
      "example_latex": [
        "x = 0:\\quad \\sqrt{0 - 1} = \\sqrt{-1}"
      ]
    },
    {
      "do": "Where it breaks",
      "example_latex": [
        "x^2 - 1 < 0 \\text{ for } -1 < x < 1"
      ]
    },
    {
      "do": "So",
      "example_latex": [
        "\\text{the integral does not exist}"
      ]
    }
  ]
}
```

**Faster route** (`fastest_route_showdowns[].show_first`): both routes must be correct and reach the same answer. The app counts the lines and shows the count, so be fair to the slow route.

```json
{
  "question_latex": "\\int (\\sqrt{\\tan x} + \\sqrt{\\cot x})\\,dx",
  "slow_latex": [
    "\\tan x = t^2",
    "2\\int \\frac{t^2 + 1}{t^4 + 1}\\,dt",
    "2\\int \\frac{1 + \\frac{1}{t^2}}{\\left(t - \\frac{1}{t}\\right)^2 + 2}\\,dt",
    "y = t - \\frac{1}{t},\\quad 2\\int \\frac{dy}{y^2 + 2}",
    "\\sqrt{2}\\tan^{-1}\\left(\\frac{y}{\\sqrt{2}}\\right) + C",
    "\\sqrt{2}\\tan^{-1}\\left(\\frac{\\tan x - 1}{\\sqrt{2\\tan x}}\\right) + C"
  ],
  "fast_latex": [
    "\\sqrt{2}\\int \\frac{\\partner{\\sin x + \\cos x}}{\\sqrt{\\sin 2x}}\\,dx",
    "\\piece{t = \\sin x - \\cos x}",
    "\\sqrt{2}\\int \\frac{\\partner{dt}}{\\sqrt{1 - \\piece{t}^2}}",
    "\\sqrt{2}\\sin^{-1}(\\sin x - \\cos x) + C"
  ],
  "safe": "$\\sqrt{\\tan x}$ and $\\sqrt{\\cot x}$ are added, and $x$ is between $0$ and $\\frac{\\pi}{2}$."
}
```

**Check your answer** (`sanity_check_proofs[].show_first`): a wrong claim, the quick test that catches it, and the right line.

```json
{
  "name": "Differentiate your answer",
  "claim_latex": "\\int \\cos 3x\\,dx = 3\\sin 3x + C",
  "test_latex": [
    "\\frac{d}{dx}(3\\sin 3x) = 9\\cos 3x",
    "9\\cos 3x \\ne \\cos 3x"
  ],
  "right_latex": "\\int \\cos 3x\\,dx = \\frac{1}{3}\\sin 3x + C",
  "why": "Use it after every answer that ends in $+ C$."
}
```

---

## Part D. The eight batches

Every batch starts with:

```json
{
  "batch_meta": {
    "chapter_id": "MATH12-CH08",
    "chapter_mode": "calculus_procedural",
    "schema_version": "3.2-math",
    "batch": 1,
    "total_batches": 8,
    "level_key": "level_1_weak",
    "is_final": false
  }
}
```

`schema_version` must contain the word `math`. That is how the app recognises the file. `level_key` is `level_1_weak` for batches 1 to 3, `level_2_moderate` for 4 to 6, `level_3_topper` for 7 and 8. `is_final` is `true` only in batch 8. Everything in a batch except `meta`, `formulas`, `forms` and `quick_revision` goes inside its level object.

| Batch | Holds |
|---|---|
| 1 | `meta`, all `formulas`, all `forms`, and in Level 1: `tier_goal`, `micro_prereq_patch`, `survival_strip`, `step_mark_rescue_rules`, `form_decoder_l1` |
| 2 | Level 1: `guaranteed_templates`, `worked_examples` |
| 3 | Level 1: `visuals`, `mark_bleed_checklist` |
| 4 | Level 2: `tier_goal`, `form_decision_tree`, `method_playbooks` |
| 5 | Level 2: `worked_examples`, `visuals` |
| 6 | Level 2: `case_study_blueprints` |
| 7 | Level 3: `tier_goal`, `mcq_and_ar_landmines`, `misc_and_exemplar_goldmines`, `fastest_route_showdowns` |
| 8 | Level 3: `worked_examples`, `visuals`, `sanity_check_proofs`. At the top level: `quick_revision` |

IDs: formulas `MATH12-CH08-F01`, pictures `MATH12-CH08-VIS01`. Everything else is short: `FORM01`, `P1`, `SMR01`, `TPL01`, `WE01`, `DED01`, `DT01`, `MP01`, `CS01`, `LM01`, `T01`, `SR01`, `SC01`. Define each once and refer to it by ID.

### Fields of each item

Add `show_first` (Part C) wherever the last column says yes. The older word fields stay short: one sentence each. They sit behind "more" buttons or act as a fallback.

| Item | Fields | `show_first` |
|---|---|---|
| `meta` | `chapter_id`, `chapter_title`, `unit_name`, `unit_weightage`, `chapter_mode`, `syllabus_year`, `schema_version`, and the two lists below: `formula_groups`, `look_alikes` | no |
| `formulas[]` | `id`, `name`, `tier` (`L1`, `L2`, `L3`), `formula_latex`, `domain_or_condition`, `memory_hook`, optional `visual_ref` | yes |
| `forms[]` | `id`, `tier`, `pattern_name`, `what_you_see`, `instant_first_move`, `formula_ids`, `visual_ref`, `marks_band` ("1M, 3M") | yes |
| `micro_prereq_patch[]` | `id`, `title`, `identity_latex`, `when_needed`, `quick_check`, optional `visual_ref` | yes |
| `survival_strip` | `core_rules` (4), `instant_triggers` (4), `zero_cut_habits` (3) | yes |
| `step_mark_rescue_rules[]` | `rule_id`, `question_type`, `minimum_lines_for_credit`, `marks_saved` ("1M out of 2M") | yes |
| `form_decoder_l1[]` | `form_id`, `five_sec_spotter`, `linked_formula_ids`, `visual_ref`. One for each Level 1 type | no |
| `guaranteed_templates[]` | `id`, `title`, `pyq_freq`, `cbse_marks`, `form_id`, `formula_ids`, `visual_ref`, `skeleton_steps`, `common_slip` | no |
| `mark_bleed_checklist[]` | `id`, `mistake`, `penalty` ("-0.5M"), `fix_habit` | yes |
| `form_decision_tree[]` | `id`, `if_question_shows`, `branch_options[]` of `condition`, `choose_form_id`, `why_this_wins` | yes, on each branch |
| `method_playbooks[]` | `id`, `title`, `form_id`, `formula_ids`, `visual_ref`, `ncert_ref`, `move_sequence`, `common_slip` | only if different from its form |
| `mcq_and_ar_landmines[]` | `id`, `title`, `form_id`, `formula_ids`, `visual_ref`, `trap_question`, `wrong_instinct`, `right_logic`, `exact_answer`, `ar_option_note` | yes |
| `misc_and_exemplar_goldmines[]` | `id`, `source_location`, `form_id`, `formula_ids`, `visual_ref`, `twist_summary`, `kill_move`, `board_example_latex`, `exact_answer_latex` | yes |
| `fastest_route_showdowns[]` | `id`, `title`, `form_id`, `slow_brute_force`, `fast_cbse_legal_route`, `time_saved`, `when_safe_to_use` | yes |
| `sanity_check_proofs[]` | `id`, `when_to_run`, `check_procedure`, `red_flag_if_failed` | yes |
| `quick_revision` | `top_5_forms`, `top_5_formulas`, `top_5_mark_bleed_traps`, as text lists | `traps` only |

**Which formulas share a page, and which types look alike.** `meta` carries both:

```json
{
  "formula_groups": [
    {
      "formula_ids": [
        "F01",
        "F02",
        "F03"
      ],
      "title": "Magnitude and unit vector",
      "note": "Three lines you will use in every question."
    },
    {
      "formula_ids": [
        "F04",
        "F05"
      ],
      "title": "The dot product",
      "note": "It gives a number, and it finds the angle."
    }
  ],
  "look_alikes": [
    [
      "FORM02",
      "FORM05"
    ],
    [
      "FORM03",
      "FORM07"
    ]
  ]
}
```

- `formula_groups`: 2 or 3 formulas a page, formulas of the same level only. Every formula goes in one group. Leave the list out and the app takes them three at a time.
- `look_alikes`: pairs of question types students mix up. The trainer uses them as the tempting wrong option.

**Where a picture sits.** `visual_ref` is optional everywhere. Leave the field out when there is no picture; never send an empty string. The app shows each picture **once**, on the first page that asks for it, so name it at the one place where it teaches the most.

`quick_revision` lines are read by pattern, so keep these shapes exactly:

```json
{
  "top_5_forms": [
    "FORM13: King's property: swap $x$, add the two, then halve (1M, 3M, 5M)."
  ],
  "top_5_formulas": [
    "MATH12-CH07-F25: King's property"
  ],
  "top_5_mark_bleed_traps": [
    "Forgetting $+ C$ on an indefinite answer (-0.5M)."
  ]
}
```

### Full written answers

Worked examples and case-study parts are already line by line, so they have no `show_first`. One idea per step. `why_this_move` is 12 words or fewer. Step marks must add up to `cbse_marks`. Do not use `\piece` or `\partner` here. Worked examples have no picture unless the question itself says "draw" or "sketch".

```json
{
  "id": "WE01",
  "archetype_id": "A04",
  "title": "Completing the Square Inside a Negative-x^2 Root",
  "source_tag": "NCERT Ex 7.4 Q12 / CBSE PYQ Pattern (2M)",
  "cbse_marks": 2,
  "form_id": "FORM04",
  "formula_ids": [
    "MATH12-CH07-F14"
  ],
  "problem_statement_latex": "\\text{Evaluate: } \\int \\frac{dx}{\\sqrt{7 - 6x - x^2}}",
  "given_extracted": "\\text{Constant numerator over } \\sqrt{ax^2 + bx + c} \\text{ with } a = -1 < 0",
  "steps": [
    {
      "step_no": 1,
      "board_line_latex": "7 - 6x - x^2 = 7 - (x^2 + 6x)",
      "why_this_move": "Pull out minus one so the x-squared term becomes positive first.",
      "cbse_marks": 0.5,
      "mark_bleed_alert": "Do not complete the square while x^2 still has a minus sign."
    }
  ],
  "final_answer_latex": "\\sin^{-1}\\left(\\frac{x + 3}{4}\\right) + C",
  "common_slip": "Writing $\\frac{1}{4}\\sin^{-1}\\left(\\frac{x+3}{4}\\right) + C$ or miscalculating $7 - (-9)$ as $-2$.",
  "sympy_check": {
    "check_type": "integral",
    "variables": [
      "x"
    ],
    "input_expr": "1/sqrt(7 - 6*x - x**2)",
    "expected_expr": "asin((x + 3)/4)",
    "verify_rule": "simplify(diff(expected_expr, x) - input_expr) == 0"
  }
}
```

`sympy_check` lets a person test the answer with a computer. `variables` lists the letters, and the expressions use Python typing (`x**2`, `sqrt(x)`, `asin(x)`). Pick the type that fits, and leave `sympy_check` out when none does (proofs, matrices with letters, word answers):

| `check_type` | Use it when | Fields |
|---|---|---|
| `integral` | The answer ends in $+ C$ | `input_expr` is the integrand, `expected_expr` the answer |
| `definite_integral` | An integral with limits | `expected_expr` is the number |
| `value` | Any answer that is one number | `expected_expr` is the number |
| `expression` | An answer in $x$, such as a derivative | `expected_expr` is the answer |

The app turns this into a "Check my answer" box, where a student types their own answer.

A case study has `id`, `theme_title`, `scenario_setup` (3 sentences or fewer), `form_ids`, `formula_ids`, `visual_refs`, and `solved_sub_questions` of `sub_id`, `is_or_choice`, `cbse_marks`, `visual_ref`, `question_latex`, `steps` (as above), `direct_board_answer_latex`.

---

## Part E. Pictures

**The test.** Draw a picture only if both are true:

1. The idea is something you *see*: a region, a shape, a direction, a path, a sign that flips.
2. It earns marks: the exam asks for it, prints it, or a student goes wrong without it.

**Never draw**

- a graph of a question or of its answer (the graph of $\frac{1}{x^2 + 4}$ teaches nobody to integrate it)
- a flowchart of steps: `show_first` already shows them
- a picture to decorate a page, or two pictures that say the same thing
- a graph for algebra that has no shape: partial fractions, inverse of a matrix, most differential equations

Most chapters need **6 to 12 pictures**. Matrices may need 2. An idea that passes the test must have its picture, so go through this list when you plan:

| Chapter | Worth drawing |
|---|---|
| Relations and Functions | Arrow diagrams: one-one, many-one, onto, not onto. The horizontal line test on $y = x^2$ |
| Inverse Trigonometric Functions | The branch of each function that is kept (the graph is in the syllabus), and $\sin^{-1}x$ as an angle in a right triangle |
| Matrices | Row meets column in a product (`rewrite`) |
| Determinants | Opening along a row (`rewrite`), area of a triangle from three points |
| Continuity and Differentiability | A jump, a hole, and a corner such as $y = \lvert x \rvert$ |
| Applications of Derivatives | Sign of $f'(x)$ with up and down, a maximum and a minimum, the box, cone or fence in each optimisation type |
| Applications of Integrals | Every region the syllabus names, with the limits marked. This is the most visual chapter |
| Differential Equations | Which method first (`ladder`) |
| Vector Algebra | Triangle law, parallelogram law, projection, section formula, area from the cross product |
| Three Dimensional Geometry | Direction angles, a point and direction making a line, the shortest distance between skew lines |
| Linear Programming | The feasible region with its corners, an unbounded region, the line that tests an unbounded one |
| Probability | Trees for total probability and Bayes, the overlap that $P(A \mid B)$ keeps |

Never write SVG. Say what is in the picture and the app draws it. Nine kinds exist; anything else is ignored:

| `component` | Use it for |
|---|---|
| `mafs_plot` | A graph the exam asks you to draw or read: area under a curve, a feasible region, a slope |
| `figure` | Geometry with no graph paper: vector triangles, a line meeting a plane, a cone in a sphere |
| `arrow_diagram` | Functions and relations as arrows between sets |
| `tree` | Probability in stages, total probability, Bayes |
| `sign_chart` | Where factors or $f'(x)$ change sign |
| `mapping_diagram` | Old limits going to new limits in a substitution |
| `ladder` | A priority order, such as LIATE, with small tries |
| `result_grid` | A small table of cases to compare: question, answer, and one lit up at each stage |
| `rewrite` | One expression changing line by line where the *shape* is the point: completing the square, a determinant expanded |

Every picture has the same outside:

| Field | What it holds |
|---|---|
| `id` | `MATH12-CH08-VIS02` |
| `title` | A few words, sentence case |
| `component`, `tier` | The kind, and `L1`, `L2` or `L3` |
| `linked_form_ids` | The question type it belongs to. If nothing names the picture with `visual_ref`, it shows on this type's page. A list with one ID |
| `build_up_steps` | How many captions there are, 1 to 4 |
| `build_up_stages` | One short caption for each stage. The picture grows as the student taps, starting from the first |
| `params` | What to draw, below |

Inside `params`, `label`, `name`, `heading`, `title` and `verdict` are text, so maths goes between `$` signs. Fields ending in `_latex` have none. `tone` picks a colour: `a`, `b`, `c` for three different things, `pos` for right or positive, `neg` for wrong or negative, `q` for quiet. Stages count from 0.

### `mafs_plot`

- `x_range`, `y_range`: a little wider than what you draw.
- `curves[]`: `id`, `label`, `expr`, `domain`, `style` (`solid`, `dashed`, or `danger` for a curve that is wrong or breaks). `expr` is the only place for plain typed maths: `x**2`, `sqrt(4 - x**2)`, `sin(pi*x)`, `abs(x)`, `exp(x)`, `log(x)`. The curve must be $y$ as a function of $x$; draw a circle as two halves.
- `shaded_regions[]`: `type` is `under_curve` (with `x_bounds`), `between_curves` (with `x_bounds`; list the upper curve first in `curves`) or `polygon` (with `points`). Optional `label`.
- `points[]`: `coords`, `label`, `style` (`default` or `highlight`). `vertical_lines[]`: `x`, `label`.
- To compare two small graphs, use `panels`: a list of up to 3, each with `title` and all the fields above.

```json
{
  "id": "MATH12-CH08-VIS02",
  "title": "The area between a line and a parabola",
  "component": "mafs_plot",
  "tier": "L1",
  "linked_form_ids": [
    "FORM03"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "Draw both curves.",
    "They meet where $x^2 = x$, so at $x = 0$ and $x = 1$.",
    "Shade between them. The line is on top, so subtract the parabola from it."
  ],
  "params": {
    "x_range": [
      -0.5,
      1.6
    ],
    "y_range": [
      -0.4,
      1.6
    ],
    "curves": [
      {
        "id": "line",
        "label": "$y = x$",
        "expr": "x",
        "domain": [
          -0.4,
          1.5
        ],
        "style": "solid"
      },
      {
        "id": "par",
        "label": "$y = x^2$",
        "expr": "x**2",
        "domain": [
          -0.5,
          1.25
        ],
        "style": "solid"
      }
    ],
    "shaded_regions": [
      {
        "type": "between_curves",
        "x_bounds": [
          0,
          1
        ],
        "label": "$\\int_0^1 (x - x^2)\\,dx$"
      }
    ],
    "points": [
      {
        "coords": [
          0,
          0
        ],
        "label": "$(0, 0)$",
        "style": "default"
      },
      {
        "coords": [
          1,
          1
        ],
        "label": "$(1, 1)$",
        "style": "highlight"
      }
    ]
  }
}
```

```json
{
  "id": "MATH12-CH12-VIS02",
  "title": "The best corner",
  "component": "mafs_plot",
  "tier": "L1",
  "linked_form_ids": [
    "FORM01"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "Draw each line from its equation.",
    "Mark the corners where the lines meet.",
    "Shade the side that fits every condition. The best value is at one of its corners."
  ],
  "params": {
    "x_range": [
      0,
      6
    ],
    "y_range": [
      0,
      6
    ],
    "curves": [
      {
        "id": "l1",
        "label": "$x + y = 4$",
        "expr": "4 - x",
        "domain": [
          0,
          4
        ],
        "style": "solid"
      },
      {
        "id": "l2",
        "label": "$x + 3y = 6$",
        "expr": "(6 - x)/3",
        "domain": [
          0,
          6
        ],
        "style": "solid"
      }
    ],
    "shaded_regions": [
      {
        "type": "polygon",
        "points": [
          [
            0,
            0
          ],
          [
            4,
            0
          ],
          [
            3,
            1
          ],
          [
            0,
            2
          ]
        ],
        "label": "Feasible region"
      }
    ],
    "points": [
      {
        "coords": [
          4,
          0
        ],
        "label": "$(4, 0)$",
        "style": "default"
      },
      {
        "coords": [
          3,
          1
        ],
        "label": "$(3, 1)$",
        "style": "highlight"
      },
      {
        "coords": [
          0,
          2
        ],
        "label": "$(0, 2)$",
        "style": "default"
      }
    ]
  }
}
```

### `figure`

Points are `[x, y]` on a plain sheet of size `x_range` by `y_range`, with the same scale both ways. `shapes[]` are drawn in order:

| `kind` | Needs |
|---|---|
| `line`, `arrow` | `from`, `to` |
| `path`, `polygon` | `points` (a polygon closes itself) |
| `circle` | `at`, `r` |
| `ellipse` | `at`, `rx`, `ry` (a circle seen from the side: base of a cone, rim of a cylinder) |
| `arc` | `at`, `r`, `from_deg`, `to_deg` (an angle mark, anticlockwise from the right) |
| `right_angle` | `at`, `toward`: two points, one along each arm |
| `dot`, `label` | `at` |

Any shape may add `label`, `side` (`up`, `down`, `left`, `right`, `on`), `label_at` (a point, if you want to place it yourself), `tone`, `dash: true`, `fill: true`, and `stage` (when it appears, default 0). Work out the coordinates properly: an arrow for $\vec{a} + \vec{b}$ must end where $\vec{b}$ ends.

```json
{
  "id": "MATH12-CH10-VIS01",
  "title": "The triangle law",
  "component": "figure",
  "tier": "L1",
  "linked_form_ids": [
    "FORM01"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "Draw $\\vec{a}$ first.",
    "Start $\\vec{b}$ where $\\vec{a}$ ends.",
    "The third side, from the start to the end, is $\\vec{a} + \\vec{b}$."
  ],
  "params": {
    "x_range": [
      0,
      6
    ],
    "y_range": [
      0,
      4
    ],
    "shapes": [
      {
        "kind": "arrow",
        "from": [
          0.5,
          0.5
        ],
        "to": [
          5,
          0.5
        ],
        "label": "$\\vec{a}$",
        "side": "down",
        "tone": "a",
        "stage": 0
      },
      {
        "kind": "arrow",
        "from": [
          5,
          0.5
        ],
        "to": [
          3.8,
          3.4
        ],
        "label": "$\\vec{b}$",
        "side": "right",
        "tone": "b",
        "stage": 1
      },
      {
        "kind": "arrow",
        "from": [
          0.5,
          0.5
        ],
        "to": [
          3.8,
          3.4
        ],
        "label": "$\\vec{a} + \\vec{b}$",
        "side": "left",
        "tone": "c",
        "stage": 2
      },
      {
        "kind": "arc",
        "at": [
          0.5,
          0.5
        ],
        "r": 0.8,
        "from_deg": 0,
        "to_deg": 41,
        "label": "$\\theta$",
        "stage": 2
      }
    ]
  }
}
```

### `arrow_diagram`

`sets[]` have a `name` and `items`. An arrow goes `from` one item `to` another, each written `[set number, item number]`, counting from 0. Use three sets for a composite function. `stage` defaults to 1.

```json
{
  "id": "MATH12-CH01-VIS02",
  "title": "One-one, but not onto",
  "component": "arrow_diagram",
  "tier": "L1",
  "linked_form_ids": [
    "FORM02"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "Set $A$ goes to set $B$.",
    "Every element of $A$ has its own partner. So $f$ is one-one.",
    "Nothing points at $4$. So $f$ is not onto."
  ],
  "params": {
    "sets": [
      {
        "name": "$A$",
        "items": [
          "$1$",
          "$2$",
          "$3$"
        ]
      },
      {
        "name": "$B$",
        "items": [
          "$2$",
          "$4$",
          "$6$",
          "$8$"
        ]
      }
    ],
    "arrows": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          1,
          0
        ],
        "stage": 1
      },
      {
        "from": [
          0,
          1
        ],
        "to": [
          1,
          2
        ],
        "stage": 1
      },
      {
        "from": [
          0,
          2
        ],
        "to": [
          1,
          3
        ],
        "stage": 1
      }
    ]
  }
}
```

### `tree`

`branches[]` have `label`, `chance`, `children`, and optional `end` (the product written at the tip). Two or three levels, at most 6 tips. `light` has one entry per stage: `null` for nothing, or the tips to light up, counted from the top starting at 0.

```json
{
  "id": "MATH12-CH13-VIS03",
  "title": "Which bag did it come from?",
  "component": "tree",
  "tier": "L1",
  "linked_form_ids": [
    "FORM05"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "First choose a bag. Each has a chance of $\\frac{1}{2}$.",
    "A red ball can come along two branches. Multiply along each one.",
    "Bayes asks how much of the red came from bag II. Divide its branch by the two together."
  ],
  "params": {
    "light": [
      null,
      [
        0,
        2
      ],
      [
        2
      ]
    ],
    "branches": [
      {
        "label": "Bag I",
        "chance": "$\\frac{1}{2}$",
        "children": [
          {
            "label": "Red",
            "chance": "$\\frac{3}{7}$",
            "end": "$\\frac{1}{2} \\times \\frac{3}{7}$"
          },
          {
            "label": "Black",
            "chance": "$\\frac{4}{7}$"
          }
        ]
      },
      {
        "label": "Bag II",
        "chance": "$\\frac{1}{2}$",
        "children": [
          {
            "label": "Red",
            "chance": "$\\frac{5}{11}$",
            "end": "$\\frac{1}{2} \\times \\frac{5}{11}$"
          },
          {
            "label": "Black",
            "chance": "$\\frac{6}{11}$"
          }
        ]
      }
    ]
  }
}
```

### `sign_chart`

`critical_points` go left to right; `kind` is `endpoint`, `sign_change_root` or `double_zero` (it touches zero and does not change sign). There is always **one interval fewer than critical points**, and the same number of `signs` in every row. `behavior` is a word or two. `result_label` is the line above the last row. If the function sits inside bars and you want to show them opening, add `dropped_expr_latex` to each interval.

```json
{
  "id": "MATH12-CH06-VIS03",
  "title": "The sign of the slope",
  "component": "sign_chart",
  "tier": "L1",
  "linked_form_ids": [
    "FORM02"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "Mark the points where $f'(x) = 0$.",
    "Write the sign of each factor in each gap.",
    "Plus means the curve goes up. Minus means it goes down."
  ],
  "params": {
    "tracks": [
      {
        "track_id": "T1",
        "title": "$f'(x) = 6(x - 1)(x - 2)$",
        "critical_points": [
          {
            "value": 0,
            "label": "0",
            "kind": "endpoint"
          },
          {
            "value": 1,
            "label": "1",
            "kind": "sign_change_root"
          },
          {
            "value": 2,
            "label": "2",
            "kind": "sign_change_root"
          },
          {
            "value": 3,
            "label": "3",
            "kind": "endpoint"
          }
        ],
        "factor_rows": [
          {
            "label": "$x - 1$",
            "signs": [
              "-",
              "+",
              "+"
            ]
          },
          {
            "label": "$x - 2$",
            "signs": [
              "-",
              "-",
              "+"
            ]
          }
        ],
        "product_signs": [
          "+",
          "-",
          "+"
        ],
        "result_label": "So the curve goes",
        "intervals": [
          {
            "range": "$(0, 1)$",
            "sign": "+",
            "behavior": "up"
          },
          {
            "range": "$(1, 2)$",
            "sign": "-",
            "behavior": "down"
          },
          {
            "range": "$(2, 3)$",
            "sign": "+",
            "behavior": "up"
          }
        ]
      }
    ]
  }
}
```

### `mapping_diagram`

One or two `maps`. `rule_expr` is typed maths in `x`, and the app works out the new limits from it.

```json
{
  "id": "MATH12-CH08-VIS04",
  "title": "New letter, new limits",
  "component": "mapping_diagram",
  "tier": "L1",
  "linked_form_ids": [
    "FORM06"
  ],
  "build_up_steps": 2,
  "build_up_stages": [
    "The old limits belong to $x$.",
    "Put each one into $t = x^2 + 1$ to get the limits for $t$."
  ],
  "params": {
    "maps": [
      {
        "heading": "$t = x^2 + 1$",
        "rule_expr": "x**2 + 1",
        "x_limits": [
          0,
          1
        ],
        "verdict": "So the new limits are $1$ and $2$."
      }
    ]
  }
}
```

### `ladder`

Two to five `rungs` in order. Each of the `tries` is shown at one stage after the first; `first` and `second` in a try are rung numbers from 0. The outer `first` and `second` are the words on the two tags.

```json
{
  "id": "MATH12-CH09-VIS02",
  "title": "Which method first?",
  "component": "ladder",
  "tier": "L1",
  "linked_form_ids": [
    "FORM01"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "Try them in this order. Stop at the first one that fits.",
    "Every $y$ can go to one side. Separate.",
    "Every term has the same power. Put $y = vx$."
  ],
  "params": {
    "first": "try this",
    "second": "then this",
    "rungs": [
      {
        "name": "Separate",
        "example_latex": "\\frac{dy}{dx} = xy"
      },
      {
        "name": "Homogeneous",
        "example_latex": "\\frac{dy}{dx} = \\frac{x + y}{x}"
      },
      {
        "name": "Linear",
        "example_latex": "\\frac{dy}{dx} + Py = Q"
      }
    ],
    "tries": [
      {
        "question_latex": "\\frac{dy}{dx} = e^{x}y",
        "first": 0,
        "second": 1
      },
      {
        "question_latex": "\\frac{dy}{dx} = \\frac{x^2 + y^2}{xy}",
        "first": 1,
        "second": 2
      }
    ]
  }
}
```

### `result_grid`

Up to 3 `cols` and 4 `rows`. `light` has one entry per stage: `null`, or the `tone` of the cells to light.

```json
{
  "id": "MATH12-CH10-VIS05",
  "title": "Dot and cross at the two ends",
  "component": "result_grid",
  "tier": "L1",
  "linked_form_ids": [
    "FORM04"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "Two arrows can be parallel or at right angles. Compare the two products.",
    "Parallel: the cross product is zero.",
    "At right angles: the dot product is zero."
  ],
  "params": {
    "cols": [
      "Parallel",
      "At right angles"
    ],
    "rows": [
      {
        "label_latex": "\\vec{a} \\cdot \\vec{b}",
        "cells": [
          {
            "question_latex": "\\theta = 0",
            "answer_latex": "|\\vec{a}||\\vec{b}|",
            "tone": "a"
          },
          {
            "question_latex": "\\theta = \\frac{\\pi}{2}",
            "answer_latex": "0",
            "tone": "b"
          }
        ]
      },
      {
        "label_latex": "|\\vec{a} \\times \\vec{b}|",
        "cells": [
          {
            "question_latex": "\\theta = 0",
            "answer_latex": "0",
            "tone": "a"
          },
          {
            "question_latex": "\\theta = \\frac{\\pi}{2}",
            "answer_latex": "|\\vec{a}||\\vec{b}|",
            "tone": "b"
          }
        ]
      }
    ],
    "light": [
      null,
      "a",
      "b"
    ]
  }
}
```

### `rewrite`

One entry in `frames_latex` for each stage. `\piece`, `\partner` and `\cancel` work here, so keep the same part in the same colour as it moves. Add `"alone": true` to show one frame at a time in place of a growing list.

```json
{
  "id": "MATH12-CH04-VIS01",
  "title": "Open along the first row",
  "component": "rewrite",
  "tier": "L1",
  "linked_form_ids": [
    "FORM01"
  ],
  "build_up_steps": 3,
  "build_up_stages": [
    "Take the first row. It has two numbers and a zero.",
    "Each number multiplies the small square left after you cover its row and column. Signs go plus, minus, plus.",
    "Work out each small square."
  ],
  "params": {
    "frames_latex": [
      "\\begin{vmatrix} \\piece{2} & \\piece{3} & \\piece{0} \\\\ 1 & 4 & 5 \\\\ 0 & 2 & 1 \\end{vmatrix}",
      "\\piece{2}\\begin{vmatrix} 4 & 5 \\\\ 2 & 1 \\end{vmatrix} - \\piece{3}\\begin{vmatrix} 1 & 5 \\\\ 0 & 1 \\end{vmatrix}",
      "\\piece{2}(-6) - \\piece{3}(1) = -15"
    ]
  }
}
```

---

## Part F. `papers.json`

One object. It fills the Practice section, so aim for 40 to 60 questions across all types.

```json
{
  "chapter_name": "Vector Algebra",
  "board": "CBSE",
  "class": "12",
  "exam_year_target": "2027",
  "pyq_year_range": "2019-2026",
  "total_questions_generated": 1,
  "questions": [
    {
      "question_id": "MATH12-CH10-Q001",
      "question_type": "MCQ",
      "concept_tested": "Projection of a vector",
      "difficulty_level": "Easy",
      "question_text": "The projection of $\\vec{a} = 2\\hat{i} + 3\\hat{j} + 2\\hat{k}$ on $\\vec{b} = \\hat{i} + 2\\hat{j} + \\hat{k}$ is",
      "options": [
        "$\\frac{10}{\\sqrt{6}}$",
        "$\\frac{10}{\\sqrt{17}}$",
        "$\\frac{10}{6}$",
        "$10$"
      ],
      "correct_answer": "$\\frac{10}{\\sqrt{6}}$",
      "topper_solution": {
        "step_1": "$\\vec{a} \\cdot \\vec{b} = 2 + 6 + 2 = 10$",
        "step_2": "$|\\vec{b}| = \\sqrt{1 + 4 + 1} = \\sqrt{6}$",
        "step_3": "Projection $= \\frac{10}{\\sqrt{6}}$"
      },
      "board_presentation_tip": "Write the formula $\\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{b}|}$ first.",
      "common_student_mistakes": [
        "Dividing by $|\\vec{a}|$ in place of $|\\vec{b}|$."
      ],
      "concept_trigger": "The word \"projection\" and two vectors.",
      "time_to_solve_seconds": 60,
      "examiner_intent": "Checks that you divide by the right length."
    }
  ]
}
```

- `question_type`: `MCQ`, `Assertion Reason`, `1_mark`, `2_mark`, `3_mark`, `5_mark`, `case_based`.
- `difficulty_level`: `Easy`, `Medium`, `Hard`.
- `options`: 4 items for `MCQ` and `Assertion Reason`, and `[]` for the rest. **`correct_answer` must be exactly the same text as one of the options**, letter for letter.
- `topper_solution`: `step_1`, `step_2` and so on, one line of working each. Steps carry the marks, so do not skip lines.
- This file has no `_latex` fields: every bit of maths goes between `$` signs.
- No pictures here. If a question depends on a figure, describe it in `question_text`, or choose another question.

---

## Part G. Check before you send

**Maths**
- [ ] I differentiated every antiderivative and got the question back.
- [ ] I worked out both sides of every "=" with a number (for example $x = 0.7$) and they match.
- [ ] Every definite answer has the right sign and a sensible size.
- [ ] Every wrong line is truly wrong or loses a mark, and `why` names that exact fault.
- [ ] Every `not_this` really fails for this method, and `instead_latex` is its correct answer.
- [ ] Slow and fast routes give the same answer.

**Pictures**
- [ ] Every picture passes both parts of the test in Part E. None is a graph of a question or an answer.
- [ ] I went through the chapter's row in the Part E table, and each idea there has its picture.
- [ ] Each picture is named by one `visual_ref`, or has its type in `linked_form_ids`.
- [ ] Coordinates, meeting points, signs and branch chances are worked out, not guessed. Branches from one point add to 1.
- [ ] `build_up_steps` is the number of captions, and `light` lists are that long too.

**Writing**
- [ ] No sentence describes maths that could be shown.
- [ ] Every move label is 6 words or fewer and every line changes one thing.
- [ ] The same two things are rose and blue all the way down.

**JSON**
- [ ] It parses. Every backslash is doubled.
- [ ] No `$` in any `_latex` field. Maths in every other field sits between `$` signs.
- [ ] Every ID used is defined, and no ID is defined twice.
- [ ] Counts: 2 examples per formula, 4 `looks_like`, 1 `not_this`, 1 `slip`, 4 rules, 4 reflexes.

---

## Messages to send your AI

Paste this document, then send these one at a time.

1. "Follow this document exactly. Make the blueprint for **[chapter]**, chapter ID **[MATH12-CHxx]**. No JSON yet. Include the picture list."
2. "Approved. Send batch 1 only, as one JSON code block."
3. "Next batch." (Seven times. If a reply stops half way: "Continue from the next item. Do not repeat anything.")
4. "Run every check in Part G on all 8 batches. List what failed, then send the corrected batches in full."
5. "Now `papers.json`, questions 1 to 15."

---

## Notes for the person saving the files

- Put the 8 batches in one list, `[ batch 1, batch 2, … ]`, and save it as `lesson.json` in the chapter's folder. An empty file is already there. The chapter opens on the site as soon as the file has something in it.
- Batches may also go back to the AI one at a time if you see a mistake: ask it to fix that batch only.
- Run `npm run build`. It stops if a file is not valid JSON.
- **Do not regenerate the Integrals lesson.** Its pages were finished by hand and would be lost.
- Nothing here needs a developer. A new *kind* of picture, or a hand-made animation like the ones in Integrals, does.
- An AI's own check is not proof. Have the maths tested separately before students see it.
