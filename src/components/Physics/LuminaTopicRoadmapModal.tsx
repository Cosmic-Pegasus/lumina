import React from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import {
  X,
  Star,
  CheckCircle2,
  Circle,
  Flame,
  ArrowRight,
  Layers,
  Sparkles
} from 'lucide-react';

interface LuminaTopicRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  topics: ChapterTopic[];
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
  completedTopics: string[];
  onToggleComplete: (topicId: string) => void;
  currentGoal?: 'pass' | 'boost' | 'topper';
}

export const LuminaTopicRoadmapModal: React.FC<LuminaTopicRoadmapModalProps> = ({
  isOpen,
  onClose,
  topics,
  activeTopicId,
  onSelectTopic,
  completedTopics,
  onToggleComplete,
  currentGoal = 'boost'
}) => {
  if (!isOpen) return null;

  // Weightage estimates based on chapter metadata
  const weightages: Record<string, string> = {
    TOPIC_01: '4.5%',
    TOPIC_02: '11.0%',
    TOPIC_03: '8.0%',
    TOPIC_04: '4.0%',
    TOPIC_05: '21.5%', // Dipole in field
    TOPIC_06: '6.5%',
    TOPIC_07: '22.5%', // Gauss flux
    TOPIC_08: '28.5%'  // Applications of Gauss
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md animate-fade-in"
      />

      {/* Popover / Modal Card */}
      <div className="relative w-full max-w-2xl max-h-[85vh] rounded-3xl border border-white/10 bg-[#11131A] shadow-[0_20px_60px_rgba(0,0,0,0.7)] flex flex-col overflow-hidden z-10 animate-scale-up">
        {/* Header */}
        <div className="p-6 border-b border-white/[0.08] flex items-center justify-between gap-4 bg-[#0D0F16]">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Layers className="h-5 w-5" />
            </span>
            <div>
              <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
                Chapter 01 Roadmap · All 8 Topics
              </span>
              <h3 className="font-serif text-2xl text-[#F4F4F6] font-normal">
                {currentGoal === 'pass' ? 'Pareto Pass Queue (3 Topics)' : 'Complete Chapter Syllabus'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#8E929F] hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Goal Indicator Strip */}
        {currentGoal === 'pass' && (
          <div className="px-6 py-2.5 bg-amber-500/[0.08] border-b border-amber-500/20 flex items-center justify-between text-xs font-mono text-amber-300">
            <div className="flex items-center gap-2">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>Priority Pass Queue: Topics 8 → 5 → 7 (Covers ~72.5% of exam marks)</span>
            </div>
          </div>
        )}

        {/* Scrollable Topics List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {topics.map((t, idx) => {
            const isActive = t.topic_id === activeTopicId;
            const isCompleted = completedTopics.includes(t.topic_id);
            const isMustDo = t.is_must_do_to_pass || ['TOPIC_08', 'TOPIC_05', 'TOPIC_07'].includes(t.topic_id);
            const weight = weightages[t.topic_id] || '8.0%';

            return (
              <div
                key={t.topic_id}
                className={`group rounded-2xl border transition-all duration-200 p-4 flex items-center justify-between gap-4 ${
                  isActive
                    ? 'border-amber-500/60 bg-[#161923] shadow-md shadow-amber-500/10'
                    : 'border-white/[0.07] bg-[#0B0D13] hover:border-white/[0.14] hover:bg-[#131620]'
                }`}
              >
                {/* Left: Checkbox + Topic Details */}
                <div
                  onClick={() => {
                    onSelectTopic(t.topic_id);
                    onClose();
                  }}
                  className="flex items-center gap-3.5 min-w-0 flex-1 cursor-pointer"
                >
                  {/* Topic Number Pill */}
                  <span
                    className={`h-7 w-7 rounded-lg text-xs font-mono font-bold flex items-center justify-center flex-shrink-0 transition-colors ${
                      isActive
                        ? 'bg-amber-500 text-black font-extrabold'
                        : 'bg-white/5 text-[#8E929F] border border-white/10 group-hover:text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-mono text-[11px] text-[#A1A1AA]">
                        {t.ncert_section || `§ 1.${idx + 1}`}
                      </span>

                      {isMustDo && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.2 font-mono text-[10px] font-bold text-amber-300">
                          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                          <span>Must-Do to Pass</span>
                        </span>
                      )}

                      <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded">
                        ★ {weight} Marks
                      </span>
                    </div>

                    <h4
                      className={`font-sans text-sm sm:text-base font-semibold leading-snug truncate ${
                        isActive ? 'text-amber-200' : 'text-[#F4F4F6]'
                      }`}
                    >
                      {t.topic_title}
                    </h4>
                  </div>
                </div>

                {/* Right: Completion Toggle */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleComplete(t.topic_id);
                  }}
                  className={`p-2 rounded-xl transition-all ${
                    isCompleted
                      ? 'text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20'
                      : 'text-[#8E929F] hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                  title={isCompleted ? 'Mark as Incomplete' : 'Mark as Complete'}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Circle className="h-5 w-5 stroke-[1.5]" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.06] bg-[#0D0F16] flex items-center justify-between text-xs font-mono text-[#8E929F]">
          <span>
            Completed: {completedTopics.length} of {topics.length}
          </span>
          <span className="text-amber-400">Tap any topic to study immediately →</span>
        </div>
      </div>
    </div>
  );
};

export default LuminaTopicRoadmapModal;
