import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, Sparkles, BookOpen } from 'lucide-react';

const ICONS = { check: Check, milestone: Sparkles, welcome: BookOpen };

/**
 * Small, unobtrusive message that floats above the action bar for a moment:
 * step completed, stage milestone, or "welcome back".
 */
export default function CalmToast({ toast, onDone }) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => onDone?.(), toast.duration || 2200);
    return () => window.clearTimeout(t);
  }, [toast, onDone]);

  const Icon = ICONS[toast?.kind] || Check;

  return (
    <div className="ev2-toast-layer" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className={`ev2-toast is-${toast.kind || 'check'}`}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onClick={onDone}
          >
            <motion.span
              className="ev2-toast-icon"
              initial={reduceMotion ? false : { scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.05 }}
            >
              <Icon size={13} strokeWidth={3} />
            </motion.span>
            <span className="ev2-toast-text">
              <strong>{toast.title}</strong>
              {toast.detail && <span>{toast.detail}</span>}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
