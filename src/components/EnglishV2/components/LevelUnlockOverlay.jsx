import { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Unlock, Sparkles, ArrowRight, X } from 'lucide-react';

const LEVEL_META = {
  2: {
    badge: 'Level 2 Unlocked',
    defaultTitle: 'Standard · Exam Depth',
    defaultSubtitle: 'Board-style templates, character links, and multi-mark framing are now open.',
  },
  3: {
    badge: 'Level 3 Unlocked',
    defaultTitle: 'Topper · Full Mastery',
    defaultSubtitle: 'Cross-chapter themes, phrase upgrades, and 5-mark examiner polish are now open.',
  },
};

/**
 * Celebratory overlay displayed when a student unlocks Level 2 or Level 3
 * in either Study or Practice mode.
 */
export default function LevelUnlockOverlay({
  unlockEvent,
  onDismiss,
}) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!unlockEvent) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onDismiss?.();
    };
    window.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => {
      onDismiss?.();
    }, 3400);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [unlockEvent, onDismiss]);

  const levelNum = unlockEvent?.levelNum || 2;
  const meta = LEVEL_META[levelNum] || LEVEL_META[2];
  const title = unlockEvent?.title || `Level ${levelNum} Unlocked`;
  const subtitle = unlockEvent?.subtitle || meta.defaultSubtitle;
  const modeLabel = unlockEvent?.mode === 'practice' ? 'Practice Arena' : 'Guided Study';

  const rays = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <AnimatePresence>
      {unlockEvent && (
        <motion.div
          key={`unlock-${levelNum}-${unlockEvent.id || 0}`}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onDismiss}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 130,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            background: 'rgba(13, 12, 10, 0.78)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: 20 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 420,
              borderRadius: 20,
              background: '#1a1815',
              border: '1px solid rgba(223, 164, 77, 0.45)',
              padding: '32px 28px 26px',
              textAlign: 'center',
              color: '#ece7dd',
              overflow: 'hidden',
            }}
          >
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close unlock notification"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 30,
                height: 30,
                borderRadius: 8,
                border: '1px solid #2e2922',
                background: '#221f1b',
                color: '#a69e90',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={14} />
            </button>

            {/* Animated Emblem + Pulse Rings + Rays */}
            <div
              style={{
                position: 'relative',
                width: 88,
                height: 88,
                margin: '0 auto 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {!prefersReduced && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.6, opacity: 0.75 }}
                    animate={{ scale: 1.9, opacity: 0 }}
                    transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1], repeat: 1 }}
                    style={{
                      position: 'absolute',
                      inset: 6,
                      borderRadius: 999,
                      border: '1.5px solid #dfa44d',
                    }}
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.5, opacity: 0.55 }}
                    animate={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 0.9, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      position: 'absolute',
                      inset: 12,
                      borderRadius: 999,
                      background: 'rgba(223, 164, 77, 0.18)',
                    }}
                  />
                  {rays.map((deg) => (
                    <motion.span
                      key={deg}
                      aria-hidden="true"
                      initial={{ opacity: 0, scaleY: 0.2 }}
                      animate={{ opacity: [0, 0.9, 0], scaleY: [0.3, 1.1, 0.5] }}
                      transition={{ duration: 0.95, delay: 0.08, ease: 'easeOut' }}
                      style={{
                        position: 'absolute',
                        width: 2,
                        height: 14,
                        borderRadius: 2,
                        background: '#dfa44d',
                        transform: `rotate(${deg}deg) translateY(-42px)`,
                        transformOrigin: 'center center',
                      }}
                    />
                  ))}
                </>
              )}

              <motion.div
                initial={prefersReduced ? false : { rotate: -18, scale: 0.7 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.06 }}
                style={{
                  position: 'relative',
                  width: 64,
                  height: 64,
                  borderRadius: 999,
                  background: 'rgba(223, 164, 77, 0.14)',
                  border: '1.5px solid rgba(223, 164, 77, 0.65)',
                  color: '#dfa44d',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Unlock size={26} strokeWidth={1.8} />
              </motion.div>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'rgba(223, 164, 77, 0.12)',
                border: '1px solid rgba(223, 164, 77, 0.3)',
                color: '#dfa44d',
                fontSize: 11.5,
                fontWeight: 600,
                marginBottom: 12,
              }}
            >
              <Sparkles size={12} />
              <span>{modeLabel} · Progression</span>
            </div>

            <h2
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: 28,
                fontWeight: 500,
                letterSpacing: '-0.02em',
                color: '#ece7dd',
                margin: '0 0 6px',
              }}
            >
              {title}
            </h2>

            <div
              style={{
                fontSize: 13.5,
                fontWeight: 600,
                color: '#dfa44d',
                marginBottom: 8,
              }}
            >
              {unlockEvent?.tierLabel || meta.defaultTitle}
            </div>

            <p
              style={{
                fontSize: 13.5,
                lineHeight: 1.55,
                color: '#a69e90',
                margin: '0 0 22px',
              }}
            >
              {subtitle}
            </p>

            <button
              type="button"
              onClick={onDismiss}
              style={{
                width: '100%',
                height: 42,
                borderRadius: 12,
                border: 'none',
                background: '#dfa44d',
                color: '#17120b',
                fontSize: 13.5,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                cursor: 'pointer',
              }}
            >
              <span>Start Level {levelNum}</span>
              <ArrowRight size={15} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

