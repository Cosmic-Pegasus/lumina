import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowUpRight,
  CheckCircle2,
  Flame,
  Sparkles,
  Lightbulb,
  BookOpen,
  PenTool,
  LineChart,
  Target,
  Sigma,
  Compass,
} from "lucide-react";
import { useLuminaSystem } from "../../context/LuminaSystemContext";
import {
  MathBlock,
  InlineMathText,
  RichMathText,
  ForeignKeyBadge,
} from "../shared/MathBlock";
import { SvgBlueprintCard } from "../shared/SvgBlueprintCard";

export function QuickPeekDrawer() {
  const {
    data,
    peekItem,
    closePeek,
    openPeek,
    navigateToFullStudio,
    completedDerivations,
    toggleDerivationDone,
    completedGraphs,
    toggleGraphDone,
    completedQuestions,
    toggleQuestionDone,
  } = useLuminaSystem();

  const lookups = data?.lookups || {};

  const resolvedItem = React.useMemo(() => {
    if (!peekItem || !peekItem.id) return null;
    const { type, id } = peekItem;
    if (type === "derivation") return lookups.derivationsById?.[id] || null;
    if (type === "graph") return lookups.graphsById?.[id] || null;
    if (type === "question") return lookups.questionsById?.[id] || null;
    if (type === "formula") return lookups.formulasById?.[id] || null;
    if (type === "topic") return lookups.topicsById?.[id] || null;
    if (type === "archetype") return lookups.archetypesById?.[id] || null;
    return null;
  }, [peekItem, lookups]);

  const renderDerivationPeek = (deriv) => {
    const isDone = completedDerivations.includes(deriv.derivation_id);
    const steps = deriv.step_by_step_cbse_osm_script || [];
    const diagrams = deriv.diagrams || [];

    return (
      <div className="space-y-4">
        {/* Meta & Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-md bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30 font-mono text-xs font-semibold">
              {deriv.total_marks || 3} Marks
            </span>
            {deriv.student_tier && (
              <span className="px-2 py-0.5 rounded-md bg-white/[0.06] text-[#d5dcd9] border border-white/10 font-mono text-xs">
                {deriv.student_tier}
              </span>
            )}
            {deriv.priority === "MUST_DO_PARETO" && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30 font-mono text-xs font-semibold">
                <Flame className="w-3 h-3 text-[#e6c17a]" />
                MUST-DO PARETO
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleDerivationDone(deriv.derivation_id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isDone
                ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5] shadow-xs"
                : "bg-white/[0.05] text-[#ecebe6] border-white/12 hover:bg-white/[0.1]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isDone ? "Practiced ✓" : "Mark Practiced"}</span>
          </button>
        </div>

        {/* 3-Step Memory Anchor */}
        {deriv.three_step_memory_anchor && (
          <div className="p-3.5 rounded-2xl bg-[#151b22] border border-[#a3bdea]/25 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#a3bdea]">
              <Sparkles className="w-3.5 h-3.5 text-[#a3bdea]" />
              3-Step Exam-Hall Memory Anchor
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#12161a] border border-white/[0.07]">
                <span className="font-mono font-bold text-[#a3bdea]">
                  1. START:{" "}
                </span>
                <InlineMathText
                  text={deriv.three_step_memory_anchor.step_1_start}
                />
              </div>
              <div className="p-2.5 rounded-xl bg-[#12161a] border border-white/[0.07]">
                <span className="font-mono font-bold text-[#a3bdea]">
                  2. PIVOT:{" "}
                </span>
                <InlineMathText
                  text={deriv.three_step_memory_anchor.step_2_key_substitution}
                />
              </div>
              <div className="p-2.5 rounded-xl bg-[#12161a] border border-white/[0.07]">
                <span className="font-mono font-bold text-[#a3bdea]">
                  3. LAND:{" "}
                </span>
                <InlineMathText
                  text={deriv.three_step_memory_anchor.step_3_final_landing}
                />
              </div>
            </div>
          </div>
        )}

        {/* Primary SVG Diagram */}
        {diagrams.map((diag, idx) => (
          <SvgBlueprintCard
            key={idx}
            diagram={diag}
            badgeLabel="Derivation Blueprint"
            compact
          />
        ))}

        {/* Step-by-Step Script */}
        {steps.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#889290]">
              Step-by-Step CBSE Marking Script ({steps.length} Steps)
            </h4>
            {steps.map((step) => (
              <div
                key={step.step_number}
                className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.08] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#ecebe6]">
                    Step {step.step_number}:{" "}
                    <InlineMathText text={step.step_title} />
                  </span>
                  {step.marks_allocated != null && (
                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#8fcab5]/12 text-[#8fcab5] border border-[#8fcab5]/25 shrink-0">
                      [{step.marks_allocated} Mark]
                    </span>
                  )}
                </div>
                {step.what_to_write && (
                  <p className="text-xs text-[#d5dcd9] leading-relaxed">
                    <InlineMathText text={step.what_to_write} />
                  </p>
                )}
                {step.key_equation && <MathBlock latex={step.key_equation} />}
              </div>
            ))}
          </div>
        )}

        {/* Final Boxed Result */}
        {(deriv.final_boxed_result?.equation || deriv.final_formula_latex) && (
          <div className="p-4 rounded-2xl bg-[#131d1a] border border-[#8fcab5]/40 space-y-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#8fcab5]">
              Final Boxed Result
            </div>
            <MathBlock
              latex={
                deriv.final_boxed_result?.equation || deriv.final_formula_latex
              }
            />
            {deriv.final_boxed_result?.physical_takeaway && (
              <p className="text-xs text-[#d5dcd9]">
                <InlineMathText
                  text={deriv.final_boxed_result.physical_takeaway}
                />
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderGraphPeek = (graph) => {
    const isDone = completedGraphs.includes(graph.graph_id);
    const mainDiagram = graph.diagrams?.[0];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {graph.student_tier && (
              <span className="px-2 py-0.5 rounded-md bg-[#c4b5fd]/15 text-[#c4b5fd] border border-[#c4b5fd]/30 font-mono text-xs font-semibold">
                {graph.student_tier}
              </span>
            )}
            {graph.priority === "MUST_DO_PARETO" && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30 font-mono text-xs font-semibold">
                <Flame className="w-3 h-3 text-[#e6c17a]" />
                MUST-DO PARETO
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleGraphDone(graph.graph_id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isDone
                ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5]"
                : "bg-white/[0.05] text-[#ecebe6] border-white/12 hover:bg-white/[0.1]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isDone ? "Mastered ✓" : "Mark Graph Mastered"}</span>
          </button>
        </div>

        {mainDiagram && (
          <SvgBlueprintCard
            diagram={mainDiagram}
            badgeLabel="Board Graph Plot"
            compact
          />
        )}

        {(graph.governing_equations || graph.curve_shape_summary) && (
          <div className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.08] space-y-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#889290]">
              Governing Equations & Curve Geometry
            </div>
            {graph.governing_equations?.primary_equation && (
              <MathBlock latex={graph.governing_equations.primary_equation} />
            )}
            {(graph.governing_equations?.curve_shape_summary ||
              graph.curve_shape_summary) && (
              <p className="text-xs text-[#d5dcd9] leading-relaxed">
                <InlineMathText
                  text={
                    graph.governing_equations?.curve_shape_summary ||
                    graph.curve_shape_summary
                  }
                />
              </p>
            )}
          </div>
        )}

        {graph.slope_and_area_decoder && (
          <div className="grid grid-cols-1 gap-2.5">
            <div className="p-3 rounded-xl bg-[#151b22] border border-[#a3bdea]/25">
              <div className="text-[11px] font-mono font-bold uppercase text-[#a3bdea] mb-1">
                Slope (dy/dx) Decoder
              </div>
              <p className="text-xs text-[#d5dcd9]">
                <InlineMathText
                  text={graph.slope_and_area_decoder.slope?.physical_quantity}
                />
              </p>
              {graph.slope_and_area_decoder.slope?.formula && (
                <MathBlock
                  latex={graph.slope_and_area_decoder.slope.formula}
                />
              )}
            </div>
            <div className="p-3 rounded-xl bg-[#131d1a] border border-[#8fcab5]/25">
              <div className="text-[11px] font-mono font-bold uppercase text-[#8fcab5] mb-1">
                Area (∫ y dx) Decoder
              </div>
              <p className="text-xs text-[#d5dcd9]">
                <InlineMathText
                  text={
                    graph.slope_and_area_decoder.area_under_curve
                      ?.physical_quantity
                  }
                />
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderQuestionPeek = (q) => {
    const isDone = completedQuestions.includes(q.question_id);
    const steps = q.cbse_osm_step_by_step_solution || [];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 py-0.5 rounded bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30 font-mono text-xs font-semibold">
              {q.exam_format} • {q.total_marks}M
            </span>
            <span className="px-2 py-0.5 rounded bg-white/[0.06] text-[#d5dcd9] border border-white/10 text-xs">
              {q.source_citation}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleQuestionDone(q.question_id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isDone
                ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5]"
                : "bg-white/[0.05] text-[#ecebe6] border-white/12 hover:bg-white/[0.1]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isDone ? "Solved ✓" : "Mark Question Solved"}</span>
          </button>
        </div>

        {/* Question Statement */}
        <div className="p-4 rounded-2xl bg-[#161b21] border border-white/[0.08] space-y-3">
          <div className="text-sm text-[#ecebe6] leading-relaxed">
            <RichMathText text={q.question_statement?.text} />
          </div>
          {Array.isArray(q.question_statement?.options) &&
            q.question_statement.options.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {q.question_statement.options.map((opt) => (
                  <div
                    key={opt.key}
                    className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                      opt.key === q.question_statement.correct_option
                        ? "bg-[#8fcab5]/12 border-[#8fcab5]/40 text-[#ecebe6] font-medium"
                        : "bg-[#12161a] border-white/[0.07] text-[#d5dcd9]"
                    }`}
                  >
                    <span className="font-mono font-bold text-[#a3bdea]">
                      ({opt.key})
                    </span>
                    <div className="flex-1">
                      <InlineMathText text={opt.text} />
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>

        {/* 5-Second Trigger Clue */}
        {q.five_second_trigger_clue && (
          <div className="p-3.5 rounded-xl bg-[#1a1711] border border-[#e6c17a]/25 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#e6c17a]">
              <Lightbulb className="w-3.5 h-3.5 text-[#e6c17a]" />
              5-Second Trigger Clue
            </div>
            <p className="text-xs text-[#ecebe6]">
              <span className="font-semibold text-[#e6c17a]">
                Starting Formula:{" "}
              </span>
              <InlineMathText
                text={q.five_second_trigger_clue.starting_formula_to_pick}
              />
            </p>
            <p className="text-xs text-[#d5dcd9]">
              <InlineMathText
                text={q.five_second_trigger_clue.decoding_hack}
              />
            </p>
          </div>
        )}

        {/* Solution Steps */}
        {steps.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#889290]">
              CBSE Step-by-Step Solution
            </h4>
            {steps.map((s) => (
              <div
                key={s.step_number}
                className="p-3 rounded-xl bg-[#161b21] border border-white/[0.08] space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#ecebe6]">
                  <span>
                    Step {s.step_number}: <InlineMathText text={s.step_title} />
                  </span>
                  {s.marks_allocated != null && (
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#8fcab5]/12 text-[#8fcab5] border border-[#8fcab5]/25">
                      [{s.marks_allocated}M]
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#d5dcd9]">
                  <InlineMathText text={s.what_to_write} />
                </p>
                {s.key_equation && <MathBlock latex={s.key_equation} />}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderFormulaPeek = (form) => {
    const ex = form.three_line_worked_example;
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ForeignKeyBadge id={form.topic_id} onClick={openPeek} />
          <span className="text-xs text-[#b5bcba]">{form.topic_name}</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#161b21] border border-white/[0.08] space-y-3">
          <MathBlock latex={form.equation} />

          {Array.isArray(form.symbols_with_si_units) &&
            form.symbols_with_si_units.length > 0 && (
              <div className="pt-2 border-t border-white/[0.07]">
                <div className="text-[11px] font-mono font-bold uppercase text-[#889290] mb-1.5">
                  SI Symbol Legend
                </div>
                <ul className="space-y-1 text-xs text-[#d5dcd9]">
                  {form.symbols_with_si_units.map((sym, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-[#a3bdea]">•</span>
                      <InlineMathText text={sym} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>

        {form.when_to_use && (
          <div className="p-3.5 rounded-xl bg-[#151b22] border border-[#a3bdea]/25 text-xs space-y-1">
            <div className="font-mono font-bold uppercase text-[#a3bdea]">
              When to Use
            </div>
            <p className="text-[#d5dcd9] leading-relaxed">
              <InlineMathText text={form.when_to_use} />
            </p>
          </div>
        )}

        {form.sign_or_vector_rule && (
          <div className="p-3.5 rounded-xl bg-[#1a1711] border border-[#e6c17a]/25 text-xs space-y-1">
            <div className="font-mono font-bold uppercase text-[#e6c17a]">
              Sign & Vector Rule
            </div>
            <p className="text-[#ecebe6] leading-relaxed">
              <InlineMathText text={form.sign_or_vector_rule} />
            </p>
          </div>
        )}

        {ex && (
          <div className="p-4 rounded-2xl bg-[#14191e] border border-white/10 text-[#ecebe6] space-y-2 text-xs">
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#8fcab5]">
              3-Line Worked Example
            </div>
            <p>
              <span className="font-mono text-[#889290]">Q: </span>
              <InlineMathText text={ex.question} />
            </p>
            <p>
              <span className="font-mono text-[#8fcab5]">1. Given: </span>
              <InlineMathText text={ex.line_1_given} />
            </p>
            <p>
              <span className="font-mono text-[#a3bdea]">2. Sub: </span>
              <InlineMathText text={ex.line_2_substitute} />
            </p>
            <p className="font-semibold text-white">
              <span className="font-mono text-[#e6c17a]">3. Ans: </span>
              <InlineMathText text={ex.line_3_answer} />
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderTopicPeek = (topic) => {
    const l1 = topic.level_1_core_pass || {};
    const links = topic.system_links || {};

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-white/[0.06] text-[#d5dcd9] font-mono text-xs">
            NCERT {topic.ncert_section}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30 font-mono text-xs font-semibold">
            {topic.weightage_estimate}
          </span>
          {topic.priority === "MUST_DO_PARETO" && (
            <span className="px-2 py-0.5 rounded bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30 font-mono text-xs font-semibold">
              🔥 MUST-DO PARETO
            </span>
          )}
        </div>

        {(l1.plain_english_intuition || topic.ncert_summary) && (
          <div className="p-4 rounded-2xl bg-[#161b21] border border-white/[0.08] space-y-1.5">
            <div className="text-xs font-mono font-bold uppercase text-[#8fcab5]">
              Plain-English Intuition
            </div>
            <p className="text-xs sm:text-sm text-[#d5dcd9] leading-relaxed">
              <InlineMathText
                text={l1.plain_english_intuition || topic.ncert_summary}
              />
            </p>
          </div>
        )}

        {/* Linked Relational Entities */}
        <div className="p-3.5 rounded-xl bg-[#151a20] border border-white/[0.07] space-y-2.5">
          <div className="text-xs font-mono font-bold uppercase text-[#889290]">
            Connected Relational Foreign Keys
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(links.formula_ids || []).map((fid) => (
              <ForeignKeyBadge key={fid} id={fid} onClick={openPeek} />
            ))}
            {(links.linked_deriv_ids || []).map((did) => (
              <ForeignKeyBadge key={did} id={did} onClick={openPeek} />
            ))}
            {(links.linked_graph_ids || []).map((gid) => (
              <ForeignKeyBadge key={gid} id={gid} onClick={openPeek} />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderArchetypePeek = (arch) => {
    const matchedQuestions = (data?.questions || []).filter(
      (q) => q.system_links?.arch_qid === arch.arch_qid
    );

    return (
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-[#161b21] border border-white/[0.08] space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#889290]">
              Linked Topic:
            </span>
            {arch.topic_id && (
              <ForeignKeyBadge id={arch.topic_id} onClick={openPeek} />
            )}
          </div>
          <p className="text-sm font-semibold text-[#ecebe6]">
            <InlineMathText text={arch.archetype_name} />
          </p>
          {arch.formula_and_method_to_use_latex && (
            <MathBlock latex={arch.formula_and_method_to_use_latex} />
          )}
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-mono font-bold uppercase text-[#889290]">
            Questions Built on This Archetype ({matchedQuestions.length})
          </h4>
          {matchedQuestions.map((q) => (
            <div
              key={q.question_id}
              onClick={() => openPeek("question", q.question_id)}
              className="p-3 rounded-xl bg-[#161b21] hover:bg-[#1c232b] border border-white/[0.08] flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#eba198]">
                    {q.question_id}
                  </span>
                  <span className="text-xs font-semibold text-[#ecebe6] truncate">
                    <InlineMathText text={q.title} />
                  </span>
                </div>
                <p className="text-[11px] text-[#889290] mt-0.5">
                  {q.exam_format} ({q.total_marks}M) • {q.source_citation}
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#889290] shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const getHeaderMeta = () => {
    if (!peekItem || !resolvedItem) return { title: "", icon: null };
    const { type } = peekItem;
    if (type === "derivation")
      return {
        title: resolvedItem.title,
        icon: <PenTool className="w-4 h-4 text-indigo-600" />,
      };
    if (type === "graph")
      return {
        title: resolvedItem.title,
        icon: <LineChart className="w-4 h-4 text-purple-600" />,
      };
    if (type === "question")
      return {
        title: resolvedItem.title,
        icon: <Target className="w-4 h-4 text-rose-600" />,
      };
    if (type === "formula")
      return {
        title: resolvedItem.title,
        icon: <Sigma className="w-4 h-4 text-amber-600" />,
      };
    if (type === "topic")
      return {
        title: resolvedItem.topic_name,
        icon: <BookOpen className="w-4 h-4 text-emerald-600" />,
      };
    return {
      title: resolvedItem.archetype_name,
      icon: <Compass className="w-4 h-4 text-sky-600" />,
    };
  };

  const { title, icon } = getHeaderMeta();

  return (
    <AnimatePresence>
      {peekItem && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#0c0f12]/80 backdrop-blur-sm flex justify-end items-end sm:items-stretch"
          onClick={closePeek}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-[540px] h-[86vh] sm:h-full bg-[#12161a] text-[#ecebe6] rounded-t-3xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-white/10 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="px-4 py-3.5 bg-[#171d22] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-[#b5bcba] shrink-0">
                  {icon}
                </div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white/10 text-white border border-white/15 shrink-0">
                  {peekItem.id}
                </span>
                <h3 className="text-sm font-semibold text-[#ecebe6] truncate">
                  <InlineMathText text={title || peekItem.id} />
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateToFullStudio(peekItem)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/20 border border-white/20 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <span>Open in Full Studio</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closePeek}
                  className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#b5bcba] hover:text-white transition-colors cursor-pointer"
                  title="Close Peek Drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {!resolvedItem ? (
                <div className="p-8 rounded-2xl bg-[#161b21] border border-white/10 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#ecebe6]">
                    Entity <span className="font-mono text-[#a3bdea]">{peekItem.id}</span> not
                    found in active memory
                  </p>
                  <p className="text-xs text-[#b5bcba]">
                    Click &ldquo;Open in Full Studio&rdquo; to inspect the full
                    module.
                  </p>
                </div>
              ) : (
                <>
                  {peekItem.type === "derivation" &&
                    renderDerivationPeek(resolvedItem)}
                  {peekItem.type === "graph" && renderGraphPeek(resolvedItem)}
                  {peekItem.type === "question" &&
                    renderQuestionPeek(resolvedItem)}
                  {peekItem.type === "formula" &&
                    renderFormulaPeek(resolvedItem)}
                  {peekItem.type === "topic" && renderTopicPeek(resolvedItem)}
                  {peekItem.type === "archetype" &&
                    renderArchetypePeek(resolvedItem)}
                </>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default QuickPeekDrawer;
