import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import { CHAPTER_1_SVGS } from '../../data/Boards/Physics/svgs/chapter1svgs';
import RichMathText from './RichMathText';
import {
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Maximize2,
  X,
  Compass,
  CheckSquare,
  Square,
  Sparkles,
  Eye
} from 'lucide-react';

interface L1Step1ConceptDiagramProps {
  topic: ChapterTopic;
}

export const L1Step1ConceptDiagram: React.FC<L1Step1ConceptDiagramProps> = ({ topic }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checkedAngleTrap, setCheckedAngleTrap] = useState(false);
  const [checkedHalfMarkCheck, setCheckedHalfMarkCheck] = useState(false);

  const l1 = topic.level_1_pass_guarantee;
  const guide = l1.diagram_guide;
  const svgContent = guide ? CHAPTER_1_SVGS[guide.diagram_id] : null;

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Topic Title in Instrument Serif */}
      <div className="border-b border-white/[0.06] pb-4">
        <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
          Step 1.1 · Visual Concept &amp; Core Intuition
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal leading-[1.15] tracking-tight">
          {topic.topic_title}
        </h2>
      </div>

      {/* Main Spacious Content Card */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* "In Simple Words" Section with Sentence-Splitting Point-Wise View */}
        <div>
          <div className="flex items-center gap-2 mb-4 text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
            <Lightbulb className="h-4 w-4 text-amber-400" />
            <span>In Simple Words (Core Intuition)</span>
          </div>

          <div className="rounded-xl border border-white/[0.05] bg-[#0B0D13] p-5 sm:p-6">
            <RichMathText
              text={l1.what_it_actually_means}
              asPoints={true}
              bulletColor="amber"
              className="space-y-3.5"
            />
          </div>
        </div>

        {/* Minimized SVG Diagram Trigger Card */}
        {guide && svgContent && (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-12 w-12 rounded-xl bg-[#0B0D13] border border-white/10 flex items-center justify-center text-amber-400 flex-shrink-0">
                <Compass className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
                  Examiner Figure · {guide.ncert_figure_reference || 'NCERT Diagram'}
                </span>
                <h4 className="text-sm sm:text-base font-semibold text-[#F4F4F6] truncate">
                  {guide.diagram_title}
                </h4>
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs sm:text-sm font-mono shadow-md shadow-amber-500/10 transition-all flex-shrink-0"
            >
              <Eye className="h-4 w-4" />
              <span>Inspect Full Diagram Modal</span>
            </button>
          </div>
        )}

        {/* Interactive Checklist Cards (Full Width & Spacious) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {/* Card 1: ⚠️ Angle / Direction Trap to Watch */}
          <div
            onClick={() => setCheckedAngleTrap(!checkedAngleTrap)}
            className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
              checkedAngleTrap
                ? 'border-amber-500/40 bg-amber-500/[0.08]'
                : 'border-rose-500/20 bg-rose-500/[0.04] hover:border-rose-500/40'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-rose-300">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span>Angle / Direction Trap</span>
                </span>
                <span className="text-xs font-mono text-[#8E929F]">
                  {checkedAngleTrap ? (
                    <span className="text-emerald-400 flex items-center gap-1 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Checked
                    </span>
                  ) : (
                    'Tap to verify'
                  )}
                </span>
              </div>

              <div className="text-[14px] sm:text-[15px] text-[#D4D4D8] leading-relaxed">
                <RichMathText
                  text={guide?.angle_or_direction_mistake_to_avoid || 'Watch vector directions carefully.'}
                  asPoints={true}
                  bulletColor="rose"
                />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center gap-2 text-xs font-mono text-[#8E929F]">
              {checkedAngleTrap ? (
                <CheckSquare className="h-4 w-4 text-emerald-400" />
              ) : (
                <Square className="h-4 w-4 text-white/30" />
              )}
              <span>I will watch for this angle trap in exam</span>
            </div>
          </div>

          {/* Card 2: ✅ Examiner's 0.5-Mark Diagram Check */}
          <div
            onClick={() => setCheckedHalfMarkCheck(!checkedHalfMarkCheck)}
            className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
              checkedHalfMarkCheck
                ? 'border-emerald-500/40 bg-emerald-500/[0.08]'
                : 'border-emerald-500/20 bg-emerald-500/[0.04] hover:border-emerald-500/40'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Examiner's 0.5-Mark Check</span>
                </span>
                <span className="text-xs font-mono text-[#8E929F]">
                  {checkedHalfMarkCheck ? (
                    <span className="text-emerald-400 flex items-center gap-1 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Checked
                    </span>
                  ) : (
                    'Tap to verify'
                  )}
                </span>
              </div>

              <div className="text-[14px] sm:text-[15px] text-[#D4D4D8] leading-relaxed">
                <RichMathText
                  text={guide?.how_not_to_lose_half_mark || 'Label all axes and outward normal arrows.'}
                  asPoints={true}
                  bulletColor="emerald"
                />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center gap-2 text-xs font-mono text-[#8E929F]">
              {checkedHalfMarkCheck ? (
                <CheckSquare className="h-4 w-4 text-emerald-400" />
              ) : (
                <Square className="h-4 w-4 text-white/30" />
              )}
              <span>0.5 Mark Checklist Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen / High-Res Diagram Modal */}
      {isModalOpen && guide && svgContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-fade-in">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          <div className="relative w-full max-w-4xl max-h-[90vh] rounded-3xl border border-white/10 bg-[#0B0D13] p-6 shadow-2xl flex flex-col z-10 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
                  {guide.ncert_figure_reference || 'NCERT Diagram'}
                </span>
                <h3 className="font-serif text-2xl text-[#F4F4F6] font-normal">
                  {guide.diagram_title}
                </h3>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-[#8E929F] hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal SVG Body */}
            <div className="flex-1 overflow-auto py-6 flex items-center justify-center bg-[#07090E] rounded-2xl my-4 p-4 border border-white/5">
              <div
                className="w-full flex items-center justify-center max-w-2xl text-center"
                dangerouslySetInnerHTML={{ __html: svgContent }}
              />
            </div>

            {/* Modal Footer Check Tips */}
            <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-[#8E929F]">
              <span className="text-emerald-400">
                ✓ Check outward normals and angle θ = 0° vs 90°
              </span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-1.5 rounded-lg border border-white/10 hover:border-white/20 text-white transition-colors"
              >
                Close Modal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default L1Step1ConceptDiagram;
