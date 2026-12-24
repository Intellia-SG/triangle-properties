import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button.jsx';

/**
 * Fullscreen feedback overlay shown after answering a question.
 */
export default function FeedbackOverlay({
  visible,
  correct,
  message,
  explanation,
  onDismiss,
  autoAdvanceMs,
}) {
  const dismissedRef = useRef(false);

  useEffect(() => {
    if (visible) {
      dismissedRef.current = false;
    }
  }, [visible]);

  const safeDismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    onDismiss?.();
  };

  useEffect(() => {
    if (visible && correct && autoAdvanceMs && onDismiss) {
      const t = setTimeout(safeDismiss, autoAdvanceMs);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, correct, autoAdvanceMs]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`w-full max-w-md border-2 rounded-3xl p-6 text-center shadow-2xl ${
              correct
                ? 'border-emerald-400 bg-[#122828]/95 text-emerald-100'
                : 'border-rose-400 bg-[#2b1022]/95 text-rose-100'
            }`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <span className="text-5xl mb-2 block" role="img" aria-hidden="true">
              {correct ? '🎉' : '💡'}
            </span>
            <div className="font-display font-black text-xl sm:text-2xl text-white mb-2">
              {message}
            </div>
            {explanation && (
              <div className="bg-black/35 border border-white/15 rounded-2xl p-3.5 text-sm font-bold text-slate-100 leading-relaxed mb-4">
                {explanation}
              </div>
            )}
            <Button variant="primary" size="sm" onClick={safeDismiss}>
              {correct ? 'Continue →' : 'Got It, Next →'}
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
