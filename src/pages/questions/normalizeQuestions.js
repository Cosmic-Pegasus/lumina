// Normalizer & data helpers for Lumina Chapter Master Question Bank

export function cleanText(str) {
  if (!str) return '';
  return String(str)
    .replace(/\[span_\d+\]\((start|end)_span\)/g, '')
    .replace(/\[cite:\s*[\d,\s]+\]/g, '')
    .trim();
}

/**
 * Extracts the correct MCQ/AR option key ("A", "B", "C", or "D") from
 * `answer.final_result.latex` (e.g., `\boxed{\text{(B) } 1.6 \times 10^{-18}\text{ J}}`)
 * or fallback `correct_option` field.
 */
export function extractCorrectOptionKey(question) {
  if (!question) return null;
  if (question.correct_option) {
    return String(question.correct_option).trim().toUpperCase();
  }
  const latex = question.answer?.final_result?.latex || '';
  // Match patterns like \text{(B)}, (B), \textbf{B}, Option (B), etc.
  const m =
    latex.match(/\(\s*([A-D])\s*\)/i) ||
    latex.match(/\\text\{\s*\(?([A-D])\)?\s*\}/i) ||
    latex.match(/Option\s*\(?([A-D])\)?/i);
  return m ? m[1].toUpperCase() : null;
}

/**
 * Maps `student_tier` string to normalized tier key ('1' | '2' | '3') and badge metadata.
 */
export function getTierMeta(studentTier) {
  const raw = String(studentTier || 'Tier 1: Weak');
  if (/tier\s*1/i.test(raw)) {
    return {
      key: '1',
      label: 'Tier 1: Weak',
      shortLabel: 'Tier 1 (Pass 35+)',
      badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      dotClass: 'bg-emerald-500',
    };
  }
  if (/tier\s*2/i.test(raw)) {
    return {
      key: '2',
      label: 'Tier 2: Moderate',
      shortLabel: 'Tier 2 (Score 55+)',
      badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200',
      dotClass: 'bg-blue-500',
    };
  }
  return {
    key: '3',
    label: 'Tier 3: Strong',
    shortLabel: 'Tier 3 (Topper 70/70)',
    badgeClass: 'bg-purple-50 text-purple-700 border border-purple-200',
    dotClass: 'bg-purple-500',
  };
}

/**
 * Converts legacy Chapter 1 question bank objects (`chapter_assessment_bank` / `chapter_subjective_bank`)
 * into the canonical Lumina question schema so every chapter works seamlessly.
 */
function normalizeLegacyQuestion(q, idx, chapterName = 'Electric Charges and Fields') {
  const isSubjective = Boolean(q.marking_scheme_breakdown) || q.format === 'SUBJECTIVE';
  const options =
    !isSubjective && q.options && typeof q.options === 'object'
      ? Object.entries(q.options).map(([k, v]) => ({
          key: k.toUpperCase(),
          text: cleanText(String(v).replace(/\\\\/g, '\\')),
        }))
      : [];

  const totalMarks = isSubjective
    ? (q.marking_scheme_breakdown || []).reduce(
        (s, step) => s + (Number(step.allocated_marks) || 1),
        0
      ) || 3
    : 1;

  const examFormat = isSubjective
    ? totalMarks <= 2
      ? '2M_SA1'
      : totalMarks === 3
      ? '3M_SA2'
      : '5M_LA'
    : q.format === 'ASSERTION_REASON'
    ? '1M_AR'
    : '1M_MCQ';

  const tierStr =
    idx % 3 === 0
      ? 'Tier 1: Weak'
      : idx % 3 === 1
      ? 'Tier 2: Moderate'
      : 'Tier 3: Strong';

  const steps = isSubjective
    ? (q.marking_scheme_breakdown || []).map((s, sIdx) => ({
        step_no: sIdx + 1,
        linked_deriv_id: null,
        text: cleanText(String(s.step_description || '').replace(/\\\\/g, '\\')),
        equations: [],
      }))
    : [
        {
          step_no: 1,
          linked_deriv_id: null,
          text: cleanText(String(q.topper_execution_logic || '').replace(/\\\\/g, '\\')),
          equations: [],
        },
      ];

  const markingScheme = isSubjective
    ? (q.marking_scheme_breakdown || []).map((s, sIdx) => ({
        checkpoint: cleanText(String(s.step_description || '').replace(/\\\\/g, '\\')),
        marks: Number(s.allocated_marks) || 1,
        at_steps: [sIdx + 1],
      }))
    : [
        {
          checkpoint: `Apply ${q.typology_tag || 'concept'} and select Option (${String(
            q.correct_option || 'A'
          ).toUpperCase()})`,
          marks: 1.0,
          at_steps: [1],
        },
      ];

  const correctKey = q.correct_option ? String(q.correct_option).toUpperCase() : null;
  const correctOptObj = options.find((o) => o.key === correctKey);

  return {
    question_id: q.question_id || `Q_${String(idx + 1).padStart(2, '0')}`,
    chapter_id: 'CH_01',
    chapter: chapterName,
    title: cleanText(q.associated_trap_title || q.typology_tag || `Question ${idx + 1}`),
    student_tier: tierStr,
    priority: idx % 2 === 0 ? 'MUST_DO_PARETO' : 'HIGH',
    exam_format: examFormat,
    total_marks: totalMarks,
    section: totalMarks === 1 ? 'A' : totalMarks === 2 ? 'B' : totalMarks === 3 ? 'C' : 'E',
    source_citation: q.ncert_reference || 'CBSE Board Pattern',
    system_links: {
      topic_id: `TOPIC_0${(idx % 6) + 1}`,
      arch_qid: null,
      formula_ids: [],
      linked_deriv_ids: [],
      linked_graph_ids: [],
    },
    question_statement: {
      text: cleanText(String(q.stem_text || q.question_text || '').replace(/\\\\/g, '\\')),
      options,
      sub_parts: [],
    },
    trigger_clue: {
      phrase_in_question: cleanText(q.associated_trap_title || q.typology_tag || 'Key physics cue'),
      what_to_do_immediately: cleanText(
        String(q.topper_execution_logic || steps[0]?.text || '').replace(/\\\\/g, '\\')
      ),
    },
    trigger_keywords: [q.typology_tag, q.format].filter(Boolean),
    marking_scheme: markingScheme,
    answer: {
      setup: [],
      diagrams: [],
      steps,
      final_result: {
        latex: correctKey
          ? `\\boxed{\\text{(${correctKey}) } ${
              correctOptObj ? correctOptObj.text.replace(/^\$|\$$/g, '') : ''
            }}`
          : '\\boxed{\\text{See step-by-step marking breakdown above}}',
        condition: null,
      },
    },
    common_mistakes: (q.examiner_traps || []).map((t) => ({
      mistake: cleanText(String(t).replace(/\\\\/g, '\\')),
      marks_lost_at: 'step 1',
      correct_practice: 'Follow the CBSE step-marked breakdown carefully.',
    })),
    board_variations: [],
  };
}

export function normalizeQuestionsData(rawData) {
  if (!rawData) return [];

  let list = [];
  if (Array.isArray(rawData)) {
    // Check if legacy chapter_assessment_bank / chapter_subjective_bank
    if (
      rawData.some(
        (item) => item?.chapter_assessment_bank || item?.chapter_subjective_bank
      )
    ) {
      let legacyRaw = [];
      let chName = 'Electric Charges and Fields';
      rawData.forEach((item) => {
        if (item?.chapter_assessment_bank) {
          chName = item.chapter_assessment_bank.chapter_name || chName;
          legacyRaw.push(...(item.chapter_assessment_bank.questions || []));
        }
        if (item?.chapter_subjective_bank) {
          chName = item.chapter_subjective_bank.chapter_name || chName;
          legacyRaw.push(
            ...(item.chapter_subjective_bank.questions || []).map((q) => ({
              ...q,
              format: 'SUBJECTIVE',
            }))
          );
        }
      });
      return legacyRaw.map((q, idx) => normalizeLegacyQuestion(q, idx, chName));
    }

    // Canonical array of batches `[{ batch: {...}, questions: [...] }, ...]` or direct question array
    list = rawData.flatMap((item) => (item?.questions ? item.questions : item));
  } else if (typeof rawData === 'object') {
    list = rawData.questions || [];
  }

  return list.filter(Boolean).map((q, idx) => ({
    ...q,
    question_id: q.question_id || `Q_${String(idx + 1).padStart(2, '0')}`,
    title: cleanText(q.title || `Question ${idx + 1}`),
    source_citation: cleanText(q.source_citation || ''),
    question_statement: {
      text: cleanText(q.question_statement?.text || ''),
      options: Array.isArray(q.question_statement?.options)
        ? q.question_statement.options.map((opt) => ({
            key: String(opt.key || '').trim(),
            text: cleanText(opt.text || ''),
          }))
        : [],
      sub_parts: Array.isArray(q.question_statement?.sub_parts)
        ? q.question_statement.sub_parts.map((sp) => ({
            part_label: sp.part_label || '',
            text: cleanText(sp.text || ''),
            marks: sp.marks,
          }))
        : [],
    },
    trigger_clue: {
      phrase_in_question: cleanText(q.trigger_clue?.phrase_in_question || ''),
      what_to_do_immediately: cleanText(q.trigger_clue?.what_to_do_immediately || ''),
    },
    trigger_keywords: Array.isArray(q.trigger_keywords)
      ? q.trigger_keywords.map(cleanText).filter(Boolean)
      : [],
    marking_scheme: Array.isArray(q.marking_scheme) ? q.marking_scheme : [],
    answer: {
      setup: Array.isArray(q.answer?.setup) ? q.answer.setup.map(cleanText) : [],
      diagrams: Array.isArray(q.answer?.diagrams) ? q.answer.diagrams : [],
      steps: Array.isArray(q.answer?.steps)
        ? q.answer.steps.map((s) => ({
            ...s,
            text: cleanText(s.text || ''),
            equations: Array.isArray(s.equations) ? s.equations : [],
          }))
        : [],
      final_result: q.answer?.final_result || { latex: '', condition: null },
    },
    common_mistakes: Array.isArray(q.common_mistakes)
      ? q.common_mistakes.map((m) => ({
          mistake: cleanText(m.mistake || ''),
          marks_lost_at: cleanText(m.marks_lost_at || 'step 1'),
          correct_practice: cleanText(m.correct_practice || ''),
        }))
      : [],
    board_variations: Array.isArray(q.board_variations)
      ? q.board_variations.map((bv) => ({
          ...bv,
          what_if_twist: cleanText(bv.what_if_twist || ''),
          simple_explanation: cleanText(bv.simple_explanation || ''),
          equations: Array.isArray(bv.equations) ? bv.equations : [],
        }))
      : [],
  }));
}
