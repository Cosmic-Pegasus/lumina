import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Target, AlertTriangle, CheckSquare } from 'lucide-react';
import instructionsData from '../data/Boards/English/UnseenPassages/unseenpassageinstructions.json';
import EnglishMobileNav from '../components/EnglishV2/components/EnglishMobileNav';

const UnseenPassageInstructions = () => {
  const navigate = useNavigate();
  const { subjectId: paramSubjectId } = useParams();
  const subjectId = paramSubjectId || 'english';

  if (!instructionsData) {
    return (
      <div className="min-h-screen bg-[#131210] grid place-items-center text-[#ece7dd] text-sm">
        Loading instructions...
      </div>
    );
  }

  const {
    '15_minute_execution_algorithm': algorithm = [],
    question_type_attack_models = [],
    word_limit_discipline_system = {},
    panic_control_protocol = [],
    common_mark_losing_behaviours = [],
  } = instructionsData;

  return (
    <div className="min-h-screen bg-[#131210] text-[#ece7dd] font-sans pb-24 md:pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-6">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4 pb-5 pr-14 md:pr-16 border-b border-[#24201b]">
          <Link
            to={`/subjects/${subjectId}/dashboard`}
            className="inline-flex items-center gap-2 text-sm text-[#a69e90] hover:text-[#ece7dd] transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={1.6} />
            <span>English Hub</span>
          </Link>

          <button
            type="button"
            onClick={() => navigate(`/subjects/${subjectId}/unseen/passage/1`)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#ece7dd] text-[#131210] text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <span>Start Passage 1</span>
            <ArrowRight size={14} strokeWidth={1.8} />
          </button>
        </header>

        {/* Hero */}
        <section className="pt-8 pb-8 sm:pt-10 sm:pb-10 border-b border-[#24201b]">
          <p className="text-xs font-medium text-[#dfa44d] mb-2">
            Section A · Reading Comprehension · 22 Marks
          </p>
          <h1
            className="text-3xl sm:text-4xl font-normal text-[#ece7dd] tracking-tight mb-3"
            style={{ fontFamily: "'Lora', Georgia, serif" }}
          >
            Unseen Passage Strategy
          </h1>
          <p className="text-[#a69e90] text-sm sm:text-base max-w-2xl leading-relaxed">
            A calm 15-minute routine to read for clues, respect word limits, and avoid common comprehension traps
          </p>
        </section>

        <main className="py-8 space-y-12">
          {/* 1. 15-Minute Routine */}
          <section>
            <div className="flex items-center gap-2.5 mb-5">
              <Clock size={18} strokeWidth={1.6} className="text-[#dfa44d]" />
              <h2 className="text-lg font-medium text-[#ece7dd]">15-Minute Pacing Plan</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {algorithm.map((step, idx) => {
                const splitIdx = step.indexOf('):');
                const title = splitIdx > -1 ? step.slice(0, splitIdx + 1) : `Step ${idx + 1}`;
                const body = splitIdx > -1 ? step.slice(splitIdx + 2).trim() : step;
                return (
                  <div
                    key={idx}
                    className="bg-[#1a1815] border border-[#2a2620] rounded-xl p-5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#dfa44d]">{title}</span>
                      <span className="text-xs font-mono tabular-nums text-[#a69e90]">{idx + 1}</span>
                    </div>
                    <p className="text-sm text-[#a69e90] leading-relaxed">{body}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. Question Types */}
          <section>
            <div className="flex items-center gap-2.5 mb-5">
              <Target size={18} strokeWidth={1.6} className="text-[#dfa44d]" />
              <h2 className="text-lg font-medium text-[#ece7dd]">How to Answer Each Question Type</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {question_type_attack_models.map((model, idx) => (
                <div key={idx} className="bg-[#1a1815] border border-[#2a2620] rounded-xl p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#24201b]">
                    <h3 className="text-sm font-medium text-[#ece7dd] capitalize">
                      {model.question_type.replace(/_/g, ' ')}
                    </h3>
                    {model.recognition_signal && (
                      <span className="text-xs text-[#a69e90] truncate max-w-[180px]">
                        {model.recognition_signal}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5 text-sm">
                    <div>
                      <div className="text-xs font-medium text-[#4d9d6b] mb-1">Method</div>
                      <p className="text-[#ece7dd]/90 leading-relaxed">
                        {model.answer_construction_rule || model.context_scanning_rule}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#24201b]">
                      <div className="text-xs font-medium text-[#c95b54] mb-1">Common Trap</div>
                      <p className="text-[#a69e90] leading-relaxed">
                        {model.common_trap || 'Avoid copying long lines without answering the prompt'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Word Limits */}
          <section className="bg-[#1a1815] border border-[#2a2620] rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-medium text-[#ece7dd]">Word Limit Discipline</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#131210] border border-[#2a2620] rounded-lg p-4">
                <div className="text-xs text-[#dfa44d] font-medium mb-1">1-Mark Answer</div>
                <div className="text-xl text-[#ece7dd] font-mono tabular-nums mb-1">10–15 words</div>
                <p className="text-xs text-[#a69e90] leading-relaxed">
                  {word_limit_discipline_system['1_mark_answer_range']}
                </p>
              </div>
              <div className="bg-[#131210] border border-[#2a2620] rounded-lg p-4">
                <div className="text-xs text-[#dfa44d] font-medium mb-1">2-Mark Answer</div>
                <div className="text-xl text-[#ece7dd] font-mono tabular-nums mb-1">30–40 words</div>
                <p className="text-xs text-[#a69e90] leading-relaxed">
                  {word_limit_discipline_system['2_mark_answer_range']}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="border-l-2 border-[#2a2620] pl-4">
                <div className="text-xs font-medium text-[#a69e90] mb-1">Why concise answers score higher</div>
                <p className="text-sm text-[#ece7dd]/90 leading-relaxed">
                  {word_limit_discipline_system.why_excess_writing_loses_marks}
                </p>
              </div>
              <div className="border-l-2 border-[#dfa44d]/50 pl-4">
                <div className="text-xs font-medium text-[#dfa44d] mb-1">Model example</div>
                <p className="text-sm text-[#ece7dd] leading-relaxed" style={{ fontFamily: "'Lora', Georgia, serif" }}>
                  “{word_limit_discipline_system.tight_answer_example_model}”
                </p>
              </div>
            </div>
          </section>

          {/* 4. Staying Calm & Avoid List */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#1a1815] border border-[#2a2620] rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckSquare size={16} strokeWidth={1.6} className="text-[#4d9d6b]" />
                <h3 className="text-base font-medium text-[#ece7dd]">If You Feel Stuck</h3>
              </div>
              <ul className="space-y-3">
                {panic_control_protocol.map((protocol, idx) => (
                  <li key={idx} className="flex gap-3 items-start text-sm">
                    <span className="font-mono tabular-nums text-xs text-[#dfa44d] mt-0.5">{idx + 1}.</span>
                    <span className="text-[#a69e90] leading-relaxed">{protocol}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#1a1815] border border-[#2a2620] rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle size={16} strokeWidth={1.6} className="text-[#c95b54]" />
                <h3 className="text-base font-medium text-[#ece7dd]">Mark-Losing Habits</h3>
              </div>
              <ul className="space-y-2.5">
                {common_mark_losing_behaviours.map((behavior, idx) => (
                  <li key={idx} className="flex gap-3 items-start text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c95b54] mt-2 flex-shrink-0" />
                    <span className="text-[#a69e90] leading-relaxed">{behavior}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Bottom CTA */}
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate(`/subjects/${subjectId}/unseen/passage/1`)}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#ece7dd] text-[#131210] font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              <span>Start Timed Passage Practice</span>
              <ArrowRight size={16} strokeWidth={1.8} />
            </button>
          </div>
        </main>
      </div>

      <EnglishMobileNav />
    </div>
  );
};

export default UnseenPassageInstructions;
