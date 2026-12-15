import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, XCircle, Sparkles, Lightbulb } from 'lucide-react';
import '../calmPractice.css';

/** Split "B. some text" / "B) some text" into a key and its text. */
export function splitOption(opt, idx) {
  const m = String(opt ?? '').trim().match(/^([A-Da-d])[.)]\s*(.*)$/s);
  if (m) return { key: m[1].toUpperCase(), text: m[2] };
  return { key: String.fromCharCode(65 + idx), text: String(opt ?? '') };
}

/**
 * Answer options with calm, immediate feedback:
 * the right answer glows, a wrong pick gives a soft shake, the rest fade back.
 */
export function OptionList({ options = [], selectedKey, correctKey, onSelect, label, lockAfterAnswer = true, renderText }) {
  const reduceMotion = useReducedMotion();
  const answered = Boolean(selectedKey);
  return (
    <div className="ev2-prac-options" role="radiogroup" aria-label={label}>
      {options.map((opt, idx) => {
        const { key, text } = splitOption(opt, idx);
        const isSel = selectedKey === key;
        const isRight = key === correctKey;
        let state = '';
        if (answered) state = isRight ? 'is-correct' : isSel ? 'is-wrong' : 'is-dim';
        const animate =
          reduceMotion || !answered
            ? {}
            : isSel && !isRight
            ? { x: [0, -6, 6, -4, 4, 0] }
            : isRight && isSel
            ? { scale: [1, 1.015, 1] }
            : {};
        return (
          <motion.button
            key={`${key}-${idx}`}
            type="button"
            role="radio"
            aria-checked={isSel}
            className={`ev2-prac-opt ${state}`}
            disabled={answered && lockAfterAnswer}
            onClick={() => onSelect(key, isRight)}
            animate={animate}
            transition={{ duration: 0.4 }}
            whileTap={reduceMotion || answered ? undefined : { scale: 0.985 }}
          >
            <span className="ev2-prac-key">{key}</span>
            <span className="ev2-prac-opt-text">{renderText ? renderText(text) : text}</span>
            {answered && isRight && <CheckCircle2 size={18} className="ev2-prac-opt-icon" style={{ color: 'var(--positive)' }} />}
            {answered && isSel && !isRight && <XCircle size={18} className="ev2-prac-opt-icon" style={{ color: 'var(--negative)' }} />}
          </motion.button>
        );
      })}
    </div>
  );
}

/** The short "why" note that appears once an answer is chosen. */
export function AnswerFeedback({ show, isRight, correctKey, children }) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {show && (
        <RevealBody className={`ev2-prac-feedback ${isRight ? '' : 'is-wrong'}`} reduceMotion={reduceMotion} autoScroll>
          <div className="ev2-prac-feedback-head">
            {isRight ? <Sparkles size={15} /> : <Lightbulb size={15} />}
            <span>{isRight ? 'That’s right' : correctKey ? `Not quite. The answer is ${correctKey}.` : 'Not quite.'}</span>
          </div>
          {children}
        </RevealBody>
      )}
    </AnimatePresence>
  );
}

/** Gentle fade-up wrapper for anything revealed on demand; brings it into view. */
export function Reveal({ show, children, className, autoScroll = true }) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {show && (
        <RevealBody className={className} reduceMotion={reduceMotion} autoScroll={autoScroll}>
          {children}
        </RevealBody>
      )}
    </AnimatePresence>
  );
}

function RevealBody({ className, reduceMotion, autoScroll, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!autoScroll || !ref.current) return undefined;
    const t = setTimeout(() => {
      const rect = ref.current?.getBoundingClientRect();
      if (rect && rect.top > window.innerHeight * 0.62) {
        window.scrollTo({ top: rect.top + window.scrollY - 140, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }, 120);
    return () => clearTimeout(t);
  }, [autoScroll, reduceMotion]);
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function countWords(text) {
  const t = String(text || '').trim();
  return t ? t.split(/\s+/).length : 0;
}
