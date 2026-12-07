import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
    ArrowLeft,
    FileText,
    Target,
    CheckCircle,
    XCircle,
    Lightbulb,
    ClipboardCheck,
    BookOpen,
    AlertTriangle,
    Award,
    ChevronRight,
    Minus,
    LayoutList,
    Copy,
    Check
} from 'lucide-react';

import WritingV2Studio from '../components/WritingV2/WritingV2Studio';
import { isWritingV2Schema } from '../components/WritingV2/writingV2Utils';

/* ─── Skill file mapping ─── */
const SKILL_MAP = {
    notice:              () => import('../data/Boards/English/WritingSkills/notice.json'),
    invitations:         () => import('../data/Boards/English/WritingSkills/invitations.json'),
    reply:               () => import('../data/Boards/English/WritingSkills/reply.json'),
    letter_to_editor:    () => import('../data/Boards/English/WritingSkills/letter_to_editor.json'),
    job_application:     () => import('../data/Boards/English/WritingSkills/job_application.json'),
    article:             () => import('../data/Boards/English/WritingSkills/article.json'),
    report:              () => import('../data/Boards/English/WritingSkills/report.json'),
    // Legacy URL aliases
    formal_invitation:   () => import('../data/Boards/English/WritingSkills/invitations.json'),
    informal_invitation: () => import('../data/Boards/English/WritingSkills/invitations.json'),
    formal_reply:        () => import('../data/Boards/English/WritingSkills/reply.json'),
};

/* ─── Pretty titles ─── */
const SKILL_TITLES = {
    notice: 'Notice Writing',
    invitations: 'Invitations (Formal Card, Formal Letter, Informal Letter)',
    reply: 'Replies to Invitations (Acceptance & Refusal)',
    letter_to_editor: 'Letter to the Editor',
    job_application: 'Job Application with Bio-Data',
    article: 'Article Writing',
    report: 'Report Writing (Newspaper & School Magazine)',
    formal_invitation: 'Invitations (Formal Card, Formal Letter, Informal Letter)',
    informal_invitation: 'Invitations (Formal Card, Formal Letter, Informal Letter)',
    formal_reply: 'Replies to Invitations (Acceptance & Refusal)',
};

/* ─── Section IDs for nav ─── */
const SECTIONS = [
    { id: 'prompt',    label: 'Prompt' },
    { id: 'rubric',    label: 'Rubric' },
    { id: 'structure', label: 'Structure' },
    { id: 'answer',    label: 'Model Answer' },
    { id: 'penalty',   label: 'What NOT to Do' },
    { id: 'tips',      label: 'Tips' },
    { id: 'check',     label: 'Self-Check' },
    { id: 'skeleton',  label: 'Template' },
];

/* ─── Animated section wrapper ─── */
const Section = ({ id, children, className = '' }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-80px' });

    return (
        <motion.section
            id={id}
            ref={ref}
            initial={{ opacity: 0, y: 32 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={`writing-section ${className}`}
        >
            {children}
        </motion.section>
    );
};

/* ─── Section label ─── */
const SectionLabel = ({ icon: Icon, label, color = 'text-stone-500' }) => (
    <div className="flex items-center gap-2.5 mb-6">
        <Icon size={16} className={color} strokeWidth={2} />
        <span className={`text-[11px] font-bold uppercase tracking-[0.15em] ${color}`}>
            {label}
        </span>
    </div>
);

/* ─── Rubric component bar ─── */
const RubricItem = ({ component, marks, total, delay = 0 }) => {
    const segments = [];
    for (let i = 0; i < total; i++) {
        segments.push(
            <div
                key={i}
                className={`rubric-bar-segment ${i < marks ? 'earned' : 'empty'}`}
                style={{ flex: 1, transitionDelay: `${delay + i * 80}ms` }}
            />
        );
    }
    return (
        <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-stone-300 w-28 shrink-0">{component}</span>
            <div className="rubric-bar flex-1">{segments}</div>
            <span className="text-sm font-bold text-white w-8 text-right">{marks}</span>
        </div>
    );
};

/* ════════════════════════════════════════════════════════════════
   CBSE FORMAT & ALIGNMENT INTELLIGENCE RENDERERS
   ════════════════════════════════════════════════════════════════ */

// Helper to highlight [placeholder] tags in skeletons
const renderPlaceholderText = (text) => {
    if (!text) return null;
    const parts = text.split(/(\[.*?\])/g);
    return parts.map((part, i) =>
        part.startsWith('[') && part.endsWith(']') ? (
            <span key={i} className="placeholder">{part}</span>
        ) : (
            <span key={i}>{part}</span>
        )
    );
};

/* ─── Notice View (Mandatory CBSE Box + Centered Headers + Left Date/Sign-off) ─── */
const NoticeView = ({ text, isSkeleton, isPenalty }) => {
    const clean = text.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    const blocks = clean.split(/\n\s*\n/).filter(b => b.trim());

    // In formal Notice:
    // Block 0 = Header lines (Authority, NOTICE, Date, Heading)
    // Middle blocks = Body paragraph(s)
    // Last block = Sign-off lines (Signature, Name, Designation)
    const headerLines = blocks[0] ? blocks[0].split('\n').map(l => l.trim()).filter(Boolean) : [];
    const bodyBlocks = blocks.length > 2 ? blocks.slice(1, -1) : (blocks.length === 2 ? [blocks[1]] : []);
    const signOffLines = blocks.length > 2 
        ? blocks[blocks.length - 1].split('\n').map(l => l.trim()).filter(Boolean)
        : [];

    return (
        <div className={`relative transition-all rounded-xl ${
            isSkeleton
                ? 'border-2 border-dashed border-indigo-500/50 bg-stone-950/70 p-5 sm:p-8 text-stone-300 font-mono text-xs sm:text-sm space-y-3 shadow-inner'
                : isPenalty
                    ? 'border-2 border-red-400/40 rounded-lg p-5 sm:p-7 bg-red-50/20 text-stone-850 font-serif'
                    : 'border-2 border-stone-850 rounded-xl p-5 sm:p-8 bg-stone-50/60 shadow-md text-stone-900 font-serif'
        }`}>
            {/* Box Header Badge */}
            <div className="flex justify-end mb-2 select-none">
                <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border ${
                    isSkeleton
                        ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/25'
                        : isPenalty
                            ? 'text-red-500 bg-red-100 border-red-300'
                            : 'text-stone-700 bg-stone-200/90 border-stone-300'
                }`}>
                    {isSkeleton ? 'Mandatory Box — Draw with Pencil' : isPenalty ? 'Format Violation: Flawed Notice' : 'Mandatory Outer Box (Format: 1 Mark)'}
                </span>
            </div>

            {/* If penalty flawed notice, render line-by-line preserving exact errors */}
            {isPenalty ? (
                <div className="space-y-2 text-xs sm:text-sm leading-relaxed">
                    {clean.split('\n').map((l, idx) => (
                        <div key={idx}>{l || <div className="h-2" />}</div>
                    ))}
                </div>
            ) : (
                <>
                    {/* Headers Block */}
                    <div className="space-y-1.5 mb-4">
                        {headerLines.map((line, idx) => {
                            const trimmed = line.trim();
                            const isNoticeWord = trimmed.toUpperCase() === 'NOTICE';
                            const isDate = /^\[?date/i.test(trimmed) || /\b\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December|[A-Za-z]+)\s+\d{2,4}\b/i.test(trimmed);
                            
                            // 1. NOTICE line: Centered, Bold, Spaced
                            if (isNoticeWord) {
                                return (
                                    <div key={idx} className="text-center font-extrabold uppercase tracking-[0.25em] text-sm sm:text-base my-1.5 sm:my-2">
                                        {isSkeleton ? renderPlaceholderText(line) : line}
                                    </div>
                                );
                            }
                            
                            // 2. Date line: Left-aligned
                            if (isDate) {
                                return (
                                    <div key={idx} className={`text-left font-semibold text-xs sm:text-sm my-1 ${isSkeleton ? 'text-indigo-300' : 'text-stone-700'}`}>
                                        {isSkeleton ? renderPlaceholderText(line) : line}
                                    </div>
                                );
                            }

                            // 3. Top Line (Authority): Centered, Bold, Uppercase
                            if (idx === 0) {
                                return (
                                    <div key={idx} className="text-center font-bold uppercase tracking-wider text-xs sm:text-sm md:text-base">
                                        {isSkeleton ? renderPlaceholderText(line) : line}
                                    </div>
                                );
                            }

                            // 4. Heading/Title: Centered, Bold, Underlined
                            return (
                                <div key={idx} className="text-center font-bold uppercase tracking-wide text-xs sm:text-sm md:text-base my-2">
                                    <span className={isSkeleton ? "" : "underline decoration-1 underline-offset-4"}>
                                        {isSkeleton ? renderPlaceholderText(line) : line}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Body Paragraph(s) */}
                    <div className="space-y-3 my-4">
                        {bodyBlocks.map((b, bIdx) => (
                            <div key={bIdx} className={`text-left md:text-justify text-xs sm:text-sm leading-relaxed ${isSkeleton ? 'font-sans text-stone-300' : 'text-stone-850'}`}>
                                {isSkeleton ? renderPlaceholderText(b) : b}
                            </div>
                        ))}
                    </div>

                    {/* Sign-off Block: Left-aligned at the bottom */}
                    {signOffLines.length > 0 && (
                        <div className={`text-left text-xs sm:text-sm space-y-0.5 pt-3 border-t ${
                            isSkeleton ? 'border-white/10 text-stone-400 font-mono' : 'border-stone-200 text-stone-800'
                        }`}>
                            {signOffLines.map((line, idx) => (
                                <div key={idx} className={idx === 0 && !isSkeleton ? "italic text-stone-600 font-serif" : idx === 1 && !isSkeleton ? "font-bold text-stone-900" : ""}>
                                    {isSkeleton ? renderPlaceholderText(line) : line}
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

/* ─── Article View (Centered Title & By-line + Distinct Paragraphs) ─── */
const ArticleView = ({ text, isSkeleton, isPenalty }) => {
    const clean = text.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    const blocks = clean.split(/\n\s*\n/).filter(b => b.trim());
    if (blocks.length === 0) return null;

    // Block 0: Title and By-line
    const titleLines = blocks[0].split('\n').map(l => l.trim()).filter(Boolean);
    const title = titleLines[0] || '';
    const byline = titleLines.slice(1).join(' ');
    const paragraphs = blocks.slice(1);

    return (
        <div className={`space-y-4 ${isSkeleton ? 'font-sans text-xs sm:text-sm text-stone-300' : 'font-serif text-stone-850'}`}>
            {/* Title - Centered */}
            <div className="text-center pb-2">
                <h3 className={`font-bold font-serif text-base sm:text-lg md:text-xl leading-tight mb-1.5 ${isSkeleton ? 'text-white' : 'text-stone-900'}`}>
                    {isSkeleton ? renderPlaceholderText(title) : title}
                </h3>
                {byline && (
                    <div className={`text-xs sm:text-sm font-medium italic ${isSkeleton ? 'text-stone-400' : 'text-stone-600'}`}>
                        {isSkeleton ? renderPlaceholderText(byline) : byline}
                    </div>
                )}
            </div>

            {/* Paragraphs with clean spacing */}
            <div className="space-y-4 pt-1">
                {paragraphs.map((p, idx) => (
                    <p key={idx} className="text-left md:text-justify leading-relaxed text-xs sm:text-sm">
                        {isSkeleton ? renderPlaceholderText(p) : p}
                    </p>
                ))}
            </div>
        </div>
    );
};

/* ─── Report View (Centered Headline & By-line + Dateline Paragraphs) ─── */
const ReportView = ({ text, isSkeleton, isPenalty }) => {
    const clean = text.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    const blocks = clean.split(/\n\s*\n/).filter(b => b.trim());
    if (blocks.length === 0) return null;

    // Block 0: Headline and By-line
    const titleLines = blocks[0].split('\n').map(l => l.trim()).filter(Boolean);
    const headline = titleLines[0] || '';
    const byline = titleLines.slice(1).join(' ');
    const paragraphs = blocks.slice(1);

    return (
        <div className={`space-y-4 ${isSkeleton ? 'font-sans text-xs sm:text-sm text-stone-300' : 'font-serif text-stone-850'}`}>
            {/* Headline - Centered, Bold, Uppercase */}
            <div className="text-center pb-2">
                <h3 className={`font-bold uppercase tracking-wide text-sm sm:text-base md:text-lg leading-tight mb-1.5 ${isSkeleton ? 'text-white font-mono' : 'text-stone-900'}`}>
                    {isSkeleton ? renderPlaceholderText(headline) : headline}
                </h3>
                {byline && (
                    <div className={`text-xs sm:text-sm font-medium italic ${isSkeleton ? 'text-stone-400' : 'text-stone-600'}`}>
                        {isSkeleton ? renderPlaceholderText(byline) : byline}
                    </div>
                )}
            </div>

            {/* Paragraphs */}
            <div className="space-y-4 pt-1">
                {paragraphs.map((p, idx) => (
                    <p key={idx} className="text-left md:text-justify leading-relaxed text-xs sm:text-sm">
                        {isSkeleton ? renderPlaceholderText(p) : p}
                    </p>
                ))}
            </div>
        </div>
    );
};

/* ─── Formal Invitation Card View (Enclosed in Box + Centered Event Details + RSVP) ─── */
const FormalInvitationView = ({ text, isSkeleton, isPenalty }) => {
    const clean = text.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    const lines = clean.split('\n').map(l => l.trim());

    return (
        <div className={`relative rounded-xl p-6 sm:p-10 transition-all ${
            isSkeleton
                ? 'border-2 border-dashed border-indigo-500/50 bg-stone-950/70 text-stone-300 font-mono text-xs sm:text-sm space-y-3 shadow-inner'
                : 'border-2 border-stone-850 rounded-xl p-6 sm:p-10 bg-stone-50/70 shadow-md text-stone-900 font-serif space-y-3'
        }`}>
            <div className="flex justify-end mb-2 select-none">
                <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border ${
                    isSkeleton ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/25' : 'text-stone-700 bg-stone-200/90 border-stone-300'
                }`}>
                    Formal Card Format (Mandatory Box)
                </span>
            </div>

            <div className="space-y-2">
                {lines.map((line, idx) => {
                    if (!line) return <div key={idx} className="h-3" />;
                    const isRSVP = /^R\.?S\.?V\.?P/i.test(line) || /^Special Instructions/i.test(line);
                    const isCardHeader = idx <= 1 && line.toUpperCase() === line;

                    return (
                        <div
                            key={idx}
                            className={`${isRSVP ? 'text-left pt-2 font-semibold' : 'text-center'} ${
                                isCardHeader ? 'font-bold uppercase tracking-wider text-xs sm:text-sm' : 'text-xs sm:text-sm'
                            }`}
                        >
                            {isSkeleton ? renderPlaceholderText(line) : line}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* ─── Job Application View (Cover Letter + Divider + Centered Bio-Data) ─── */
const JobApplicationView = ({ text, isSkeleton, isPenalty }) => {
    const clean = text.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    let coverLetterText = clean;
    let bioDataText = '';

    if (clean.includes('---')) {
        const parts = clean.split('---');
        coverLetterText = parts[0];
        bioDataText = parts.slice(1).join('---');
    } else if (clean.includes('BIO-DATA')) {
        const index = clean.indexOf('BIO-DATA');
        coverLetterText = clean.substring(0, index);
        bioDataText = clean.substring(index);
    }

    return (
        <div className={`space-y-6 ${isSkeleton ? 'font-sans text-xs sm:text-sm text-stone-300' : 'font-serif text-stone-850'}`}>
            {/* Part 1: Cover Letter */}
            <div className="space-y-3">
                {coverLetterText.split(/\n\s*\n/).filter(b => b.trim()).map((block, bIdx) => (
                    <div key={bIdx} className="text-left leading-relaxed text-xs sm:text-sm">
                        {block.split('\n').map((line, lIdx) => {
                            const trimmed = line.trim();
                            const isSubject = /^subject:/i.test(trimmed);
                            const isSalutation = /^(dear|sir|madam)/i.test(trimmed);
                            return (
                                <div
                                    key={lIdx}
                                    className={`${isSubject ? 'font-bold underline decoration-1 underline-offset-2 my-1' : isSalutation ? 'font-semibold my-1' : ''}`}
                                >
                                    {isSkeleton ? renderPlaceholderText(line) : line}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* Part 2: Bio-Data Section */}
            {bioDataText && (
                <div className="pt-6 border-t-2 border-dashed border-stone-300 dark:border-white/10 space-y-4">
                    {/* Centered BIO-DATA Heading */}
                    <div className="text-center pb-2">
                        <span className={`inline-block px-4 py-1 rounded-lg font-extrabold uppercase tracking-[0.2em] text-xs sm:text-sm ${
                            isSkeleton
                                ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono'
                                : 'bg-stone-200 border border-stone-300 text-stone-900 font-sans'
                        }`}>
                            BIO-DATA
                        </span>
                    </div>

                    {/* Bio-data content blocks with key-value alignment */}
                    <div className="space-y-3">
                        {bioDataText.replace(/^[\s\n-]*BIO-DATA[\s\n]*/i, '').split(/\n\s*\n/).filter(b => b.trim()).map((block, bIdx) => (
                            <div key={bIdx} className="text-left text-xs sm:text-sm leading-relaxed">
                                {block.split('\n').map((line, lIdx) => {
                                    const trimmed = line.trim();
                                    const hasColon = trimmed.includes(':');
                                    return (
                                        <div key={lIdx} className="my-0.5">
                                            {isSkeleton ? renderPlaceholderText(line) : (
                                                hasColon ? (
                                                    (() => {
                                                        const colonIndex = trimmed.indexOf(':');
                                                        const label = trimmed.substring(0, colonIndex);
                                                        const val = trimmed.substring(colonIndex + 1);
                                                        return (
                                                            <span>
                                                                <strong className="font-semibold text-stone-900">{label}:</strong>
                                                                <span>{val}</span>
                                                            </span>
                                                        );
                                                    })()
                                                ) : (
                                                    <span>{line}</span>
                                                )
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

/* ─── Letter View (Letter to Editor, Formal Reply, Informal Invitation) ─── */
const LetterView = ({ text, isSkeleton, isPenalty }) => {
    const clean = text.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    const blocks = clean.split(/\n\s*\n/).filter(b => b.trim());

    return (
        <div className={`space-y-4 ${isSkeleton ? 'font-sans text-xs sm:text-sm text-stone-300' : 'font-serif text-stone-850'}`}>
            {blocks.map((block, bIdx) => (
                <div key={bIdx} className="text-left leading-relaxed text-xs sm:text-sm">
                    {block.split('\n').map((line, lIdx) => {
                        const trimmed = line.trim();
                        const isSubject = /^subject:/i.test(trimmed);
                        const isSalutation = /^(dear|sir|madam)/i.test(trimmed);
                        return (
                            <div
                                key={lIdx}
                                className={`${isSubject ? 'font-bold underline decoration-1 underline-offset-2 my-1' : isSalutation ? 'font-semibold my-1' : ''}`}
                            >
                                {isSkeleton ? renderPlaceholderText(line) : line}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
};

/* ─── Universal Writing Skill Content Dispatcher ─── */
const WritingSkillContent = ({ text, skillType, isSkeleton = false, isPenalty = false }) => {
    if (!text) return null;
    const type = (skillType || '').toLowerCase();

    // 1. Notice Writing
    if (type === 'notice' || (!isPenalty && text.toUpperCase().includes('NOTICE') && (text.includes('Tech Club') || text.includes('APEX PUBLIC') || text.includes('ST. XAVIER') || text.includes('[NAME OF ISSUING AUTHORITY')))) {
        return <NoticeView text={text} isSkeleton={isSkeleton} isPenalty={isPenalty} />;
    }

    // 2. Article Writing
    if (type === 'article') {
        return <ArticleView text={text} isSkeleton={isSkeleton} isPenalty={isPenalty} />;
    }

    // 3. Report Writing
    if (type === 'report') {
        return <ReportView text={text} isSkeleton={isSkeleton} isPenalty={isPenalty} />;
    }

    // 4. Formal Invitation (Card)
    if (type === 'formal_invitation') {
        return <FormalInvitationView text={text} isSkeleton={isSkeleton} isPenalty={isPenalty} />;
    }

    // 5. Job Application
    if (type === 'job_application') {
        return <JobApplicationView text={text} isSkeleton={isSkeleton} isPenalty={isPenalty} />;
    }

    // 6. Letter to Editor / Formal Reply / Informal Invitation
    if (type === 'letter_to_editor' || type === 'formal_reply' || type === 'informal_invitation') {
        return <LetterView text={text} isSkeleton={isSkeleton} isPenalty={isPenalty} />;
    }

    // Default Fallback: clean paragraph and line splitting (never single line!)
    const clean = text.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    return (
        <div className={`space-y-4 ${isSkeleton ? 'font-sans text-xs sm:text-sm text-stone-300' : 'font-serif text-stone-850'}`}>
            {clean.split(/\n\s*\n/).filter(b => b.trim()).map((block, bIdx) => (
                <div key={bIdx} className="leading-relaxed text-xs sm:text-sm">
                    {block.split('\n').map((line, lIdx) => (
                        <div key={lIdx}>
                            {isSkeleton ? renderPlaceholderText(line) : line}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
};

/* ════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════════════════ */

const WritingSkillRenderer = () => {
    const { skillId } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeSection, setActiveSection] = useState('prompt');
    const [copied, setCopied] = useState(false);

    /* ─── Load skill data ─── */
    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setError(null);
            const key = skillId?.toLowerCase();
            const loader = SKILL_MAP[key];

            if (!loader) {
                setError(`Skill "${skillId}" not found.`);
                setLoading(false);
                return;
            }

            try {
                const mod = await loader();
                setData(mod.default || mod);
            } catch (err) {
                console.error('Failed to load writing skill:', err);
                setError('Failed to load study card.');
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [skillId]);

    /* ─── Scroll-spy for side nav ─── */
    useEffect(() => {
        if (!data) return;

        const observers = [];
        SECTIONS.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (!el) return;

            const observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) {
                        setActiveSection(id);
                    }
                },
                { rootMargin: '-40% 0px -40% 0px' }
            );

            observer.observe(el);
            observers.push(observer);
        });
        return () => observers.forEach((o) => o.disconnect());
    }, [data]);

    /* ─── Copy skeleton ─── */
    const handleCopySkeleton = useCallback(() => {
        if (!data?.zero_loss_skeleton) return;
        const plainText = data.zero_loss_skeleton.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
        navigator.clipboard.writeText(plainText).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }, [data]);

    /* ─── Loading / Error states ─── */
    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-2 border-stone-700 border-t-emerald-500 rounded-full animate-spin" />
                    <span className="text-stone-600 text-sm font-medium">Loading study card…</span>
                </div>
            </div>
        );
    }
    if (error) {
        return (
            <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center px-6">
                <div className="text-center max-w-md">
                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle size={24} className="text-red-400" />
                    </div>
                    <p className="text-red-400 text-sm mb-6">{error}</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="text-stone-400 hover:text-white text-sm font-medium transition-colors cursor-pointer"
                    >
                        ← Go back
                    </button>
                </div>
            </div>
        );
    }
    if (!data) return null;

    /* ─── Dispatch to WritingV2 Studio when schema_version === "writing-1.0" ─── */
    if (isWritingV2Schema(data)) {
        return <WritingV2Studio rawData={data} skillId={skillId?.toLowerCase()} />;
    }

    /* ─── Legacy Schema Destructure ─── */
    const {
        typology,
        marks_allocated,
        word_limit,
        rubric_composition = [],
        scenario_prompt,
        structure_breakdown = {},
        tips_and_tricks = [],
        perfect_model_answer,
        marks_breakdown_of_model_answer = [],
        primary_loss_point = {},
        additional_common_mistakes = [],
        self_check_before_submitting = [],
        zero_loss_skeleton,
    } = data;

    const title = SKILL_TITLES[skillId?.toLowerCase()] || skillId;

    return (
        <div className="min-h-screen bg-[#0a0a0b] text-stone-300 font-sans selection:bg-emerald-500/20">

            {/* ── Floating side nav (desktop only) ── */}
            <nav className="fixed right-6 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col items-center gap-2">
                {SECTIONS.map(({ id, label }) => (
                    <button
                        key={id}
                        onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                        className={`writing-nav-dot group relative cursor-pointer`}
                        style={activeSection === id ? { background: '#22c55e', boxShadow: '0 0 10px rgba(34,197,94,0.4)', height: 24 } : {}}
                        title={label}
                    >
                        <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-stone-600 opacity-0 group-hover:opacity-100 group-hover:right-6 transition-all duration-200 whitespace-nowrap pointer-events-none">
                            {label}
                        </span>
                    </button>
                ))}
            </nav>

            {/* ══════════════ HEADER ══════════════ */}
            <header className="pt-24 pb-12 md:pt-28 md:pb-16 writing-section border-b border-white/[0.04]">
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-stone-600 hover:text-white transition-colors mb-8 group cursor-pointer"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="text-sm font-medium">Writing Skills</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-3 mb-4">
                        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
                            {marks_allocated} Marks
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-500 bg-white/[0.04] px-3 py-1 rounded-full">
                            {word_limit}
                        </span>
                        {typology && (
                            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-600 bg-white/[0.03] px-3 py-1 rounded-full">
                                {typology.replace(/_/g, ' ')}
                            </span>
                        )}
                    </div>

                    <h1 className="text-3xl md:text-5xl font-bold text-white font-serif leading-[1.15]">
                        {title}
                    </h1>
                </motion.div>
            </header>

            {/* ══════════════ CONTENT ══════════════ */}
            <main className="py-16 md:py-20 space-y-20 md:space-y-28">

                {/* ── 1. PROMPT ── */}
                <Section id="prompt">
                    <SectionLabel icon={FileText} label="The Exam Question" color="text-blue-400" />
                    <div className="bg-stone-900/40 border border-white/[0.06] rounded-2xl p-6 md:p-10">
                        <p className="text-base md:text-lg text-stone-200 leading-relaxed font-serif italic">
                            "{scenario_prompt}"
                        </p>
                    </div>
                </Section>

                {/* ── 2. RUBRIC ── */}
                <Section id="rubric">
                    <SectionLabel icon={Target} label="Rubric Breakdown — How You're Scored" color="text-emerald-400" />
                    <div className="bg-stone-900/30 border border-white/[0.05] rounded-2xl p-6 md:p-8 space-y-5">
                        {rubric_composition.map((item, idx) => (
                            <RubricItem
                                key={item.component}
                                component={item.component}
                                marks={item.marks}
                                total={marks_allocated}
                                delay={idx * 100}
                            />
                        ))}
                        <div className="pt-4 border-t border-white/[0.05] flex items-center justify-between">
                            <span className="text-sm text-stone-500">Total</span>
                            <span className="text-lg font-bold text-emerald-400">{marks_allocated}/{marks_allocated}</span>
                        </div>
                    </div>
                </Section>

                {/* ── 3. STRUCTURE GUIDE ── */}
                <Section id="structure">
                    <SectionLabel icon={LayoutList} label="Structure Guide" color="text-violet-400" />

                    <div className="grid md:grid-cols-2 gap-5">
                        {/* Format Requirements */}
                        {structure_breakdown.format_requirements?.length > 0 && (
                            <div className="bg-stone-900/30 border border-white/[0.05] rounded-2xl p-6">
                                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-violet-400 mb-4">Format Requirements</h3>
                                <ul className="space-y-2.5">
                                    {structure_breakdown.format_requirements.map((req, i) => (
                                        <li key={i} className="flex items-start gap-3 text-sm text-stone-400">
                                            <CheckCircle size={14} className="text-violet-400/60 mt-0.5 shrink-0" />
                                            <span>{req}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Content Requirements */}
                        {structure_breakdown.content_requirements?.length > 0 && (
                            <div className="bg-stone-900/30 border border-white/[0.05] rounded-2xl p-6">
                                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-emerald-400 mb-4">Content Requirements</h3>
                                <ul className="space-y-2.5">
                                    {structure_breakdown.content_requirements.map((req, i) => (
                                        <li key={i} className="flex items-start gap-3 text-sm text-stone-400">
                                            <CheckCircle size={14} className="text-emerald-400/60 mt-0.5 shrink-0" />
                                            <span>{req}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Organisation Guidance */}
                    {structure_breakdown.organisation_guidance && (
                        <div className="mt-5 bg-amber-500/[0.04] border border-amber-500/[0.1] rounded-xl p-5">
                            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-amber-400 mb-2.5">Organisation Guidance</h3>
                            <p className="text-sm text-stone-400 leading-relaxed">
                                {structure_breakdown.organisation_guidance}
                            </p>
                        </div>
                    )}
                </Section>

                {/* ── 4. PERFECT MODEL ANSWER ── */}
                <Section id="answer">
                    <SectionLabel icon={Award} label="Perfect Model Answer" color="text-emerald-400" />

                    {/* Paper card with authentic layout and alignments */}
                    <div className="writing-paper p-5 sm:p-8 md:p-12">
                        <WritingSkillContent
                            text={perfect_model_answer}
                            skillType={typology || skillId}
                            isSkeleton={false}
                        />
                    </div>

                    {/* Marks breakdown of model answer */}
                    {marks_breakdown_of_model_answer.length > 0 && (
                        <div className="mt-8 space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-stone-500 mb-4">
                                Why This Scores {marks_allocated}/{marks_allocated}
                            </h3>
                            {marks_breakdown_of_model_answer.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-start gap-4 bg-emerald-500/[0.03] border border-emerald-500/[0.08] rounded-xl p-4"
                                >
                                    <div className="shrink-0 mt-0.5">
                                        <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                                            <span className="text-xs font-bold text-emerald-400">{item.marks_earned}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm font-semibold text-emerald-300 block mb-0.5">{item.component}</span>
                                        <span className="text-sm text-stone-500 leading-relaxed">{item.why}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Section>

                {/* ── 5. WHAT NOT TO DO ── */}
                <Section id="penalty">
                    <SectionLabel icon={XCircle} label="What NOT to Do — Primary Loss Point" color="text-red-400" />

                    {/* Mistake category badge */}
                    {primary_loss_point.mistake_category && (
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle size={14} className="text-red-400" />
                            <span className="text-xs font-bold uppercase tracking-[0.1em] text-red-400">
                                {primary_loss_point.mistake_category}
                            </span>
                        </div>
                    )}

                    {/* Description */}
                    {primary_loss_point.description && (
                        <p className="text-sm text-stone-400 leading-relaxed mb-6 max-w-3xl">
                            {primary_loss_point.description}
                        </p>
                    )}

                    {/* Bad answer on penalty paper */}
                    {primary_loss_point.penalized_contrast_example && (
                        <div className="writing-paper-penalty p-5 sm:p-8 md:p-10 mb-6">
                            <WritingSkillContent
                                text={primary_loss_point.penalized_contrast_example}
                                skillType={typology || skillId}
                                isSkeleton={false}
                                isPenalty={true}
                            />
                        </div>
                    )}

                    {/* Marks lost breakdown */}
                    {primary_loss_point.marks_lost_breakdown?.length > 0 && (
                        <div className="space-y-2.5 mb-6">
                            {primary_loss_point.marks_lost_breakdown.map((line, idx) => (
                                <div key={idx} className="flex items-start gap-3 bg-red-500/[0.04] border border-red-500/[0.08] rounded-lg p-3.5">
                                    <Minus size={14} className="text-red-400 mt-0.5 shrink-0" />
                                    <span className="text-sm text-stone-400 leading-relaxed">{line}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Estimated score */}
                    {primary_loss_point.estimated_score_if_submitted && (
                        <div className="inline-flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-3">
                            <span className="text-xs font-bold uppercase tracking-[0.1em] text-red-300">If submitted as-is</span>
                            <span className="text-xl font-bold text-red-400 score-badge">
                                {primary_loss_point.estimated_score_if_submitted}
                            </span>
                        </div>
                    )}

                    {/* Additional common mistakes */}
                    {additional_common_mistakes.length > 0 && (
                        <div className="mt-10">
                            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-stone-500 mb-4">
                                Other Common Mistakes
                            </h3>
                            <div className="space-y-3">
                                {additional_common_mistakes.map((mistake, idx) => (
                                    <div key={idx} className="bg-stone-900/40 border border-white/[0.05] rounded-xl p-5">
                                        <div className="flex items-center gap-2 mb-2">
                                            <AlertTriangle size={12} className="text-amber-400" />
                                            <span className="text-xs font-bold text-amber-300 uppercase tracking-[0.1em]">
                                                {mistake.mistake_category}
                                            </span>
                                        </div>
                                        <p className="text-sm text-stone-400 mb-2">{mistake.description}</p>
                                        <p className="text-sm text-emerald-400/80">
                                            <span className="font-semibold">Fix:</span> {mistake.how_to_avoid}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </Section>

                {/* ── 6. TIPS & TRICKS ── */}
                {tips_and_tricks.length > 0 && (
                    <Section id="tips">
                        <SectionLabel icon={Lightbulb} label="Tips & Tricks" color="text-amber-400" />
                        <div className="space-y-3">
                            {tips_and_tricks.map((tip, idx) => (
                                <div key={idx} className="tip-card flex items-start gap-4">
                                    <div className="shrink-0 w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center mt-0.5">
                                        <span className="text-xs font-bold text-amber-400">{idx + 1}</span>
                                    </div>
                                    <p className="text-sm text-stone-400 leading-relaxed pt-1">{tip}</p>
                                </div>
                            ))}
                        </div>
                    </Section>
                )}

                {/* ── 7. SELF-CHECK ── */}
                {self_check_before_submitting.length > 0 && (
                    <Section id="check">
                        <SectionLabel icon={ClipboardCheck} label="Self-Check Before Submitting" color="text-emerald-400" />
                        <div className="bg-stone-900/30 border border-white/[0.05] rounded-2xl p-4 md:p-6">
                            {self_check_before_submitting.map((item, idx) => (
                                <div key={idx} className="self-check-item">
                                    <div className="self-check-box" />
                                    <span className="text-sm text-stone-400 leading-relaxed">{item}</span>
                                </div>
                            ))}
                        </div>
                    </Section>
                )}

                {/* ── 8. ZERO-LOSS SKELETON ── */}
                {zero_loss_skeleton && (
                    <Section id="skeleton">
                        <SectionLabel icon={BookOpen} label="Zero-Loss Skeleton — Memorise This" color="text-blue-400" />
                        <div className="skeleton-block p-5 sm:p-7 md:p-8">
                            <WritingSkillContent
                                text={zero_loss_skeleton}
                                skillType={typology || skillId}
                                isSkeleton={true}
                            />
                        </div>
                        <button
                            onClick={handleCopySkeleton}
                            className="mt-4 flex items-center gap-2 text-xs font-semibold text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                        >
                            {copied ? (
                                <>
                                    <Check size={14} className="text-emerald-400" />
                                    <span className="text-emerald-400">Copied template!</span>
                                </>
                            ) : (
                                <>
                                    <Copy size={14} />
                                    <span>Copy template to clipboard</span>
                                </>
                            )}
                        </button>
                    </Section>
                )}

            </main>

            {/* ── Footer spacer ── */}
            <div className="h-24" />
        </div>
    );
};

export default WritingSkillRenderer;
