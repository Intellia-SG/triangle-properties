// src/features/reflect/ReflectPhase.jsx
import React, { useState, useEffect } from 'react';
import FloatingSymbols from '../../components/FloatingSymbols.jsx';
import { WORLDS } from '../../config/worlds.config.js';
import { RECAP_QUESTIONS } from '../../data/recap.js';
import { sounds } from '../../utils/audio.js';
import { reflectIntroNarration, celebrationNarration } from '../../utils/narration.js';

const TAKEAWAYS = [
  { icon: '➕', text: "Every triangle's three angles always add up to 180°." },
  { icon: '🌉', text: 'Two shorter sides must add up to more than the longest side to close a triangle.' },
  { icon: '📐', text: 'Sides: Equilateral (3 equal), Isosceles (2 equal), Scalene (0 equal).' },
  { icon: '📏', text: 'Angles: Acute (all < 90°), Right (one = 90°), Obtuse (one > 90°). Perimeter = sum of 3 sides.' },
];

export default function ReflectPhase({
  xp = 0,
  stars = 0,
  bestStreak = 0,
  badges = [],
  worldResults = Array(10).fill(null),
  onComplete,
  playNarration,
  stop,
}) {
  const [recapIdx, setRecapIdx] = useState(0);
  const [recapAnswers, setRecapAnswers] = useState({});
  const [recapCompleted, setRecapCompleted] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [recapFeedback, setRecapFeedback] = useState(null);

  useEffect(() => {
    playNarration?.(reflectIntroNarration());
    return () => stop?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const minLength = 10;
  const currentRecapQ = RECAP_QUESTIONS[recapIdx];

  const handleRecapSelect = (opt) => {
    if (recapFeedback?.status === 'correct') return;
    sounds.click();
    const isCorrect = opt.correct;
    setRecapAnswers((prev) => ({ ...prev, [currentRecapQ.id]: opt.text }));

    if (isCorrect) {
      sounds.correct();
      setRecapFeedback({ status: 'correct', text: currentRecapQ.explanation });
    } else {
      sounds.wrong();
      setRecapFeedback({ status: 'wrong', text: `Check the rule: ${currentRecapQ.explanation}` });
    }
  };

  const handleNextRecap = () => {
    sounds.click();
    setRecapFeedback(null);
    if (recapIdx < RECAP_QUESTIONS.length - 1) {
      setRecapIdx((i) => i + 1);
    } else {
      sounds.badge();
      setRecapCompleted(true);
    }
  };

  const handleSubmit = () => {
    sounds.badge();
    onComplete?.();
  };

  const charCount = reflectionText.trim().length;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10 w-full h-full">
      <FloatingSymbols />

      <div className="w-full max-w-4xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto">
        <div className="phase-band phase-band--reflect shrink-0" />

        <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-white mb-3 flex items-center gap-2.5 shrink-0">
          <span className="text-2xl sm:text-3xl">🏆</span>
          <span>Triangle Master Debrief &amp; Scorecard</span>
        </h2>

        {/* PART 1: 3-QUESTION CONCEPTUAL RECAP */}
        {!recapCompleted && currentRecapQ && (
          <div className="w-full bg-[#1e1044]/95 border-2 border-purple-400/40 rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-3.5 mb-2 shrink-0 fade-in-up">
            <div className="w-full flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wider">
                📝 Conceptual Debrief Quiz (Question {recapIdx + 1} of {RECAP_QUESTIONS.length})
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-bold">
                180° Rule · Triangle Sides · Perimeter
              </span>
            </div>

            <p className="font-display font-black text-base sm:text-xl text-white text-center leading-snug">
              {currentRecapQ.prompt}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {currentRecapQ.options.map((opt, oi) => {
                const isSelected = recapAnswers[currentRecapQ.id] === opt.text;
                const isCorrect = opt.correct;
                const showResult = isSelected && recapFeedback;

                return (
                  <button
                    key={oi}
                    onClick={() => handleRecapSelect(opt)}
                    className={`p-3.5 rounded-xl border-2 font-display text-sm sm:text-base text-left transition cursor-pointer flex items-center justify-between ${
                      showResult
                        ? isCorrect
                          ? 'border-emerald-400 bg-emerald-950/80 text-white'
                          : 'border-rose-400 bg-rose-950/80 text-white'
                        : isSelected
                        ? 'border-amber-400 bg-[#32175c] text-white'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <span className="flex-1 font-bold">{opt.text}</span>
                    <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-mono ml-2 shrink-0">
                      {String.fromCharCode(65 + oi)}
                    </span>
                  </button>
                );
              })}
            </div>

            {recapFeedback && (
              <div className="w-full flex flex-col sm:flex-row items-center justify-between mt-1 gap-2 bg-black/25 p-3 rounded-xl border border-white/10">
                <span
                  className={`text-xs sm:text-sm font-extrabold text-left ${
                    recapFeedback.status === 'correct' ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {recapFeedback.text}
                </span>
                {recapFeedback.status === 'correct' && (
                  <button
                    onClick={handleNextRecap}
                    className="btn-gold text-xs sm:text-sm font-black py-2 px-5 rounded-full shrink-0 cursor-pointer shadow-lg hover:scale-105 transition"
                  >
                    {recapIdx < RECAP_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Scorecard ✓'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* PART 2: SCORECARD & REFLECTION */}
        {recapCompleted && (
          <div className="w-full flex flex-col items-center fade-in-up gap-3">
            {/* Top 3 Score Cards */}
            <div className="grid grid-cols-3 gap-3 w-full shrink-0">
              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">✨</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{xp}</span>
                <span className="text-xs font-black text-slate-200">Total XP</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">⭐</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{stars} / 30</span>
                <span className="text-xs font-black text-slate-200">World Stars</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">🔥</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">{bestStreak}</span>
                <span className="text-xs font-black text-slate-200">Best Streak</span>
              </div>
            </div>

            {/* World Results Strip */}
            <div className="w-full flex flex-col items-center shrink-0">
              <span className="text-xs font-black text-amber-400 tracking-wider uppercase mb-1.5">
                WORLD MASTERY RESULTS ({badges.length} Badges Earned)
              </span>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 w-full">
                {WORLDS.map((w, idx) => {
                  const res = worldResults[idx];
                  return (
                    <div
                      key={w.id}
                      className="bg-[#1a0e42]/80 border border-purple-400/30 rounded-xl p-1.5 flex flex-col items-center justify-between text-center min-h-[46px]"
                    >
                      <span className="text-[11px] font-black text-slate-300">W{idx + 1}</span>
                      <span className="text-xs font-black text-amber-400">
                        {res != null && res > 0 ? `${res}★` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Geometry Takeaways */}
            <div className="w-full bg-[#1a0e42]/90 border border-purple-400/30 rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
              {TAKEAWAYS.map((t, i) => (
                <div key={i} className="flex items-start gap-2 text-xs font-bold text-slate-200">
                  <span className="text-base shrink-0">{t.icon}</span>
                  <span>{t.text}</span>
                </div>
              ))}
            </div>

            {/* Reflection Textarea to Ollie */}
            <div className="w-full flex items-start gap-3 shrink-0">
              <div className="w-12 h-12 rounded-full bg-[#1e0e4a] border-2 border-amber-400 flex items-center justify-center text-2xl shadow-lg shrink-0 mt-1">
                🦉
              </div>

              <div className="flex-1 flex flex-col text-left">
                <h3 className="font-display font-black text-sm sm:text-base text-white mb-1 leading-tight">
                  Tell Ollie: What is your favourite secret about triangles (180°, sides, or perimeter)?
                </h3>

                <div className="w-full bg-[#0e0626] border-2 border-purple-400/40 rounded-2xl p-2.5 flex flex-col shadow-inner">
                  <textarea
                    rows="2"
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="Dear Ollie, today I learned that every triangle..."
                    className="w-full bg-transparent text-sm sm:text-base font-bold text-white placeholder-slate-400 outline-none resize-none font-sans"
                  />
                  <div className="text-xs font-black text-slate-300 text-right">
                    {charCount} / {minLength} min characters
                  </div>
                </div>
              </div>
            </div>

            <button
              disabled={charCount < minLength}
              onClick={handleSubmit}
              className="btn-gold font-display font-black text-sm sm:text-base px-8 py-2.5 rounded-full shadow-[0_0_24px_rgba(250,204,21,0.65)] hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              Complete Triangle Quest! 🎖️
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 4.1 + 2) % 98}%`,
  delay: `${(i * 0.14) % 2.4}s`,
  dur: `${2.5 + (i % 4) * 0.5}s`,
  color: ['#facc15', '#4ade80', '#38bdf8', '#c084fc', '#fb923c', '#f43f5e'][i % 6],
}));

export function CelebrationScreen({ xp = 0, stars = 0, bestStreak = 0, onRestart, playNarration, stop }) {
  useEffect(() => {
    sounds.badge();
    playNarration?.(celebrationNarration());
    return () => stop?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden select-none z-20 bg-[#0c0424]">
      <FloatingSymbols />

      {/* Pure CSS confetti burst */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-20" aria-hidden="true">
        {CONFETTI_PIECES.map((c, idx) => (
          <span
            key={idx}
            style={{
              position: 'absolute',
              top: '-20px',
              left: c.left,
              width: '10px',
              height: '14px',
              borderRadius: '3px',
              background: c.color,
              animation: `confettiFall ${c.dur} linear ${c.delay} infinite`,
            }}
          />
        ))}
      </div>

      <div className="w-full max-w-md glass-card flex flex-col items-center text-center fade-in-up z-30 my-auto py-6 px-6 border-2 border-amber-400/50 rounded-3xl bg-[#160a36]/95 shadow-2xl">
        <span className="text-6xl mb-2">🎖️🦉</span>

        <div className="bg-[#1c0d38] border border-amber-400/40 text-amber-300 text-xs font-bold px-4 py-1 rounded-full mb-2">
          Grade 5 Geometry: Triangle Properties Mastered!
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl text-white mb-2">
          Grand Triangle Master!
        </h1>

        <p className="text-slate-300 text-xs sm:text-sm mb-4 leading-relaxed font-extrabold">
          Amazing work! You mastered the 180° angle-sum secret, classifying triangles by sides and angles, testing real bridge trusses, and calculating ribbon perimeter!
        </p>

        <div className="grid grid-cols-3 gap-2.5 w-full mb-5">
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">XP</span>
            <span className="font-display font-black text-xl text-amber-300">{xp}</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">STARS</span>
            <span className="font-display font-black text-xl text-amber-300">{stars}/30</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">STREAK</span>
            <span className="font-display font-black text-xl text-amber-300">{bestStreak}</span>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="btn-gold font-display font-black text-base py-3 px-8 rounded-full shadow-xl hover:scale-105 transition cursor-pointer"
        >
          Play Again 🚀
        </button>
      </div>
    </div>
  );
}
