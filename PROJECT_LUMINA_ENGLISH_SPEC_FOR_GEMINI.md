# Project Lumina (StudentAssist) — Master Briefing & Context Specification

> **Document Target:** LLM Context Injection (Gemini / AI Assistants)  
> **Repository:** `StudentAssist` (Internal Codename: `Lumina`)  
> **Domain:** CBSE Class 12 Board Examination Platform  
> **Primary Module in Focus:** **English Core (Subject Code: 301)**  
> **Gold Standards Included:** 
> - Literature: `thelastlesson.json` (Updated 5-Batch Multi-Card Standard)
> - Writing Skills: `letter_to_editor.json`, `job_application.json`, `notice.json`, `WritingSkillsInstructions.json`
> - Reading / Unseen Passages: `passage1.json`, `unseenpassageinstructions.json`

---

## 1. Executive Summary & Platform DNA

### 1.1 What is Project Lumina?
**Project Lumina (StudentAssist)** is an elite, high-performance web application engineered specifically for **CBSE Class 12 students**. Unlike conventional EdTech platforms that present dry, sterile bullet points or generic summaries, Lumina approaches board exam preparation through two radical design pillars:

1. **"Awwwards-Grade" Cinematic Aesthetics:**
   - Dark, immersive obsidian/stone visual palette (`#0c0a09` / `stone-950`).
   - Ambient glowing gradients, glassmorphic cards, and micro-interactions powered by **Framer Motion** and **Lenis** smooth scroll.
   - High typographical discipline (distinction between editorial serif for deep reading and ultra-clean sans-serif for UI metrics).
   - Clean LaTeX integration (`react-katex`) for scientific and mathematical fidelity.

2. **Examiner-Intent Psychology (The Core Differentiator):**
   - The platform does not just teach *content*; it reverse-engineers **how CBSE examiners award and deduct marks**.
   - Every module exposes:
     - **CBSE Official Marking Schemes (MS)** broken down into micro-rubrics (e.g., 0.5-mark step evaluations).
     - **Trap Zones & Distractor Mechanics:** Why plausible-sounding answers lose marks.
     - **Penalized Contrast Examples:** Showing a flawed student answer alongside a model answer with exact mark loss breakdowns.
     - **Board-Level Scoring Vocabulary:** High-yield academic terminology that triggers maximum marks in Content & Expression.

### 1.2 Technical Stack & Data Architecture
- **Frontend Core:** React 18.2, Vite, React Router DOM v6.
- **Styling & Motion:** Tailwind CSS, PostCSS, Framer Motion 12, Lenis Scroll.
- **Decoupled JSON Architecture:** The React frontend contains zero hardcoded academic content. All educational data is dynamically loaded from structured, schema-compliant JSON files located in `src/data/Boards/...`. The frontend components are high-fidelity, generic renderers (`EnglishProseRenderer`, `WritingSkillRenderer`, `UnseenPassageViewer`).

---

## 2. English Core (301) — Architectural Overview

The CBSE Class 12 English Core examination carries **80 Marks** divided across three sections:
- **Section A (Reading Skills):** 22 Marks (Passage 1: 12 Marks, Passage 2: 10 Marks).
- **Section B (Creative Writing Skills):** 18 Marks (Short Tasks: 4 Marks each; Long Tasks: 5 Marks each).
- **Section C (Literature & Supplementary Texts):** 40 Marks (Flamingo Prose & Poetry, Vistas).

Lumina has established exact gold-standard schemas for all three sections. Below is the forensic guide to each.

---

## 3. Literature Module: The 5-Batch Standard (`thelastlesson.json`)

The literature engine treats each chapter not as a summary, but as a multi-stage **Study Card System** broken into **5 distinct batch objects** in a JSON array. When loaded, `EnglishProseRenderer.jsx` merges these batches (`Object.assign({}, ...content)`).

### 3.1 Batch Breakdown & Schema Contracts

```
[Batch 1: foundation] ──► [Batch 2: character_sketches_panel] ──► [Batch 3: deep_dive] ──► [Batch 4 & 5: exam_prep]
```

#### Batch 1: `foundation`
Establishes the historical setting, syllabus currency, marks context, complete chapter narrative, and sourced vocabulary.
- `study_card_id`: Unique identifier (e.g., `"LUMINA-LIT-THE-LAST-LESSON-0001"`).
- `batch_number`: `1`, `total_batches`: `5`.
- `qa_status`: `"pending_review"` or `"verified"`.
- `foundation.at_a_glance`:
  - `chapter_title`, `author`, `author_context` (historical background, e.g. Franco-Prussian War 1870-1871).
  - `book` (`"Flamingo"` / `"Vistas"`), `genre` (`"prose"` / `"poem"`), `one_line_hook`.
- `foundation.syllabus_currency`: Status and verification note for the active academic cycle.
- `foundation.marks_context`:
  - `extract_total_marks`: `6` (1 mark per subquestion).
  - `short_answer_per_question_marks`: `2`.
  - `long_answer_per_question_marks`: `5`.
- `foundation.ultimate_summary`: Rich, multi-paragraph narrative detailing chronological progression, dramatic moments, and thematic conclusions.
- `foundation.vocabulary_list`: Array of `{ word, meaning, example_usage_from_text, source_tag: "SOURCED" }`.

#### Batch 2: `character_sketches_panel`
Deep psychological profiling of key figures and communal proxies.
- `character_sketches`: Array of objects:
  - `character_name`: Character title (e.g., `"M. Hamel (The Teacher)"`, `"Franz (The Student / Narrator)"`, `"The Village Elders (The Community Proxy)"`).
  - `full_sketch`: In-depth character analysis emphasizing emotional arc, internal conflict, and symbolism.
  - `trait_quote_matrix`: Array of:
    - `trait`: Psychological or behavioral attribute (e.g., `"Remorseful and Reflective"`, `"Observant and Sensitive"`).
    - `supporting_quote`: Verbatim quote from NCERT text.
    - `evaluator_note`: Explicit instruction on what the board evaluator rewards or penalizes.
    - `source_tag`: `"SOURCED"`.

#### Batch 3: `deep_dive`
Thematic breakdowns and board question hotspots.
- `core_themes`: Array of `{ theme_name, explanation, source_tag: "SOURCED" }` (e.g., Linguistic Chauvinism, Procrastination Psychology, War's Impact on Civilians, Collective Guilt).
- `question_hotspots`: Array of:
  - `chapter_section_reference`: Specific scene (e.g., `"Franz's journey to school and initial temptations"`, `"The metaphor of language as the 'key to their prison'"`).
  - `frequency_note`: Testing frequency (e.g., `"Highly tested in extract-based questions"`).
  - `why_this_is_tested`: Pedagogical reasoning and required keywords.
  - `source_tag`: `"SOURCED"`.
- `high_yield_priority`: Actionable bullet points defining what students *must* master to secure 95%+ (e.g., multi-layered assignment of blame, transformation dynamics).

#### Batches 4 & 5: `exam_prep`
Comprehensive board examination training:
- `pyq_typologies`:
  - `extract_based_traps`: Array of `{ typology_name, example_prompt, trap_description, source_tag }`.
  - `short_answer_value_points`: Array of `{ typology_name, example_prompt, required_value_points: [...], source_tag }` (Strictly mapping to the 2-mark formula: 2 distinct value points).
  - `long_answer_single_chapter`: `{ example_prompt, expected_structure, source_tag }`.
  - `cross_chapter_comparisons`: **Mandatory for Class 12 CBSE!** Evaluates inter-textual analysis (e.g., pairing *The Last Lesson* with *Lost Spring*, *The Rattrap*, or *Indigo*).
    - Contains: `paired_chapter`, `example_prompt`, `comparison_matrix` (dimensions comparing both texts), and `synthesis_for_full_marks`.
- `answer_writing_templates`: Precision templates for:
  - **1-Mark Questions:** 10-15 words. Formula: *Direct answer + specific textual detail*.
  - **2-Mark Questions:** 40-50 words. Formula: *Direct Answer + Value Point 1 + Value Point 2*.
  - **5-Mark Questions:** 120-150 words. Formula: *Thematic Introduction + Three Textual Proofs + Analytical Conclusion*. Includes `suggested_scoring_vocabulary` (e.g., `"linguistic chauvinism"`, `"cultural dispossession"`).
- `common_student_pitfalls`: Array of `{ pitfall, why_it_costs_marks, how_to_avoid }`.

---

## 4. Creative Writing Skills Module: The Section B Standard

Writing Skills files are stored in `src/data/Boards/English/WritingSkills/`.  
Rendered by `WritingSkillRenderer.jsx` and navigated via `WritingSkillsDashboard.jsx` & `WritingSkillsInstructions.jsx`.

### 4.1 Typologies & Mark Allotments (18 Marks Total)
1. **Short Tasks (4 Marks each | ~50 words):**
   - **Notice Writing** (`notice.json`) — Q3 (Choice: 1 of 2)
   - **Formal / Informal Invitations & Replies** (`formal_invitation.json`, `formal_reply.json`, `informal_invitation.json`) — Q4 (Choice: 1 of 2)
   - **4-Mark Rubric:** Format (1) + Content (2) + Accuracy (1).
2. **Long Tasks (5 Marks each | 120-150 words):**
   - **Letter to the Editor** (`letter_to_editor.json`) or **Job Application with Bio-Data** (`job_application.json`) — Q5 (Choice: 1 of 2)
   - **Article Writing** (`article.json`) or **Report Writing** (`report.json`) — Q6 (Choice: 1 of 2)
   - **5-Mark Rubric:** Format (1) + Organisation (1) + Content (2) + Accuracy (1).

### 4.2 Non-Negotiable CBSE Board Rules (Crucial for AI Generation)
- **Notice:** Mandatory outer box. Third-person only (NO "I", "we", "you"). Strict "W-family" details (What, When, Where, Whom).
- **Letter to the Editor:** Sign-off **MUST be strictly "Yours truly"** (CBSE 2025-26 official marking scheme). Do NOT ask the editor to solve the issue; ask to publish so concerned authorities take action. 3 paragraphs: (1) Reference via newspaper columns, (2) Causes/Effects/Data, (3) Concrete remedies & appeal.
- **Job Application with Bio-Data:** Strictly **TWO separate parts**: (1) Formal 3-paragraph Cover Letter ending with `Encl: Bio-data` or `Enclosure: Bio-Data`, and (2) Separate `BIO-DATA` heading with personal details, tabular educational qualifications (Course, Board/Univ, Year, %), experience, skills, and 2 references.
- **Formal Invitation (Card format):** Single sentence, 3rd person ("cordially invite"), centered alignment, event date/time/venue, RSVP on bottom left. Inside a drawn box.

### 4.3 Writing Skill JSON Schema (`letter_to_editor.json` / `job_application.json` Standard)

```json
{
  "study_card_id": "LUMINA-STUDYCARD-SECTIONB-letter_to_editor-7734",
  "qa_status": "pending_review",
  "generation_notes": "Adheres to official 2025-26 MS...",
  "typology": "letter_to_editor",
  "task_slot": "long_task_1",
  "marks_allocated": 5,
  "rubric_composition": [
    { "component": "Format", "marks": 1 },
    { "component": "Organisation", "marks": 1 },
    { "component": "Content", "marks": 2 },
    { "component": "Accuracy", "marks": 1 }
  ],
  "word_limit": "120-150 words",
  "variation_notes": "Contextual notes on internal choice pairing",
  "scenario_prompt": "Realistic, contemporary CBSE board scenario",
  "structure_breakdown": {
    "format_requirements": [ "Sender's address", "Date", "Receiver's address", "Subject line", "Salutation", "Complimentary close", "Sender's name" ],
    "content_requirements": [ "Key bullet points required to be addressed" ],
    "organisation_guidance": "Paragraph-by-paragraph architectural model"
  },
  "tips_and_tricks": [ "High-yield scoring tips" ],
  "perfect_model_answer": "Complete, impeccably typeset full-marks answer with real-line breaks",
  "marks_breakdown_of_model_answer": [
    { "component": "Format", "marks_earned": 1, "why": "Detailed justification" },
    { "component": "Organisation", "marks_earned": 1, "why": "Detailed justification" },
    { "component": "Content", "marks_earned": 2, "why": "Detailed justification" },
    { "component": "Accuracy", "marks_earned": 1, "why": "Detailed justification" }
  ],
  "primary_loss_point": {
    "mistake_category": "Organisation/Structural Error",
    "description": "Analysis of the most common student failure mode",
    "penalized_contrast_example": "Flawed student submission demonstrating the error",
    "marks_lost_breakdown": [ "-1 Format: ...", "-1 Organisation: ...", "-1 Content: ..." ],
    "estimated_score_if_submitted": "2/5"
  },
  "additional_common_mistakes": [
    { "mistake_category": "Tone/Format Error", "description": "...", "how_to_avoid": "..." }
  ],
  "self_check_before_submitting": [ "Checklist questions" ]
}
```

---

## 5. Reading Comprehension Module: The Section A Standard

Stored in `src/data/Boards/English/UnseenPassages/`.  
Rendered by `UnseenPassageViewer.jsx` (Dual Mode: Practice / Breakdown) and instructed by `UnseenPassageInstructions.jsx`.

### 5.1 Architecture: Discursive vs. Case-Based
- **Passage 1: Discursive / Factual (12 Marks | ~400-500 words):** Complex prose, philosophical or socio-technological themes (e.g. AI cognition, environmental ethics). Mix of 1M and 2M questions.
- **Passage 2: Case-Based / Factual with Visual/Statistical Data (10 Marks):** Incorporates charts/tables/graphs. Focuses on data synthesis, comparisons, and trend extraction.
- **Total Section A:** 22 Marks.

### 5.2 The 15-Minute Execution Algorithm
1. **0:00 - 0:30:** Read the questions first (scan keywords).
2. **0:30 - 5:30:** Skim passage; apply **Margin Mapping** (2-word tags per paragraph).
3. **5:30 - 10:00:** Attack direct factual questions.
4. **10:00 - 12:30:** Tackle 2-mark inference questions (*Statement + Because + Textual Reference*).
5. **12:30 - 14:00:** Vocabulary in context & MCQs (elimination strategy).
6. **14:00 - 15:00:** Sanity check (word counts, quotation marks on quotes, distinct points).

### 5.3 Unseen Passage JSON Schema (`passage1.json` Standard)

```json
[
  {
    "mode": "generation",
    "passage_id": "LUMINA-PRACTICE-P1-0001",
    "qa_status": "pending_review",
    "generation_notes": "Calibrated against official marking scheme conventions...",
    "passage_type": "discursive_12m",
    "title": "Generative AI & The Future of Human Cognition",
    "total_word_count": 427,
    "passage_meta": {
      "recommended_time_mins": 25,
      "reading_strategy": "Paragraph-Mapping",
      "core_theme": "Core thematic focus of the passage"
    },
    "paragraphs": [
      {
        "p_num": 1,
        "text": "Full paragraph text...",
        "word_count": 65,
        "margin_map_2_word": "AI Integration"
      }
    ],
    "visual_data": null,
    "extracted_vocabulary": [
      {
        "word": "ubiquitous",
        "paragraph_ref": 1,
        "contextual_meaning": "present, appearing, or found everywhere",
        "synonym": "omnipresent",
        "antonym": "rare"
      }
    ],
    "questions": [
      {
        "q_id": "Q1",
        "typology": "direct_fact",
        "trap_mechanism": "None / Distractor description",
        "marks": 1,
        "format": "short_answer_1m",
        "question_text": "Prompt text referencing specific paragraph...",
        "options": null,
        "correct_option_label": null,
        "correct_answer": "Model expected answer string...",
        "explanation": "Rationale based on text...",
        "marking_steps": [
          { "criterion": "Identifies first required facet", "marks": 0.5 },
          { "criterion": "Identifies second required facet", "marks": 0.5 }
        ],
        "paragraph_reference": 4
      }
    ]
  }
]
```

#### Question Typologies Supported in Lumina:
- `direct_fact`: Exact factual retrieval from text.
- `inference`: Requires deduction (*"What does phrase X imply?"*).
- `vocabulary_analogy` / `vocabulary_in_context`: Contextual meaning, antonym/synonym, or relationship mapping.
- `textual_evidence`: Direct quotation or proof from the text.
- `tone_purpose_functional`: Evaluates author's attitude or rhetorical intention.
- `data_interpretation`: (For Case-Based) Reading numerical percentages and trends from statistical contexts.

---

## 6. Directory Manifest & Mapping Reference

When generating or editing files, follow this strict file layout:

```
c:\StudentAssist-main\src\data\Boards\English\
├── Flamingo\
│   ├── Prose\
│   │   ├── thelastlesson.json      <── [GOLD STANDARD - 5 BATCHES]
│   │   ├── lostspring.json
│   │   ├── deepwater.json
│   │   ├── therattrap.json
│   │   ├── Indigo.json
│   │   ├── poetsandpancakes.json
│   │   ├── theinterview.json
│   │   └── goingplaces.json
│   └── Poems\
│       ├── mymotherat66.json
│       ├── keepingquiet.json
│       ├── athingofbeauty.json
│       ├── roadsidestand.json
│       └── auntjenifferstiger.json
├── Vistas\
│   ├── thethirdlevel.json
│   ├── thetigerking.json
│   ├── journeytotheendoftheearth.json
│   ├── theenemy.json
│   ├── onthefaceofi.json
│   └── memoriesofchilhood.json
├── WritingSkills\
│   ├── WritingSkillsInstructions.json <── [GUIDELINES & EXAMINER PSYCHOLOGY]
│   ├── letter_to_editor.json          <── [GOLD STANDARD - 5M LONG TASK]
│   ├── job_application.json           <── [GOLD STANDARD - 5M COVER + BIO-DATA]
│   ├── notice.json                    <── [GOLD STANDARD - 4M SHORT TASK]
│   ├── article.json
│   ├── report.json
│   ├── formal_invitation.json
│   ├── formal_reply.json
│   └── informal_invitation.json
└── UnseenPassages\
    ├── unseenpassageinstructions.json <── [ALGORITHM & ATTACK MODELS]
    ├── passage1.json                  <── [GOLD STANDARD - DISCURSIVE 12M]
    ├── passage2.json                  <── [CASE-BASED 10M]
    └── passage3.json ...
```

---

## 7. Working Instructions for Gemini / AI Assistants

When assisting in Project Lumina (especially when asked to generate new chapters, writing formats, or unseen passages):

1. **Strictly Abide by the JSON Schemas:**
   - Always output **100% syntactically valid JSON**.
   - Do **NOT** use markdown code blocks inside JSON string fields unless explicitly intended for rendering.
   - Do **NOT** leave placeholders like `// Add more here` or `...`. Every entry must be rich, exhaustive, and production-ready.

2. **Uphold Examiner-Intent Psychology:**
   - Never write simplistic "school summary" text.
   - Always explain *why* an examiner deducts marks (e.g., missing chronological consistency in bio-data, addressing the editor instead of authorities, failing to quote text in textual evidence questions).
   - In literature, always emphasize thematic terminology (`"linguistic chauvinism"`, `"cultural assimilation"`, `"generational entrapment"`, `"existential dread"`).

3. **Multi-Chapter Cross-Comparisons:**
   - Every literature chapter must include cross-chapter comparisons with at least 3 other prescribed texts (e.g. *Lost Spring*, *The Rattrap*, *Indigo*).
   - Must specify the comparison dimension, each chapter's dynamic, and the exact synthesis formula for full marks.

4. **Zero-Defect Formats:**
   - In Writing Skills: Ensure sender address, date, receiver designation, subject, salutation, 3-paragraph body, and exact sign-off ("Yours truly" for editors, "Yours faithfully" for job applications) are strictly enforced.

---

*(End of Master Specification — Use this document as the single source of truth for Project Lumina English Core)*
