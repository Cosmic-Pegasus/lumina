# Physical Education content guide (Class 12, CBSE 048)

Upload this whole file to your AI. It says how to write one chapter so the site can open it without any change in the code.

One chapter is two files:

| File | What it is |
|---|---|
| `lesson.json` | The lesson: three levels, from first ideas to exam traps |
| `papers.json` | The practice questions with full answers |

Both go in `src/content/physical-education/<chapter-id>/`. After saving them, run `npm run check:pe -- <chapter-id>`.

---

## 1. The prompt to paste

Upload this guide, **the textbook chapter** (PDF or photos), and any past papers you have. Without the textbook the AI writes from memory, and small facts go wrong. Then paste this and fill in the first line:

```text
Chapter: <name>   Chapter id: <id from section 2>   Unit id: <id from section 2>

You are writing one chapter of Class 12 CBSE Physical Education (048), session 2026-27.
Follow the attached guide exactly. The textbook chapter I attached is the source for every fact,
list, number and term. If the guide's topic list and the textbook differ, tell me before you write.

Work in this order and stop after each part, so that I can say "next":
Part 0  The plan, in words, not JSON:
        a. Every topic and sub-topic in the textbook, and any old topic that has left the syllabus.
        b. Problems: textbook mistakes, facts that are out of date, clashes between sources, and anything
           the textbook's own exercise asks but its text never explains. Say what you suggest for each.
        c. The board_heading of every card, one idea each. Then the pages: stage, title, sub, cards, table,
           pictures, activity.
        d. The tables, the picture requests and the questions you will write, with their marks.
Part 1  lesson.json, batch 1: meta, keywords, formulas, tables, picture_requests.
Part 2  lesson.json, batch 2: page_plan and level_1.
Part 3  lesson.json, batch 3: level_2 without the case studies.
Part 4  lesson.json, batch 4: the case studies.
Part 5  lesson.json, batch 5: level_3.
Part 6  papers.json.
Part 7  Go through the checklist in section 9 line by line. List what you fixed, and every fact a teacher should check.

Give each of Parts 1 to 6 as one block of valid JSON with no comments and no "…" in place of content.
Leave out citation marks, file names and page numbers: they must not appear anywhere in the JSON.
Do not invent past-paper years. Do not leave a list short because the answer is getting long: stop and ask me to say "next".
```

Read Part 0 carefully before you say "next". A mistake there is repeated in all six parts. Copy each JSON block with the copy button on the code block, not from an exported chat, because an export can add backslashes.

Joining the parts: `lesson.json` is a list. Put `[` first, then batches 1 to 5 with a comma between them, then `]`. Part 6 is `papers.json` by itself.

---

## 2. The chapters

The topics are from a published copy of the 2026-27 syllabus. Check them against your own syllabus and textbook before starting. "+ 4" marks are shown separately in the syllabus table.

| Unit id | Chapter id | Marks | Topics |
|---|---|---|---|
| PE12-U02 | `children-women-sports` | 7 | 1. WHO exercise guidelines for each age group. 2. Postural deformities (knock knees, bow legs, flat foot, round shoulders, lordosis, kyphosis, scoliosis) and corrective measures. 3. Women's participation in sports: physical, psychological and social benefits. 4. Menarche and menstrual dysfunction. 5. Female athlete triad: osteoporosis, amenorrhoea, eating disorders. |
| PE12-U04 | `cwsn-divyang` | 4 + 4 | 1. Special Olympics, Paralympics, Deaflympics. 2. Classification and divisioning. 3. Inclusion in sports: need and implementation. 4. Advantages of physical activity for children with special needs. 5. Strategies to make activities accessible. |
| PE12-U05 | `sports-nutrition` | 7 | 1. Balanced diet and nutrition. 2. Macro and micro nutrients: sources and functions. 3. Nutritive and non-nutritive components. 4. Eating for weight control: healthy weight, pitfalls of dieting, food intolerance, food myths. 5. Diet before, during and after competition. |
| PE12-U06 | `test-measurement` | 8 | 1. SAI Khelo India fitness tests, ages 5 to 8 and 9 to 18. 2. Cardiovascular fitness: Harvard step test, Rockport test. 3. Basal metabolic rate. 4. Rikli and Jones senior citizen fitness test. 5. Johnsen-Methney test of motor educability. |
| PE12-U07 | `physiology-injuries` | 4 + 4 | 1. Physiological factors behind the components of fitness. 2. Effects of exercise on the muscular system. 3. Effects on the cardio-respiratory system. 4. Changes due to ageing. 5. Sports injuries: soft tissue, bone and joint. |
| PE12-U08 | `biomechanics` | 10 | 1. Newton's laws in sports. 2. Types of levers. 3. Equilibrium (static and dynamic) and centre of gravity. 4. Friction. 5. Projectiles. |
| PE12-U09 | `psychology-sports` | 7 | 1. Personality: Jung's types, Big Five. 2. Motivation: types and techniques. 3. Exercise adherence: reasons, benefits, strategies. 4. Aggression: meaning and types. 5. Self-esteem, mental imagery, self-talk, goal setting. |
| PE12-U10 | `training-sports` | 9 | 1. Talent identification and development. 2. Training cycle: micro, meso, macro. 3. Strength, endurance and speed: types and methods. 4. Flexibility and coordinative ability: types and methods. 5. Circuit training. |

Finished already: `management-sporting-events` (PE12-U01) and `yoga-lifestyle` (PE12-U03). Do not copy their files as a model. They get their pictures and wrong options from code, so they lack fields that a new chapter must have.

---

## 3. How to write

The reader is seventeen, may not read English easily, and opens this the week before the exam.

**Wording**
- Short sentences, common words. One idea in each sentence.
- Keep the board's exact term, and explain it in plain words beside it: "Amenorrhoea means that periods stop for three months or more."
- Sentence case. No words in all capitals except real short forms (WHO, BMI, SAI). Give each short form in full the first time.
- No emoji, no slang, no praise, no "the examiner wants you to". Say what to write.
- Never show an internal code to the student. `KW05`, `VIS03` or `RP02` belong only in id and ref fields.

**Facts**
- Every number, date, list and test procedure comes from the textbook. If the textbook gives no number, leave it out.
- If sources differ: the current CBSE sample paper and marking scheme come first, then the CBSE textbook, then anything else. If the sample paper accepts an answer that the textbook leaves out, give both.
- If the textbook's own exercise asks for something its text never explains, put the answer on a card. The board uses those questions.
- A textbook can be wrong or out of date. Leave out what is plainly wrong. Date what has changed ("In 2020 …", never "the next Olympics"). Never build a question on such a fact.
- Health facts keep their exact words: "moderate-to-vigorous" is not "vigorous", and an age range is not an "average age".
- Spell a term one way in both files, as the textbook does. If the board uses a second spelling, give it once, in `plain_meaning`.
- Mark a question as `PYQ` only if you were given that paper and the question is in it. Its year goes in `asked_in` (section 6) and nowhere else. Real past questions belong in `papers.json`, because the lesson has no place to show a year.
- Health advice stays at the level of the textbook. Weight, dieting and periods are written about plainly and kindly.

**Answers**
- Give as many points as the marks ask for: a 3-mark question with three points at 1 mark each has exactly three points.
- A question that asks for three things cannot be worth 2 marks.
- Marks under the headings add up to the marks of the question.
- For "explain", each point is a name **and** a full sentence. For "list" or "name", the name is enough.
- Use a sports example wherever the question allows one.
- If a diagram earns marks, say so in the answer and name its labels.

**Symbols**
- Maths goes inside `$…$` in KaTeX. In JSON every backslash is doubled: `"$\\frac{60}{1.6 \\times 1.6}$"`.
- Leave a row break as ` | ` (space, bar, space) in the fields that allow it (section 5).
- Do not write a lone `N` or `k` in a sentence. The site sets them as maths letters. Write "newtons", or `$50\\ \\text{N}$`.
- Do not write `LH`, `UH`, `SQP`, `2M` or `5M`. The site turns them into other words. Write "luteinising hormone", "2 marks", "50 m".
- Straight JSON quotes around values. Inside a sentence use “ ” so nothing breaks.

---

## 4. `lesson.json`: the shape

```text
[
  batch 1  { schema_version, meta, registries: { keywords, formulas, visuals }, picture_requests }
  batch 2  { page_plan, level_1_weak: { three_slot_cards, shortcut_hacks, copy_paste_templates } }
  batch 3  { level_2_moderate_core: { worked_numericals_and_fixtures, rubric_playbooks, confusion_killers } }
  batch 4  { level_2_moderate_case_studies: { case_studies } }
  batch 5  { level_3_topper: { mcq_ar_landmines, picture_id_drills, exact_numbers_and_dates,
                               mark_bleed_audit, ten_minute_revision_strip } }
]
```

Keep these names exactly. `schema_version` is `"3.1-pe"`. An empty list is allowed only where the table says "0".

| List | How many | Id |
|---|---|---|
| `keywords` | 24 to 36 | `KW01`, `KW02` … |
| `formulas` | 0 if the chapter has none | `F01` … |
| `visuals` (tables) | 3 to 6 | `VIS01` … |
| `picture_requests` | 3 to 10 | `PIC01` … |
| `three_slot_cards` | 14 to 36, every sub-topic covered | `L1-C01` … |
| `shortcut_hacks` | 4 to 7 | `H01` … |
| `copy_paste_templates` | 2 to 4 | `L1-T01` … |
| `worked_numericals_and_fixtures` | 0 to 5, only for sums and test scores | `WN01` … |
| `rubric_playbooks` | 8 to 10: about two of 2 marks, four of 3 marks, three of 5 marks | `RP01` … |
| `confusion_killers` | 6 to 9 | `CK01` … |
| `case_studies` | 3 to 4 | `CS01` … |
| `mcq_ar_landmines` | 12 or 16 (shown in fours), 3 or 4 of them assertion and reason | `LM01` … |
| `picture_id_drills` | 0 to 8 | `PID01` … |
| `exact_numbers_and_dates` | 8 to 12 | no id |
| `mark_bleed_audit` | 6 to 8 | `MB01` … |
| `ten_minute_revision_strip` | 9 to 12 lines | no id |

Two digits always. No id is used twice. A ref must name an id that exists.

---

## 5. `lesson.json`: field by field

### Batch 1

**`meta`**: `unit_id`, `unit_title`, `cbse_weightage` ("7 marks"), `syllabus_year` ("2026-27"), `exam_priority` ("HIGH_ROI", "MEDIUM" or "LOW").

**`keywords[]`**: the terms that earn marks.
- `term`: the board's word.
- `plain_meaning`: one or two plain sentences.
- `examiner_trigger`: two to four clue phrases with commas between them. The site shows the clues and asks for the term, so **the clues must not contain the term**.

**`formulas[]`**: `name`, `expression`, `variables` (symbol to meaning), `quick_example`. `expression` and `quick_example` may use ` | `.

**`visuals[]`**: tables only. The site draws them itself.
- `component`: `"matrix_grid"`, `exam_use`: `"CONCEPT_SCAN"`, `title`: what a student would call it.
- `spec.mode`: `"CONTRAST_TABLE"`.
- `spec.columns`: the first name is the heading of the row labels. So **each row has one cell fewer than there are columns**.
- `spec.rows[]`: `label`, `highlight` (true for at most one row), `cells` (short phrases, or `true` / `false` for a tick or a dash).
- 2 to 4 columns after the label, up to 7 rows. Under 15 words in a cell.

**`picture_requests[]`**: pictures a person will draw later. The site does not show these. Do not send drawing coordinates, SVG or image links.
- `title`, `why_it_helps` (which question it helps with), `shows` (what is in it, precise enough to draw), `labels` (every label, spelt as in the exam), `must_be_right` (what a wrong drawing would teach), `moves` (what should move, or "nothing").
- `title` names one thing. **One picture shows one condition**, with the normal form beside it if that helps. Kyphosis and lordosis are two pictures, or a question about the picture would have two answers.
- Ask only for pictures the student must draw or recognise in the exam, or cannot understand from words: posture deformities, levers with fulcrum, load and effort, a projectile's path, a fitness test being done.

### Batch 2

**`three_slot_cards[]`**: one idea each. If the board can ask for two things separately, they are two cards: not "Kyphosis and lordosis", not five disorders on one card. A fact too small for a card goes in a table.
- `board_heading`: the heading to write in the exam, under 45 characters. Put a second name in `plain_line`.
- `plain_line`: one to three sentences the student can write as the answer, under 55 words.
- `sport_example`: an example from sport or school life. **Do not name the heading in it**, because the site also uses it as a question ("Which one is this?").
- `kw_refs`: the clues of the **last** keyword in the list appear as "Words that earn the mark", so put the most important one last.
- `visual_ref`: the table or picture request it belongs to, or `null`.

**`shortcut_hacks[]`**: `title`, `rule` (up to four short sentences, or rows with ` | `), `kw_refs`. A hack is a real memory aid. If a mnemonic is harder than the list, leave it out.

**`copy_paste_templates[]`**: `title`, `template_lines` (4 to 6 lines to learn by heart, with `___` for a blank, each starting "1. ", "2. " …), `formula_refs`.

**`page_plan`**: the order of teaching. This is what makes the chapter flow, so plan it first.
- `chapter_line`: one sentence under the chapter name.
- `level_promises`: `"1"`, `"2"`, `"3"`, one sentence each.
- `pages[]`: 10 to 20 pages, simplest first.
  - `id`: short lower-case word such as `kyphosis`, never repeated.
  - `stage`: the group it belongs to, without "Stage 1" in front: the site adds the numbers. Neighbouring pages share a stage. 3 to 5 stages in all.
  - `title`: the idea itself, not a label. "Fat gives the most energy", not "Fats".
  - `sub`: one short sentence.
  - `card_refs`: up to 4 cards, or `[]` for a page that is only an activity. **Every card is on exactly one page.**
  - `formula_refs`: every formula is on a page.
  - `picture_refs`: the picture requests that belong on this page, or `[]`.
  - `table_ref`, `hack_ref`, `template_ref`: or `null`.
  - `activity_ref`: the id of an activity, or the word `"MOMENTS"`, or `null`.
  - `"MOMENTS"` is not an activity. Do not list it under `activities` or give it an id. The site makes the questions by itself from the `sport_example` of each card, so the page needs three or four cards, each about one thing.
- `activities[]`: 4 to 8, a mix of both kinds.
  - `{ "id", "type": "sort", "groups": [2 to 4 names], "items": [{ "text", "group" }] }` with 6 to 8 items.
  - `{ "id", "type": "quiz", "questions": [{ "question", "answer", "wrong_options": [2 or 3], "why" }] }` with 2 to 4 questions.
- `recap_heads[]`: `count` and `title`. They divide the revision strip in order, and the counts add up to its number of lines.

### Batch 3

**`worked_numericals_and_fixtures[]`**: `marks`, `prompt`, `formula_refs`, `visual_ref`, `steps[]`:
- `board_line`: exactly what to write. May use ` | `.
- `step_mark`: `"0.5M"`, `"1M"` or `"1.5M"`. They add up to `marks`.
- `move_trigger`: why this step comes now.
- `mark_bleed`: the slip that loses this mark, or `"None"`.

**`rubric_playbooks[]`**: a full answer, heading by heading.
- `question_trigger`: the question, with the split at the end: "(1 + 2 = 3)".
- `short_title`: under 45 characters, for the list of steps.
- `mandatory_headings[]`: `heading`, `marks_split` (a number), `bullet_points` (full sentences), `kw_refs`.
- `visual_ref`: or `null`.

**`confusion_killers[]`**: two or three things students mix up.
- `title`: "X vs Y".
- `one_second_hook`: "X is …; Y is …". One clause for each name, in the same order, with `; ` between them.
- `sort_items[]`: 4 to 6 of `{ "text", "belongs_to" }`. `belongs_to` is spelt as in the title. The text must not contain the name.

### Batch 4

**`case_studies[]`**: 4 marks each.
- `title`, `marks`, `scenario` (50 to 90 words, a real situation), `visual_refs`, `sub_questions[]` (four, 1 mark each).
- Each sub-question: `part` ("i" to "iv"), `marks`, `question`, `answer`, `wrong_options` (2 or 3), `option_text` (only when `answer` is a long sentence), `why_in_one_line`, `kw_refs`, `or_choice` (`null`, or `{ question, answer, why_in_one_line }`; one per case).
- The stories in `lesson.json` and `papers.json` are different.
- At least two parts must need the scenario. If all four can be answered without it, rewrite it.

### Batch 5

**`mcq_ar_landmines[]`**: one-mark questions with a trap.
- `type`: `"MCQ"`, `"TRUE_FALSE"` or `"ASSERTION_REASON"`.
- `trap_statement`: the question. True or false ends with "True or false?". Assertion and reason is written "Assertion (A): … Reason (R): …".
- `correct_answer`: the full right answer. For true or false, `"True"` or `"False"`.
- `wrong_options`: 2 or 3, or one for true or false. Leave it out for assertion and reason.
- `option_text`: the right answer as a short option, when `correct_answer` is longer than the wrong options.
- `correct_option`: only for assertion and reason:
  A = both true, R explains A. B = both true, R does not explain A. C = A true, R false. D = A false, R true.
- `five_second_fix`: why, in one or two sentences.
- `kw_refs`, `visual_ref`.

**Good wrong options** are things a student really mixes up, from the same family as the answer, and about the same length. No "all of these", no jokes, none that is also right.

**`picture_id_drills[]`**: `visual_ref` (a `PIC` id, each used once), `spot_cue` (what to look at), `answer`, `wrong_options`, `confuser_trap` (how to tell it from its neighbour). These wait until the picture is drawn. The site leaves them out until then.

**`exact_numbers_and_dates[]`**: `fact`, `exact_value`. A note goes in brackets at the end: "60 minutes a day (at least)".

**`mark_bleed_audit[]`**: `student_mistake`, `marks_lost` ("1M" or "0.5M to 1M"), `fix`.

**`ten_minute_revision_strip[]`**: lines like "Topic: first point | second point". The topic is 3 to 40 characters. The whole chapter must be here.

---

## 6. `papers.json`

One object: `meta` and `questions`. Write **28 to 32 questions**, spread over every topic:

| `type` | `marks` | How many |
|---|---|---|
| `mcq` | 1 | 10 |
| `assertion_reason` | 1 | 4 |
| `very_short` | 2 | 4 |
| `short` | 3 | 5 |
| `case` | 4 | 2 |
| `long` | 5 | 4 |

- `id`: `CH5_MCQ_01`, `CH5_AR_01`, `CH5_VSA_01`, `CH5_SA_01`, `CH5_CASE_01`, `CH5_LA_01`, with the unit number.
- `priority`: `P1` (most likely), `P2`, `P3`. `priority_reason`: one plain sentence.
- `options`: A to D for one-mark questions, otherwise `{}`. Spread the right letters.
- `correct_option`: the letter, otherwise `null`.
- `diagram_required`, `diagram_description`: what to draw, if a diagram earns marks.
- `answer.explanation`: for one-mark questions. Otherwise `""`.
- `answer.final_answer`: the full answer as a student writes it. `\n` starts a new line. `**Heading**` on its own line, then `1. ` or `- `.
- `answer.key_points`: what earns the marks, for example "Two functions: 2 marks". For one-mark questions `[]`.
- `source_basis`: `"Syllabus"`, `"NCERT"`, `"Reference Notes"`, or `"PYQ"` only with the paper in hand.
- `asked_in`: only for a `PYQ`: `"CBSE 2026"` or `"CBSE sample paper 2025-26"`. The student sees it beside the marks. Leave the field out of every other question.
- Do not repeat a question from `lesson.json` word for word.

---

## 7. A complete small example of `lesson.json`

This is a tiny chapter that opens on the site. It has one or two of everything. A real chapter has the numbers in section 4.

```json lesson
[
  {
    "schema_version": "3.1-pe",
    "meta": { "unit_id": "PE12-U05", "unit_title": "Sports and Nutrition", "cbse_weightage": "7 marks", "syllabus_year": "2026-27", "exam_priority": "HIGH_ROI" },
    "registries": {
      "keywords": [
        { "id": "KW01", "term": "Balanced Diet", "plain_meaning": "A diet that has every nutrient in the right amount for a person's age, sex and work.", "examiner_trigger": "all nutrients, right amount, age and work" },
        { "id": "KW02", "term": "Carbohydrates", "plain_meaning": "The body's main and quickest source of energy.", "examiner_trigger": "quick energy, rice and bread, 4 kcal in a gram" },
        { "id": "KW03", "term": "Proteins", "plain_meaning": "Nutrients that build and repair the body.", "examiner_trigger": "build and repair, pulses and eggs, amino acids" },
        { "id": "KW04", "term": "Fats", "plain_meaning": "Nutrients that store the most energy and keep the body warm.", "examiner_trigger": "stored energy, butter and nuts, 9 kcal in a gram" },
        { "id": "KW05", "term": "Body Mass Index", "plain_meaning": "A number that shows whether a person's weight suits their height.", "examiner_trigger": "weight and height, 18.5 to 24.9 is normal" }
      ],
      "formulas": [
        { "id": "F01", "name": "Body Mass Index", "expression": "$\\text{BMI} = \\frac{\\text{weight in kg}}{(\\text{height in m})^{2}}$", "variables": { "BMI": "Body Mass Index, in kg per square metre" }, "quick_example": "60 kg and 1.6 m tall: $\\frac{60}{1.6 \\times 1.6} = 23.4$ | 18.5 to 24.9 is a normal weight" }
      ],
      "visuals": [
        {
          "id": "VIS01", "component": "matrix_grid", "title": "The three macro nutrients", "exam_use": "CONCEPT_SCAN",
          "spec": {
            "mode": "CONTRAST_TABLE",
            "columns": ["Nutrient", "Main work", "Energy in 1 gram", "Sources"],
            "rows": [
              { "label": "Carbohydrates", "highlight": false, "cells": ["Quick energy", "4 kcal", "Rice, wheat, potato"] },
              { "label": "Proteins", "highlight": false, "cells": ["Building and repair", "4 kcal", "Pulses, milk, eggs"] },
              { "label": "Fats", "highlight": true, "cells": ["Stored energy and warmth", "9 kcal", "Butter, oils, nuts"] }
            ]
          }
        }
      ]
    },
    "picture_requests": [
      {
        "id": "PIC01", "title": "A balanced plate", "why_it_helps": "Shows the share of each food group at a glance, for “What is a balanced diet?”.",
        "shows": "A round plate seen from above, divided into parts for grains, pulses, vegetables and fruit, with a glass of milk beside it.",
        "labels": ["Grains", "Pulses", "Vegetables", "Fruit", "Milk"],
        "must_be_right": "Vegetables and fruit together fill about half of the plate.",
        "moves": "The parts fill one at a time, each with its label."
      }
    ]
  },
  {
    "page_plan": {
      "chapter_line": "Learn what each food does for a player, and when to eat it.",
      "level_promises": { "1": "Every nutrient and every rule of eating, one idea at a time.", "2": "Full answers written heading by heading.", "3": "The numbers and look-alikes that decide the last marks." },
      "pages": [
        { "id": "balanced", "stage": "Food basics", "title": "A balanced diet has everything, in the right amount", "sub": "Two ideas in one definition: all nutrients, right amount.", "card_refs": ["L1-C01"], "formula_refs": [], "picture_refs": ["PIC01"], "table_ref": null, "hack_ref": null, "template_ref": null, "activity_ref": null },
        { "id": "macro", "stage": "Food basics", "title": "Three nutrients the body needs in large amounts", "sub": "One gives quick energy, one builds, one stores.", "card_refs": ["L1-C02", "L1-C03", "L1-C04"], "formula_refs": [], "table_ref": "VIS01", "hack_ref": "H01", "template_ref": "L1-T01", "activity_ref": "MOMENTS" },
        { "id": "sources", "stage": "Food basics", "title": "Know the nutrient from the food", "sub": "Look at the plate and name what it gives most.", "card_refs": [], "formula_refs": [], "table_ref": "VIS01", "hack_ref": null, "template_ref": null, "activity_ref": "foods" },
        { "id": "weight", "stage": "Weight", "title": "A healthy weight depends on your height", "sub": "The same weight can be right for one person and too much for another.", "card_refs": ["L1-C05"], "formula_refs": ["F01"], "table_ref": null, "hack_ref": null, "template_ref": null, "activity_ref": "bmi" }
      ],
      "activities": [
        { "id": "foods", "type": "sort", "groups": ["Carbohydrates", "Proteins", "Fats"], "items": [
          { "text": "Rice", "group": "Carbohydrates" }, { "text": "Pulses", "group": "Proteins" }, { "text": "Butter", "group": "Fats" },
          { "text": "Potato", "group": "Carbohydrates" }, { "text": "Eggs", "group": "Proteins" }, { "text": "Cooking oil", "group": "Fats" }
        ] },
        { "id": "bmi", "type": "quiz", "questions": [
          { "question": "What do you need to know to find a person's BMI?", "answer": "Weight and height", "wrong_options": ["Weight and age", "Height and waist"], "why": "BMI is weight in kilograms divided by the square of height in metres." },
          { "question": "A student has a BMI of 22. Which group is that?", "answer": "Normal weight", "wrong_options": ["Underweight", "Overweight"], "why": "18.5 to 24.9 is a normal weight." }
        ] }
      ],
      "recap_heads": [ { "count": 2, "title": "Nutrients" }, { "count": 1, "title": "Weight" } ]
    },
    "level_1_weak": {
      "three_slot_cards": [
        { "id": "L1-C01", "board_heading": "Balanced diet", "plain_line": "A diet that has all the nutrients in the right amount for a person's age, sex and work.", "sport_example": "A kabaddi player eats rotis, pulses, vegetables, fruit and milk every day, and more on training days.", "kw_refs": ["KW01"], "visual_ref": "PIC01" },
        { "id": "L1-C02", "board_heading": "Carbohydrates", "plain_line": "They are the main source of energy. The body uses them first in quick, hard work.", "sport_example": "A sprinter eats rice and potatoes some hours before a race, to have energy ready.", "kw_refs": ["KW02"], "visual_ref": "VIS01" },
        { "id": "L1-C03", "board_heading": "Proteins", "plain_line": "They build the body and repair its tissues. They are made of amino acids.", "sport_example": "A weightlifter takes pulses, milk and eggs after training, so that the muscles can repair.", "kw_refs": ["KW03"], "visual_ref": "VIS01" },
        { "id": "L1-C04", "board_heading": "Fats", "plain_line": "They store energy, keep the body warm and carry vitamins A, D, E and K.", "sport_example": "A long-distance swimmer in cold water is kept warm by the layer under the skin.", "kw_refs": ["KW04"], "visual_ref": "VIS01" },
        { "id": "L1-C05", "board_heading": "Healthy weight", "plain_line": "A weight that suits a person's height and keeps the risk of illness low. BMI is one way to check it.", "sport_example": "Two players both weigh 70 kg. It suits the tall one, and is too much for the short one.", "kw_refs": ["KW05"], "visual_ref": null }
      ],
      "shortcut_hacks": [
        { "id": "H01", "title": "Go, grow, store", "rule": "Go: carbohydrates give quick energy. | Grow: proteins build and repair. | Store: fats keep energy for later.", "kw_refs": ["KW02", "KW03", "KW04"] }
      ],
      "copy_paste_templates": [
        { "id": "L1-T01", "title": "Any question on a nutrient", "formula_refs": [], "template_lines": ["1. Meaning: ___ is a nutrient that ___", "2. Functions: write two, each in a full sentence", "3. Sources: write three foods", "4. Example: how a player uses it"] }
      ]
    }
  },
  {
    "level_2_moderate_core": {
      "worked_numericals_and_fixtures": [
        {
          "id": "WN01", "marks": 2, "prompt": "Find the BMI of a player who weighs 60 kg and is 1.6 m tall. Which group does the player belong to?", "formula_refs": ["F01"], "visual_ref": null,
          "steps": [
            { "board_line": "$\\text{BMI} = \\frac{\\text{weight in kg}}{(\\text{height in m})^{2}}$", "step_mark": "0.5M", "move_trigger": "Write the formula first. It earns a mark even if the sum goes wrong.", "mark_bleed": "Leaving out the square on the height." },
            { "board_line": "$= \\frac{60}{1.6 \\times 1.6} = \\frac{60}{2.56} = 23.4$", "step_mark": "1M", "move_trigger": "Put in the values, with the height in metres.", "mark_bleed": "Using 160 cm in place of 1.6 m." },
            { "board_line": "It lies between 18.5 and 24.9, so the player has a normal weight.", "step_mark": "0.5M", "move_trigger": "The question asks for the group, so name it.", "mark_bleed": "None" }
          ]
        }
      ],
      "rubric_playbooks": [
        {
          "id": "RP01", "marks": 3, "question_trigger": "What is a balanced diet? Explain any two functions of proteins. (1 + 2 = 3)", "short_title": "Balanced diet, and what proteins do", "visual_ref": "VIS01",
          "mandatory_headings": [
            { "heading": "Balanced Diet", "marks_split": 1, "bullet_points": ["It is a diet that has all the nutrients in the right amount for a person's age, sex and work."], "kw_refs": ["KW01"] },
            { "heading": "Two Functions of Proteins", "marks_split": 2, "bullet_points": ["Growth: proteins build new tissue, so children and players need more of them.", "Repair: proteins mend muscle that is damaged in training."], "kw_refs": ["KW03"] }
          ]
        }
      ],
      "confusion_killers": [
        {
          "id": "CK01", "title": "Carbohydrates vs Fats", "visual_ref": "VIS01", "one_second_hook": "Carbohydrates give quick energy, 4 kcal in a gram; Fats store energy, 9 kcal in a gram.",
          "sort_items": [
            { "text": "Used first in a sprint", "belongs_to": "Carbohydrates" }, { "text": "Carry vitamins A, D, E and K", "belongs_to": "Fats" },
            { "text": "9 kcal in a gram", "belongs_to": "Fats" }, { "text": "Rice and wheat", "belongs_to": "Carbohydrates" }
          ]
        }
      ]
    }
  },
  {
    "level_2_moderate_case_studies": {
      "case_studies": [
        {
          "id": "CS01", "title": "Meena's food diary", "marks": 4, "visual_refs": ["VIS01"],
          "scenario": "Meena plays football for her school. She weighs 60 kg and is 1.6 m tall. To lose weight before the zonal match she stops eating rice and rotis, and has only salad. By the second half of each practice she feels weak. Her coach studies her food diary and asks her to bring back the food she has left out, and to add pulses and milk after training.",
          "sub_questions": [
            { "part": "i", "marks": 1, "question": "Which nutrient has Meena cut out of her diet?", "answer": "Carbohydrates", "wrong_options": ["Proteins", "Vitamins"], "why_in_one_line": "Rice and rotis are rich in carbohydrates, the main source of energy.", "kw_refs": ["KW02"], "or_choice": null },
            { "part": "ii", "marks": 1, "question": "What is Meena's BMI?", "answer": "23.4", "wrong_options": ["37.5", "26.6"], "why_in_one_line": "$\\frac{60}{1.6 \\times 1.6} = 23.4$.", "kw_refs": [], "or_choice": null },
            { "part": "iii", "marks": 1, "question": "Did she need to lose weight?", "answer": "No, her weight is normal", "wrong_options": ["Yes, she is overweight", "Yes, she is obese"], "why_in_one_line": "18.5 to 24.9 is a normal weight, and hers is 23.4.", "kw_refs": [], "or_choice": null },
            { "part": "iv", "marks": 1, "question": "Why does the coach add pulses and milk after training?", "answer": "They give proteins, which repair the muscles.", "option_text": "To repair the muscles", "wrong_options": ["To give quick energy", "To store fat for warmth"], "why_in_one_line": "Pulses and milk are rich in proteins, which build and repair.", "kw_refs": ["KW03"], "or_choice": { "question": "Name one more food rich in proteins.", "answer": "Eggs", "why_in_one_line": "Eggs, fish and soya are also rich in proteins." } }
          ]
        }
      ]
    }
  },
  {
    "level_3_topper": {
      "mcq_ar_landmines": [
        { "id": "LM01", "type": "MCQ", "trap_statement": "Which nutrient gives the most energy in one gram?", "correct_answer": "Fats", "wrong_options": ["Carbohydrates", "Proteins", "Vitamins"], "five_second_fix": "Fats give 9 kcal in a gram. Carbohydrates give energy faster, but only 4 kcal in a gram.", "kw_refs": ["KW04"], "visual_ref": "VIS01" },
        { "id": "LM02", "type": "TRUE_FALSE", "trap_statement": "Vitamins give energy to the body. True or false?", "correct_answer": "False", "wrong_options": ["True"], "five_second_fix": "Vitamins protect the body and help its work. They give no energy.", "kw_refs": [], "visual_ref": null },
        { "id": "LM03", "type": "ASSERTION_REASON", "trap_statement": "Assertion (A): Players need more proteins than people who sit all day. Reason (R): Proteins repair muscle that is damaged in training.", "correct_answer": "Both are true, and (R) explains (A).", "correct_option": "A", "five_second_fix": "Training damages muscle, and repair needs proteins. So R is the reason for A.", "kw_refs": ["KW03"], "visual_ref": null }
      ],
      "picture_id_drills": [
        { "id": "PID01", "visual_ref": "PIC01", "spot_cue": "A plate in parts, with a glass of milk beside it.", "answer": "Balanced diet", "wrong_options": ["Food intolerance", "Dieting"], "confuser_trap": "Every food group is there, so it is not a diet that leaves food out." }
      ],
      "exact_numbers_and_dates": [
        { "fact": "Energy in 1 gram of fat", "exact_value": "9 kcal" },
        { "fact": "Normal weight on the BMI scale", "exact_value": "18.5 to 24.9" }
      ],
      "mark_bleed_audit": [
        { "id": "MB01", "student_mistake": "Writing only “eating healthy food” for a balanced diet.", "marks_lost": "0.5M", "fix": "Write both halves: all the nutrients, in the right amount." }
      ],
      "ten_minute_revision_strip": [
        "Balanced diet: All nutrients, in the right amount | It changes with age, sex and work",
        "Macro nutrients: Carbohydrates for quick energy | Proteins to build and repair | Fats to store energy",
        "BMI: Weight in kg divided by height in metres squared | 18.5 to 24.9 is normal"
      ]
    }
  }
]
```

---

## 8. A small example of `papers.json`

```json papers
{
  "meta": { "subject": "Physical Education", "class": 12, "board": "CBSE", "chapter": "Sports and Nutrition", "total_questions": 5 },
  "questions": [
    {
      "id": "CH5_MCQ_01", "type": "mcq", "marks": 1, "priority": "P1", "priority_reason": "A basic fact behind many one-mark questions.",
      "question": "Which of these is a rich source of proteins?",
      "options": { "A": "Potato", "B": "Butter", "C": "Pulses", "D": "Sugar" }, "correct_option": "C",
      "diagram_required": false, "diagram_description": "",
      "answer": { "explanation": "Pulses are rich in proteins. Potato and sugar give carbohydrates, and butter gives fats.", "key_points": [], "final_answer": "Pulses" },
      "source_basis": "Syllabus"
    },
    {
      "id": "CH5_AR_01", "type": "assertion_reason", "marks": 1, "priority": "P2", "priority_reason": "Tests whether the student knows the reason, not only the fact.",
      "question": "Assertion (A): Fats are called the store of energy.\nReason (R): One gram of fat gives 9 kcal, more than any other nutrient.",
      "options": { "A": "Both A and R are true and R is the correct explanation of A.", "B": "Both A and R are true but R is not the correct explanation of A.", "C": "A is true but R is false.", "D": "A is false but R is true." }, "correct_option": "A",
      "diagram_required": false, "diagram_description": "",
      "answer": { "explanation": "Fat holds more energy in each gram than any other nutrient, so the body uses it to store energy.", "key_points": [], "final_answer": "Both A and R are true and R is the correct explanation of A." },
      "source_basis": "Syllabus"
    },
    {
      "id": "CH5_VSA_01", "type": "very_short", "marks": 2, "priority": "P1", "priority_reason": "A definition with an example is a common two-mark form.",
      "question": "What are macro nutrients? Name any two.",
      "options": {}, "correct_option": null, "diagram_required": false, "diagram_description": "",
      "answer": { "explanation": "", "key_points": ["Meaning: 1 mark", "Two names: ½ mark each"], "final_answer": "Macro nutrients are nutrients that the body needs in large amounts.\n**Examples:** carbohydrates and proteins." },
      "source_basis": "Syllabus"
    },
    {
      "id": "CH5_CASE_01", "type": "case", "marks": 4, "priority": "P1", "priority_reason": "Uses the same ideas in a real situation.",
      "question": "Arjun runs the 100 m. He eats fried food an hour before his race and feels heavy at the start.\n(i) Which nutrient is highest in fried food?\n(ii) Which nutrient should he eat for quick energy?\n(iii) Name one food that gives it.\n(iv) Which nutrient will repair his muscles after the race?",
      "options": {}, "correct_option": null, "diagram_required": false, "diagram_description": "",
      "answer": { "explanation": "", "key_points": ["One mark for each part"], "final_answer": "(i) Fats\n(ii) Carbohydrates\n(iii) Rice, bread or banana (any one)\n(iv) Proteins" },
      "source_basis": "Syllabus"
    },
    {
      "id": "CH5_SA_01", "type": "short", "marks": 3, "priority": "P1", "priority_reason": "Functions of nutrients suit a three-mark question.",
      "question": "Explain one function each of carbohydrates, proteins and fats, with a source of each.",
      "options": {}, "correct_option": null, "diagram_required": false, "diagram_description": "",
      "answer": { "explanation": "", "key_points": ["Function of each nutrient: ½ mark each", "Source of each nutrient: ½ mark each"], "final_answer": "1. **Carbohydrates** give the body quick energy. Sources: rice, wheat and potato.\n2. **Proteins** build the body and repair its tissues. Sources: pulses, milk and eggs.\n3. **Fats** store energy and keep the body warm. Sources: butter, oils and nuts." },
      "source_basis": "Syllabus"
    }
  ]
}
```

---

## 9. Checklist before you hand it over

Facts
1. Every number, date, list and test procedure was found in the textbook, not remembered.
2. Every sub-topic in section 2 is on a card, and in at least one question.
3. No past-paper year or `PYQ` label without the paper.
4. Nothing plainly wrong or out of date was copied from the textbook, and no question rests on it.

Marks
5. Headings, steps and case parts add up to the marks of their question.
6. The number of points matches the marks.

Links
7. Every id is in the right form and used once. Every ref names an id that exists.
8. Every card has one idea and is on exactly one page. Every formula and activity is on a page.
9. `recap_heads` counts add up to the number of revision lines.
10. Every table row has one cell fewer than there are columns.

Questions
11. Every question has one right answer only. Wrong options are believable, different and about as long.
12. No clue, example or sort item contains its own answer.
13. In `papers.json` the right letters are spread over A, B, C and D, and `total_questions` is the true count.

Words
14. Plain English a weak student can follow. No codes, no citation marks, no emoji, no all-capital labels.
15. Valid JSON: doubled backslashes, no comments, no trailing commas, no "…" in place of content.

---

## 10. After the files are saved

1. Save them as `lesson.json` and `papers.json` in the chapter's folder. The chapter opens as soon as `lesson.json` is not empty.
2. Run `npm run check:pe -- <chapter-id>`. "Fix" lines must be cleared. Give them back to the AI as they are. "Look" lines need a second reading.
3. Ask a Physical Education teacher to read the facts, the tables and the 5-mark answers. The checker can count marks. It cannot know whether a fact is true.
4. The pictures in `picture_requests` are then drawn for the site, and the picture questions appear with them.
