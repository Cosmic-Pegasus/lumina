import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Renders an opacity-only page reveal paired with a brief, non-blocking
 * frosted-blur crossfade veil on pathname changes so fixed backdrops
 * and navigation bars keep their viewport anchor untouched.
 */
const PageTransition = ({ children }) => {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const prevPathRef = useRef(pathname);
  const activeVeilRef = useRef(0);
  const [veilId, setVeilId] = useState(0);
  const [showVeil, setShowVeil] = useState(false);

  useLayoutEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      if (!prefersReduced) {
        const nextId = activeVeilRef.current + 1;
        activeVeilRef.current = nextId;
        setVeilId(nextId);
        setShowVeil(true);
      }
    }
  }, [pathname, prefersReduced]);

  return (
    <>
      <motion.div
        key={pathname}
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>

      {showVeil && !prefersReduced && (
        <motion.div
          key={`veil-${veilId}`}
          aria-hidden="true"
          className="fixed inset-0 z-[90] pointer-events-none"
          style={{
            background: 'rgba(19, 18, 16, 0.82)',
            backdropFilter: 'blur(22px)',
            WebkitBackdropFilter: 'blur(22px)',
          }}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => {
            if (activeVeilRef.current === veilId) {
              setShowVeil(false);
            }
          }}
        />
      )}
    </>
  );
};

export default PageTransition;

