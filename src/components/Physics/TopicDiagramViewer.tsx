import React, { useState } from 'react';
import { CHAPTER_1_SVGS } from '../../data/Boards/Physics/svgs/chapter1svgs';
import { DiagramGuide } from '../../utils/normalizeChapterData';
import RichPhysicsText from './RichPhysicsText';
import {
  AlertTriangle,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Image as ImageIcon,
  Compass
} from 'lucide-react';

interface TopicDiagramViewerProps {
  diagramGuide?: DiagramGuide;
  topicTitle?: string;
}

export const TopicDiagramViewer: React.FC<TopicDiagramViewerProps> = ({
  diagramGuide,
  topicTitle = 'Board Exam Diagram'
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!diagramGuide) return null;

  const svgContent = CHAPTER_1_SVGS[diagramGuide.diagram_id];

  return (
    <div className="my-6 rounded-2xl border border-white/10 bg-[#111827] p-4 sm:p-6 shadow-xl transition-all">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm sm:text-base font-semibold text-white tracking-tight">
                {diagramGuide.diagram_title || topicTitle}
              </h4>
            </div>
            {diagramGuide.ncert_figure_reference && (
              <span className="font-mono text-[11px] text-emerald-400/90 font-medium">
                {diagramGuide.ncert_figure_reference}
              </span>
            )}
          </div>
        </div>

        {svgContent && (
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1 text-xs font-mono text-slate-300 hover:border-white/25 hover:text-white transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Expand Diagram'}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Exit View</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Expand</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* SVG Container */}
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0F172A] p-2 sm:p-4">
        {svgContent ? (
          <div
            className="w-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[440px] [&>svg]:rounded-lg"
            dangerouslySetInnerHTML={{ __html: svgContent }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <ImageIcon className="h-10 w-10 text-slate-600 mb-2" />
            <p className="text-sm font-medium">Official CBSE Diagram</p>
            <span className="text-xs text-slate-500">{diagramGuide.ncert_figure_reference}</span>
          </div>
        )}
      </div>

      {/* What to Draw Guide */}
      {diagramGuide.what_to_draw && (
        <div className="mt-3.5 rounded-lg bg-slate-900/60 p-3 text-xs sm:text-sm text-slate-300 border border-white/5">
          <span className="font-semibold text-slate-200 mr-1.5">What to Draw:</span>
          <RichPhysicsText text={diagramGuide.what_to_draw} />
        </div>
      )}

      {/* High-Contrast Bottom Banners */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Amber Warning Box: Watch This Angle/Direction */}
        {diagramGuide.angle_or_direction_mistake_to_avoid && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 sm:p-4 text-xs sm:text-sm shadow-xs">
            <div className="flex items-center gap-2 mb-1.5 font-bold text-amber-300 tracking-wide text-xs uppercase">
              <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" />
              <span>Watch This Angle / Direction</span>
            </div>
            <div className="text-amber-100/90 leading-relaxed pl-6">
              <RichPhysicsText text={diagramGuide.angle_or_direction_mistake_to_avoid} />
            </div>
          </div>
        )}

        {/* Emerald Check Box: How Not to Lose 0.5 Marks */}
        {diagramGuide.how_not_to_lose_half_mark && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 sm:p-4 text-xs sm:text-sm shadow-xs">
            <div className="flex items-center gap-2 mb-1.5 font-bold text-emerald-300 tracking-wide text-xs uppercase">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              <span>How Not to Lose 0.5 Marks</span>
            </div>
            <div className="text-emerald-100/90 leading-relaxed pl-6">
              <RichPhysicsText text={diagramGuide.how_not_to_lose_half_mark} />
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Modal View */}
      {isFullscreen && svgContent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-5xl rounded-2xl border border-white/20 bg-slate-900 p-4 sm:p-6 shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {diagramGuide.diagram_title}
                </h3>
                <span className="text-xs font-mono text-emerald-400">
                  {diagramGuide.ncert_figure_reference}
                </span>
              </div>
              <button
                onClick={() => setIsFullscreen(false)}
                className="rounded-lg border border-white/10 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
              >
                Close View (ESC)
              </button>
            </div>
            <div
              className="w-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[70vh]"
              dangerouslySetInnerHTML={{ __html: svgContent }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TopicDiagramViewer;
