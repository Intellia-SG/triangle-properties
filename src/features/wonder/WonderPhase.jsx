// src/features/wonder/WonderPhase.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import FloatingSymbols from '../../components/FloatingSymbols.jsx';
import { WONDER_QUESTIONS } from './wonder.constants.js';
import { wonderHookNarration } from '../../utils/narration.js';
import { sounds } from '../../utils/audio.js';

export default function WonderPhase({ onComplete, playNarration, stop }) {
  const [wonderIdx, setWonderIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reactionPick, setReactionPick] = useState(null);

  const wonder = WONDER_QUESTIONS[wonderIdx];

  useEffect(() => {
    const segments = wonderHookNarration(wonder);
    if (segments.length > 0) playNarration?.(segments);
    return () => stop?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wonderIdx]);

  const cycleQuestion = () => {
    sounds.click();
    stop?.();
    setRevealed(false);
    setReactionPick(null);
    setWonderIdx((i) => (i + 1) % WONDER_QUESTIONS.length);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10 w-full h-full">
      <FloatingSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-16px)] overflow-y-auto overflow-x-hidden justify-between gap-2.5">
        <div className="phase-band phase-band--wonder shrink-0" />

        <div className="flex items-center justify-between w-full shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl">🤔</span>
            <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
              Phase 1: Wonder &amp; Curiosity
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sounds.click();
                const segments = wonderHookNarration(wonder);
                if (segments.length > 0) playNarration?.(segments);
              }}
              title="Listen to question"
              className="text-xs font-display font-bold text-emerald-300 bg-emerald-400/10 hover:bg-emerald-400/20 border border-emerald-400/40 px-3 py-1 rounded-full cursor-pointer transition"
            >
              🔊 Listen
            </button>
            <button
              onClick={cycleQuestion}
              className="text-xs font-display font-bold text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/40 px-3 py-1 rounded-full cursor-pointer transition"
            >
              🔄 Another Mystery ({wonderIdx + 1}/{WONDER_QUESTIONS.length})
            </button>
          </div>
        </div>

        <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-purple-100 max-w-2xl shrink-0 leading-snug">
          {wonder.question}
        </h2>

        {/* Interactive Visual Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-3 sm:p-4 flex flex-col items-center shadow-xl shrink-0 gap-2.5">
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <span className="text-4xl sm:text-5xl">{wonder.emoji}</span>
            <p className="text-slate-200 text-sm sm:text-base max-w-lg leading-relaxed font-semibold text-left">
              {wonder.subtext}
            </p>
          </div>

          {/* Interactive Clue Toggle */}
          <button
            onClick={() => { sounds.click(); setRevealed((r) => !r); }}
            className="text-xs sm:text-sm font-display font-extrabold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/40 px-4 py-1.5 rounded-full cursor-pointer transition"
          >
            {revealed ? '🙈 Hide Spark Clue' : '💡 Peek at Ollie’s Spark Clue'}
          </button>

          {revealed && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-xl bg-amber-950/50 border border-amber-400/50 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold text-amber-200"
            >
              {wonderIdx === 0 && '70° + 60° = 130°. Since all 3 angles total 180°, the third corner must be 180° − 130° = 50°!'}
              {wonderIdx === 1 && 'Two right angles are 90° + 90° = 180° already — leaving 0° for the third corner! So the lines stay parallel and never meet!'}
              {wonderIdx === 2 && 'All 3 sides are identical, and all 3 angles share 180° equally: 180° ÷ 3 = 60° each!'}
              {wonderIdx === 3 && 'Push on a square and its corners tilt into a diamond. Push on a triangle and the sides lock each other in place!'}
              {wonderIdx === 4 && 'Two sides match (5 cm and 5 cm) while the third is different (8 cm) — that makes an Isosceles triangle!'}
            </motion.div>
          )}

          {/* Emoji Reactions */}
          <div className="flex justify-center gap-3 flex-wrap pt-1">
            {[
              { emoji: '🤔', label: 'I Wonder!' },
              { emoji: '💡', label: 'I Think I Know!' },
              { emoji: '😮', label: 'Cool!' },
            ].map((r, idx) => {
              const isSelected = reactionPick === idx;
              return (
                <button
                  key={idx}
                  onClick={() => { sounds.click(); setReactionPick(idx); }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs sm:text-sm font-bold cursor-pointer transition ${
                    isSelected
                      ? 'bg-amber-400/20 border-amber-400 text-amber-200 scale-105 shadow-md'
                      : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="text-lg">{r.emoji}</span>
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ollie Mascot Bubble */}
        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-3.5 py-2 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-base shrink-0">
            🦉
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            “Let’s follow Maya and Rohan at the Kite Festival to unlock all 3 secrets of triangles!”
          </p>
        </div>

        <button
          onClick={() => { sounds.click(); onComplete?.(); }}
          className="btn-gold text-sm sm:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Discover the Story</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
