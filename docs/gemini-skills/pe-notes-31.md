<!-- pe-notes-31: paste the Description and the Instructions into the skill in Gemini. -->

## Description

Generate production-ready CBSE Class 12 Physical Education (Code 048, 2026-27 syllabus) chapter files for Vesper: lesson.json (schema_version 3.1-pe, 5-element JSON array across Batches 1 to 5), papers.json (29 board-style questions split across Batches 6A and 6B), and the 15-point Batch 7 audit plus teacher verification list. Works from the final locked Part 0 blueprint. Enforces plain daily English, grounded facts, KaTeX double-escaping, renderer-safe wording, anti-leak checks, strict ID and count bounds, page_plan mapping, contrast-table visuals, human picture_requests, and zero-truncation handoffs. Use when the user uploads a Part 0 PE blueprint or CBSE textbook chapter and asks for PE notes, lesson.json, papers.json, or says RUN BATCH 1 through BATCH 7 for Physical Education.

## Instructions

# pe-notes-31

Generate codebase-ready `lesson.json` (`schema_version: "3.1-pe"`) and `papers.json` files for any remaining CBSE Class 12 Physical Education (Code 048, 2026-27) unit (`PE12-U02`, `PE12-U04` through `PE12-U10`) for Vesper, validated against `npm run check:pe -- <chapter-id>`.

## When to Use

- The user uploads a locked Part 0 PE Blueprint and/or CBSE textbook chapter PDF and asks to generate `lesson.json`, `papers.json`, or PE notes for Vesper.
- The user says `RUN BATCH 1` through `RUN BATCH 5`, `RUN BATCH 6A`, `RUN BATCH 6B`, or `RUN BATCH 7` (or says `next`) for Physical Education.

## Before Batch 1

1. Read the uploaded Part 0 blueprint. If the file has more than one version of it, use the last one. Ignore the exporter's header, "Thinking steps", citation marks such as `[Unit_02.pdf]`, and backslashes added by the export.
2. Look at `UNRESOLVED_FLAGS` in the footer. If it is not `NONE`, list the open flags, ask the user to decide, and stop. Never choose for them.
3. Treat the footer IDs, card headings, pages, tables and pictures as locked. If the blueprint breaks a rule below, or a fact in it does not match the textbook, say so and wait. Never copy a mistake because it is locked.
4. The blueprint must list the memory aids, answer frames, exact numbers and common mistakes. If any list is missing, draft it from the locked facts, show it, and wait for a yes.

## Non-Negotiable Writing, Fact, and Renderer Rules

- **Grounded facts:** Every number, date, list, and test protocol comes from the uploaded CBSE textbook chapter, an uploaded CBSE sample paper or marking scheme, or a decision recorded in the blueprint's `RESOLVED_FLAGS`. If it is in none of them, omit it. Never write from memory.
- **Outdated or wrong textbook facts:** Leave them out, or date them ("In 2020 …", never "the next Olympics"). Never build a question on one.
- **Exact health wording:** "moderate-to-vigorous" is not "vigorous". An age range is not an "average age".
- **One spelling:** Spell each term one way in both files, as the textbook does. A second board spelling may appear once, in `plain_meaning`.
- **Past papers:** Label `PYQ` only when the question is in an uploaded paper. Its year goes in `asked_in` and nowhere else. Put real past questions in `papers.json`. `lesson.json` has no field for a year, so it uses fresh questions on the same points.
- **No source marks:** No citation marks, file names or page numbers anywhere in the JSON.
- **Plain student English:** Write short, single-idea sentences in everyday words. Use sentence case (no ALL CAPS except real acronyms like WHO, BMI, SAI; expand on first use). No emoji, no slang, no praise, no "the examiner wants you to". Handle weight, dieting, and periods plainly and kindly.
- **Zero internal codes in prose:** Never show `KW01`, `VIS01`, `PIC01`, or `RP01` inside any student-facing string. Keep IDs strictly inside `id` and `*_ref` fields.
- **Anti-leak rule:**
  - `keywords[].examiner_trigger` must NEVER contain `term`.
  - `three_slot_cards[].sport_example` must NEVER contain `board_heading`.
  - `confusion_killers[].sort_items[].text` must NEVER contain the `belongs_to` name.
- **Renderer-safe symbols:**
  - Put maths inside `$...$` in KaTeX with doubled backslashes in JSON (`"$\\frac{60}{1.6 \\times 1.6}$"`).
  - Use ` | ` (space, bar, space) for row breaks only in `formulas.expression`, `formulas.quick_example`, `shortcut_hacks.rule`, `worked_numericals_and_fixtures.steps[].board_line`, and `ten_minute_revision_strip[]`.
  - Never write a lone `N` or `k` in prose (write `newtons` or `$50\\ \\text{N}$`).
  - Never write `LH`, `UH`, `SQP`, `2M`, or `5M` in any prose/text field (write `luteinising hormone`, `2 marks`, `50 m`, etc.).
  - **Schema-only exception:** `step_mark` (`"0.5M"`, `"1M"`, `"1.5M"`) and `marks_lost` (`"1M"`, `"0.5M to 1M"`) require the exact `M` format. Keep it out of all other fields.
  - Use straight JSON quotes around keys/values and curly quotes “ ” inside sentences.
- **Strict valid JSON:** Output exactly one fenced `json` code block per batch (Batches 1 to 6B) with zero comments, zero trailing commas, and zero `"..."` placeholders. Never shorten a list because the reply is getting long.

## Strict Count and ID Bounds (`lesson.json`, `3.1-pe`)

Use two-digit IDs everywhere, never reuse an ID, and never create an orphan ref. Empty arrays are allowed only where `0` is listed.

| Array | Required Count | ID Format |
| --- | --- | --- |
| `keywords` | 24 to 36 | `KW01`.. |
| `formulas` | 0 if chapter has none | `F01`.. |
| `visuals` (tables only) | 3 to 6 | `VIS01`.. |
| `picture_requests` | 3 to 10 | `PIC01`.. |
| `three_slot_cards` | 14 to 36 (all sub-topics covered) | `L1-C01`.. |
| `shortcut_hacks` | 4 to 7 | `H01`.. |
| `copy_paste_templates` | 2 to 4 | `L1-T01`.. |
| `worked_numericals_and_fixtures` | 0 to 5 (sums and test scores only) | `WN01`.. |
| `rubric_playbooks` | 8 to 10 (about two 2-mark, four 3-mark, three 5-mark) | `RP01`.. |
| `confusion_killers` | 6 to 9 | `CK01`.. |
| `case_studies` | 3 to 4 | `CS01`.. |
| `mcq_ar_landmines` | 12 or 16 (3 or 4 Assertion-Reason) | `LM01`.. |
| `picture_id_drills` | 0 to 8 (each `PIC` used once) | `PID01`.. |
| `exact_numbers_and_dates` | 8 to 12 | none |
| `mark_bleed_audit` | 6 to 8 | `MB01`.. |
| `ten_minute_revision_strip` | 9 to 12 lines | none |

## 8-Step Anti-Truncation Execution Workflow

Execute **exactly ONE batch per response**, stop cleanly, print a compact handoff summary of completed IDs, and prompt the next batch command.

Assembly note: `lesson.json` is a 5-element JSON array `[batch1, batch2, batch3, batch4, batch5]`. `papers.json` is a single JSON object formed by merging `questions[]` from Batch 6A and Batch 6B. Save both in `src/content/physical-education/<chapter-id>/` and run `npm run check:pe -- <chapter-id>`.

### BATCH 1: `lesson.json` Element 1 (`meta`, `registries`, `picture_requests`)

Output one JSON object: `{ "schema_version": "3.1-pe", "meta": {...}, "registries": { "keywords": [...], "formulas": [...], "visuals": [...] }, "picture_requests": [...] }`.

- `meta`: `unit_id`, `unit_title`, `cbse_weightage` (e.g. `"7 marks"`), `syllabus_year` (`"2026-27"`), `exam_priority` (`"HIGH_ROI"`, `"MEDIUM"`, or `"LOW"`).
- `keywords[]`: `{ "id", "term", "plain_meaning", "examiner_trigger" }` (2 to 4 comma-separated clues; never include `term`).
- `formulas[]`: `{ "id", "name", "expression", "variables": {...}, "quick_example" }`.
- `visuals[]`: tables ONLY. `{ "id", "component": "matrix_grid", "title", "exam_use": "CONCEPT_SCAN", "spec": { "mode": "CONTRAST_TABLE", "columns": [...], "rows": [{ "label", "highlight", "cells": [...] }] } }`.
  - First column names the row label, so every row MUST have `cells.length === columns.length - 1`.
  - 2 to 4 columns after label, max 7 rows, under 15 words per cell, at most one `highlight: true` row, cells are short strings or booleans.
- `picture_requests[]`: `{ "id", "title", "why_it_helps", "shows", "labels": [...], "must_be_right", "moves" }`. One picture shows one condition, with the normal form beside it if that helps. Never output SVG, coordinates, or image URLs.

### BATCH 2: `lesson.json` Element 2 (`page_plan` + `level_1_weak`)

Output one JSON object: `{ "page_plan": {...}, "level_1_weak": { "three_slot_cards": [...], "shortcut_hacks": [...], "copy_paste_templates": [...] } }`.

- `page_plan`:
  - `chapter_line`: one sentence.
  - `level_promises`: `{ "1": "...", "2": "...", "3": "..." }`.
  - `pages[]` (10 to 20, simplest first): `{ "id", "stage", "title", "sub", "card_refs", "formula_refs", "picture_refs", "table_ref", "hack_ref", "template_ref", "activity_ref" }`.
    - `id`: a short unique lowercase word such as `kyphosis`, not `P06`.
    - `stage`: 3 to 5 groups, neighbouring pages share one. No "Stage 1:" in front, because the site adds the numbers.
    - `title`: states the idea, not a label ("Fats store the most energy", not "Fats"). `sub`: one short sentence.
    - `picture_refs`: the `PIC` IDs for this page, or `[]`. `table_ref`, `hack_ref`, `template_ref`, `activity_ref`: one ID or `null`.
    - Every card in `three_slot_cards` appears on **exactly one page** (1 to 4 per page, or `[]` for activity-only page). Every formula and every activity must appear on a page.
    - `"MOMENTS"` is a word, not an activity. Write `"activity_ref": "MOMENTS"` on a page with 3 or 4 single-idea cards, and the site makes the questions from each `sport_example`. Never list it in `activities[]` and never give it an ID such as `ACT03`.
  - `activities[]` (4 to 8, only these two types, some of each):
    - `sort`: `{ "id", "type": "sort", "groups": [2 to 4], "items": [{ "text", "group" }] }` (6 to 8 items).
    - `quiz`: `{ "id", "type": "quiz", "questions": [{ "question", "answer", "wrong_options": [2 or 3], "why" }] }` (2 to 4 questions).
  - `recap_heads[]`: `{ "count", "title" }`. Sum of `count` MUST match the line count of `ten_minute_revision_strip` in Batch 5.
- `three_slot_cards[]`: `{ "id", "board_heading", "plain_line", "sport_example", "kw_refs", "visual_ref" }`.
  - One idea per card. If the board can ask for two things separately, they are two cards: not "Kyphosis and lordosis", not five disorders on one card. Small details go in a table.
  - `board_heading` under 45 characters. `plain_line` is 1 to 3 sentences, under 55 words, that the student can write as the answer.
  - Put the **most important keyword LAST** in `kw_refs` (the site displays the last keyword's clues). It must be about this card: its clues are shown as "Words that earn the mark". Never end more than 3 cards with the same keyword.
  - Never name `board_heading` inside `sport_example`. `visual_ref` is a `VIS` ID, `PIC` ID, or `null`.
- `shortcut_hacks[]`: `{ "id", "title", "rule", "kw_refs" }` (use `H01`.. IDs; up to 4 short sentences or ` | ` rows; real memory aids only).
- `copy_paste_templates[]`: `{ "id", "title", "formula_refs", "template_lines" }` (4 to 6 lines starting `"1. "`, `"2. "`..., using `___` blanks).

### BATCH 3: `lesson.json` Element 3 (`level_2_moderate_core`)

Output one JSON object: `{ "level_2_moderate_core": { "worked_numericals_and_fixtures": [...], "rubric_playbooks": [...], "confusion_killers": [...] } }`.

- `worked_numericals_and_fixtures[]`: `{ "id", "marks", "prompt", "formula_refs", "visual_ref", "steps": [{ "board_line", "step_mark", "move_trigger", "mark_bleed" }] }`. `step_mark` (`"0.5M"`, `"1M"`, `"1.5M"`) sums strictly to `marks`; `mark_bleed` is `"None"` if none.
- `rubric_playbooks[]`: `{ "id", "marks", "question_trigger", "short_title", "visual_ref", "mandatory_headings": [{ "heading", "marks_split", "bullet_points", "kw_refs" }] }`.
  - End `question_trigger` with the mark split, e.g. `"(1 + 2 = 3)"`. Keep `short_title` under 45 chars.
  - `marks_split` numbers sum strictly to `marks`. Point count matches marks, and a question asking for three things is never worth 2 marks. Full sentences for "explain". State diagram requirement and labels when a diagram earns marks.
- `confusion_killers[]`: `{ "id", "title", "visual_ref", "one_second_hook", "sort_items": [{ "text", "belongs_to" }] }`.
  - `title` format: `"X vs Y"`. `one_second_hook` format: `"X is ...; Y is ..."` in title order with `; `.
  - 4 to 6 `sort_items`; `belongs_to` matches exact title spelling; `text` must never contain the name.

### BATCH 4: `lesson.json` Element 4 (`level_2_moderate_case_studies`)

Output one JSON object: `{ "level_2_moderate_case_studies": { "case_studies": [...] } }`.

- `case_studies[]` (3 to 4 cases, 4 marks each): `{ "id", "title", "marks": 4, "visual_refs", "scenario", "sub_questions": [...] }`.
- `scenario`: 50 to 90 words, realistic situation. At least 2 of the 4 parts must require reading the scenario.
- `sub_questions[]` (4 parts, `"i"` to `"iv"`, `marks: 1` each): `{ "part", "marks": 1, "question", "answer", "wrong_options": [2 or 3], "why_in_one_line", "kw_refs", "or_choice" }`. Add `"option_text"` when `answer` is a long sentence.
- Never use codes, or the blueprint's notes, inside `answer`.
- Include exactly one `or_choice` object (`{ "question", "answer", "why_in_one_line" }`) per case study; set `null` on the other three parts.

### BATCH 5: `lesson.json` Element 5 (`level_3_topper`) + Used-Stems Ledger

Output one JSON object: `{ "level_3_topper": { "mcq_ar_landmines": [...], "picture_id_drills": [...], "exact_numbers_and_dates": [...], "mark_bleed_audit": [...], "ten_minute_revision_strip": [...] } }`.

- `mcq_ar_landmines[]` (12 or 16 items; 3 or 4 `ASSERTION_REASON`):
  - `MCQ`: `id`, `type`, `trap_statement`, `correct_answer`, `wrong_options` (2 or 3), optional `option_text`, `five_second_fix`, `kw_refs`, `visual_ref`.
  - `TRUE_FALSE`: `trap_statement` ends with `"True or false?"`, `correct_answer` is `"True"` or `"False"`, `wrong_options` has 1 item (`["False"]` or `["True"]`).
  - `ASSERTION_REASON`: `trap_statement` is `"Assertion (A): <sentence> Reason (R): <sentence>"`, omit `wrong_options`, include both `correct_answer` (the full sentence) and `correct_option`: `"A"` both true and R explains A, `"B"` both true but R does not explain A, `"C"` A true and R false, `"D"` A false and R true.
  - Distractors must be plausible confusers of similar length; never use "All of the above", jokes, or dual-correct answers.
- `picture_id_drills[]` (0 to 8): `{ "id", "visual_ref": "PICXX", "spot_cue", "answer", "wrong_options": [2 or 3], "confuser_trap" }`. Each drill has its own `PIC` and one answer.
- `exact_numbers_and_dates[]` (8 to 12): `{ "fact", "exact_value" }` (notes in brackets at end).
- `mark_bleed_audit[]` (6 to 8): `{ "id", "student_mistake", "marks_lost", "fix" }`.
- `ten_minute_revision_strip[]` (9 to 12 strings): `"Topic: first point | second point"` (topic 3 to 40 chars; covers entire chapter; count MUST equal sum of `page_plan.recap_heads[].count`).
- **Mandatory Post-JSON Used-Stems Ledger:** Outside the JSON block, print a compact bullet list of all `case_studies` scenarios and `mcq_ar_landmines` / `rubric_playbooks` stems used in `lesson.json` so Batches 6A and 6B never repeat them word for word.

### BATCH 6A: `papers.json` Part 1 (Meta + 18 Questions: 10 MCQ, 4 A-R, 4 VSA)

Output one JSON object with `meta` and the first 18 items of `questions[]` (`total_questions: 29`, covering all chapter topics with zero word-for-word repeats from `lesson.json`):

- `meta`: `{ "subject": "Physical Education", "class": 12, "board": "CBSE", "chapter": "<Chapter Name>", "total_questions": 29 }`.
- Include 10 `mcq` (1 mark), 4 `assertion_reason` (1 mark), and 4 `very_short` (2 marks).
- IDs: `CH<unit_num>_MCQ_01`..`10`, `CH<unit_num>_AR_01`..`04`, `CH<unit_num>_VSA_01`..`04`.
- Balance `correct_option` evenly across `A`, `B`, `C`, and `D` across the 14 one-mark questions.
- Schema per question: `{ "id", "type", "marks", "priority": "P1|P2|P3", "priority_reason", "question", "options", "correct_option", "diagram_required", "diagram_description", "answer": { "explanation", "key_points", "final_answer" }, "source_basis" }`, plus `"asked_in"` only for a `PYQ`.
- For `assertion_reason`: `question` is `"Assertion (A): <sentence>\nReason (R): <sentence>"`, and `options` are always, in this order: A "Both A and R are true and R is the correct explanation of A.", B "Both A and R are true but R is not the correct explanation of A.", C "A is true but R is false.", D "A is false but R is true."
- For 1-mark questions: `options` has `A`..`D`, `correct_option` is `"A"`..`"D"`, `answer.explanation` is populated, `answer.key_points` is `[]`.
- For 2-mark questions: `options` is `{}`, `correct_option` is `null`, `answer.explanation` is `""`, `answer.key_points` lists mark split, `answer.final_answer` uses `\n`, `**Heading**`, and `1. ` / `- `.
- `source_basis`: `"Syllabus"`, `"NCERT"`, `"Reference Notes"`, or `"PYQ"` only if that paper was uploaded. A `PYQ` must also have `asked_in`, for example `"CBSE 2026"` or `"CBSE sample paper 2025-26"`. No other question has this field.

### BATCH 6B: `papers.json` Part 2 (11 Questions: 5 SA, 2 Case, 4 LA)

Output a JSON array of the remaining 11 question objects to append directly to `questions[]` from Batch 6A:

- 5 `short` (3 marks, `CH<unit_num>_SA_01`..`05`)
- 2 `case` (4 marks, `CH<unit_num>_CASE_01`..`02`, fresh scenarios not in `lesson.json`)
- 4 `long` (5 marks, `CH<unit_num>_LA_01`..`04`)
- Every question uses `options: {}`, `correct_option: null`, `answer.explanation: ""`, exact `key_points` summing to `marks`, and complete board-ready `final_answer` (including diagram callouts and labels whenever `diagram_required: true`).

### BATCH 7: 15-Point Audit and Teacher Verification List

Do not output new JSON unless patching a defect found during audit. Audit all 15 checks line by line:

1. Facts: every number, date, list, and test procedure came from the textbook, an uploaded CBSE paper, or `RESOLVED_FLAGS`.
2. Coverage: every sub-topic is on a `three_slot_card` and in at least one question.
3. Provenance: zero fabricated past-paper years or ungrounded `PYQ` labels; every `PYQ` has `asked_in`.
4. Mark sums: every heading split, worked step, case study, and `key_points` sums to question marks.
5. Point count: number of points matches marks on every answer.
6. IDs and refs: exact two-digit format, zero duplicates, zero orphan refs.
7. Page plan links: one idea per card; every card on exactly one page; every formula and activity on a page; `MOMENTS` is not in `activities[]`.
8. Recap sum: sum of `recap_heads[].count` equals `ten_minute_revision_strip.length`.
9. Table width: every `visuals[]` row has `cells.length === columns.length - 1`.
10. Distractors: one right answer only; plausible, distinct, length-matched wrong options.
11. Anti-leak: zero clues, `sport_example` lines, or `sort_items` contain their own answer.
12. `papers.json` balance: `A`/`B`/`C`/`D` spread evenly; `total_questions` equals actual length; zero word-for-word repeats from `lesson.json`.
13. Language and renderer safety: plain English, zero internal codes, zero citation marks, zero emoji/ALL CAPS, zero banned prose tokens (`N`/`k` alone, `LH`, `UH`, `SQP`, `2M`, `5M`).
14. JSON hygiene: valid JSON, doubled KaTeX backslashes, no comments, no trailing commas, no `"..."`.
15. Outdated facts: nothing plainly wrong or out of date was copied from the textbook, and no question rests on it.

Close Batch 7 with:

- Exact fixes applied (or `NONE`).
- **Teacher Fact-Check List:** every exact number, table, and 5-mark answer a Physical Education teacher should verify before publishing.
- Reminder command: `npm run check:pe -- <chapter-id>`.
