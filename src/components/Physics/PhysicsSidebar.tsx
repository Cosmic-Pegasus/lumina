import React from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import { StudentTargetMode } from './ActiveTopicCanvas';
import {
  Compass,
  BookOpen,
  ShieldCheck,
  Star,
  CheckCircle2,
  LineChart,
  FileQuestion,
  Flame,
  Award,
  Layers,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export type MainViewType = 'gameplan' | 'topic' | 'osm_rules';

interface PhysicsSidebarProps {
  topics: ChapterTopic[];
  activeView: MainViewType;
  activeTopicId: string;
  onSelectView: (view: MainViewType, topicId?: string) => void;
  targetMode: StudentTargetMode;
  completedTopics: string[];
  onOpenRegistry: (targetId?: string, tab?: 'all' | 'derivations' | 'graphs' | 'archetypes') => void;
}

export const PhysicsSidebar: React.FC<PhysicsSidebarProps> = ({
  topics,
  activeView,
  activeTopicId,
  onSelectView,
  targetMode,
  completedTopics,
  onOpenRegistry
}) => {
  const completedCount = completedTopics.length;
  const progressPercent = Math.round((completedCount / Math.max(1, topics.length)) * 100);

  // In Pass Guarantee mode (35+), highlight the 3 Pareto topics at the top
  const paretoTopicIds = ['TOPIC_05', 'TOPIC_07', 'TOPIC_08'];
  const paretoTopics = topics.filter((t) => paretoTopicIds.includes(t.topic_id));
  const otherTopics = topics.filter((t) => !paretoTopicIds.includes(t.topic_id));

  return (
    <aside
      aria-label="Chapter revision navigation"
      className="hidden lg:flex flex-col w-[280px] flex-shrink-0 sticky top-20 self-start h-[calc(100vh-5rem)] border-r border-white/10 bg-[#090D16]/95 backdrop-blur-md p-4 text-white overflow-hidden justify-between"
    >
      <div className="flex-1 overflow-y-auto pr-1 space-y-5 scrollbar-thin scrollbar-thumb-white/10">
        {/* 1. Top Main View Switcher */}
        <div className="space-y-1">
          <button
            onClick={() => onSelectView('gameplan')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeView === 'gameplan'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-xs'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Compass className="h-4 w-4 text-emerald-400" />
            <span className="truncate">Chapter Gameplan &amp; 72% Zone</span>
          </button>

          <button
            onClick={() => onSelectView('osm_rules')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeView === 'osm_rules'
                ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30 shadow-xs'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-purple-400" />
            <span className="truncate">OSM Exam Rules &amp; Spot Tips</span>
          </button>
        </div>

        {/* 2. Chapter Mastery Progress Card */}
        <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
            <span className="flex items-center gap-1 text-slate-300 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Mastery Progress
            </span>
            <span className="font-bold text-emerald-400">
              {completedCount} / {topics.length}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* 3. Topics Navigation List */}
        <div className="space-y-2">
          {/* Header */}
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Chapter Topics (1–8)
            </span>
            {targetMode === 'pass' && (
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.2 font-mono text-[9px] font-bold text-emerald-300">
                Pareto Priority
              </span>
            )}
          </div>

          {/* If Pass Guarantee mode: Render Pareto Group First */}
          {targetMode === 'pass' && (
            <div className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-2 space-y-1">
              <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] font-mono font-bold text-emerald-300">
                <Flame className="h-3 w-3 text-amber-400" />
                <span>72% Board Marks Zone</span>
              </div>

              {paretoTopics.map((topic) => {
                const isActive = activeView === 'topic' && activeTopicId === topic.topic_id;
                const isDone = completedTopics.includes(topic.topic_id);

                return (
                  <button
                    key={topic.topic_id}
                    onClick={() => onSelectView('topic', topic.topic_id)}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-all ${
                      isActive
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-white font-semibold'
                        : 'text-slate-300 hover:bg-emerald-500/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="font-mono text-[11px] text-emerald-400 font-bold block">
                          {topic.topic_id}
                        </span>
                        <span className="text-xs truncate block max-w-[170px]">
                          {topic.topic_title}
                        </span>
                      </div>
                    </div>
                    {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Standard Topic List */}
          <div className="space-y-1">
            {(targetMode === 'pass' ? otherTopics : topics).map((topic) => {
              const isActive = activeView === 'topic' && activeTopicId === topic.topic_id;
              const isDone = completedTopics.includes(topic.topic_id);

              return (
                <button
                  key={topic.topic_id}
                  onClick={() => onSelectView('topic', topic.topic_id)}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                    isActive
                      ? 'bg-cyan-500/15 border border-cyan-500/30 text-white font-semibold'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        isActive ? 'text-cyan-400' : 'text-slate-500'
                      }`}
                    >
                      {topic.topic_id.replace('TOPIC_', '')}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs truncate max-w-[150px] text-slate-200">
                          {topic.topic_title}
                        </span>
                        {topic.is_must_do_to_pass && targetMode !== 'pass' && (
                          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400 flex-shrink-0" />
                        )}
                      </div>
                      <span
                        className={`text-[9px] font-mono px-1 py-0.2 rounded inline-block ${
                          topic.board_exam_importance === 'Very High'
                            ? 'text-rose-400 bg-rose-500/10'
                            : topic.board_exam_importance === 'High'
                            ? 'text-sky-400 bg-sky-500/10'
                            : 'text-slate-500'
                        }`}
                      >
                        {topic.board_exam_importance}
                      </span>
                    </div>
                  </div>

                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600 opacity-0 group-hover:opacity-100" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Bottom Quick Registries Launcher */}
      <div className="pt-3 border-t border-white/10 space-y-1.5 flex-shrink-0">
        <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-slate-400 block px-1 mb-1">
          Quick-Reference Drawer
        </span>

        <button
          onClick={() => onOpenRegistry(undefined, 'derivations')}
          className="w-full flex items-center justify-between rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/20 transition-all font-mono"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5" />
            <span>7 Board Derivations</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold">DERIV</span>
        </button>

        <button
          onClick={() => onOpenRegistry(undefined, 'graphs')}
          className="w-full flex items-center justify-between rounded-lg bg-sky-500/10 border border-sky-500/20 px-2.5 py-1.5 text-xs text-sky-300 hover:bg-sky-500/20 transition-all font-mono"
        >
          <div className="flex items-center gap-2">
            <LineChart className="h-3.5 w-3.5" />
            <span>8 Physics Graphs</span>
          </div>
          <span className="text-[10px] text-sky-400 font-bold">GRAPH</span>
        </button>

        <button
          onClick={() => onOpenRegistry(undefined, 'archetypes')}
          className="w-full flex items-center justify-between rounded-lg bg-purple-500/10 border border-purple-500/20 px-2.5 py-1.5 text-xs text-purple-300 hover:bg-purple-500/20 transition-all font-mono"
        >
          <div className="flex items-center gap-2">
            <FileQuestion className="h-3.5 w-3.5" />
            <span>10 Question Archetypes</span>
          </div>
          <span className="text-[10px] text-purple-400 font-bold">ARCH</span>
        </button>
      </div>
    </aside>
  );
};

export default PhysicsSidebar;
