// src/features/simulate/simulations/KiteBuilderMission.jsx
// Station A: Kite Frame Lab — Aligns with Story Section A (180° Angle Sum + Acute/Right/Obtuse)
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import simAKitesImg from '../../../assets/sim/sim_a_kites.jpg';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = [
  {
    id: 0,
    targetType: 'Acute',
    kiteName: 'Coral Swift Kite',
    kiteIndex: 0,
    prompt: 'Maya needs the Acute Kite (all 3 angles smaller than 90°). Tap it in the sky!',
    angles: [70, 65, 45],
    missingIdx: 2,
    options: [35, 45, 55, 65],
    color: '#fb923c',
    fill: 'rgba(251, 146, 60, 0.28)',
    points: '130,22 52,165 208,165',
  },
  {
    id: 1,
    targetType: 'Right',
    kiteName: 'Cyan Harbour Sail Kite',
    kiteIndex: 1,
    prompt: 'Rohan needs the Right-Angled Sail Kite (one 90° square corner). Tap it in the sky!',
    angles: [90, 50, 40],
    missingIdx: 1,
    options: [30, 40, 50, 60],
    color: '#38bdf8',
    fill: 'rgba(56, 189, 248, 0.28)',
    points: '65,165 65,24 205,165',
  },
  {
    id: 2,
    targetType: 'Obtuse',
    kiteName: 'Magenta Sunset Glider',
    kiteIndex: 2,
    prompt: 'Ollie wants the wide Obtuse Glider Kite (one angle greater than 90°). Tap it!',
    angles: [120, 30, 30],
    missingIdx: 0,
    options: [90, 110, 120, 130],
    color: '#e879f9',
    fill: 'rgba(232, 121, 249, 0.28)',
    points: '130,72 28,162 232,162',
  },
];

const KITE_HOTSPOTS = [
  { index: 0, label: 'Left Tall Coral Kite',    left: '4%',  width: '30%', top: '12%', height: '82%' },
  { index: 1, label: 'Center Blue Sail Kite',   left: '36%', width: '28%', top: '16%', height: '62%' },
  { index: 2, label: 'Right Wide Magenta Kite', left: '63%', width: '34%', top: '26%', height: '50%' },
];

export default function KiteBuilderMission({ onComplete, onNextStation }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [step, setStep] = useState('spot');
  const [wrongSpot, setWrongSpot] = useState(null);
  const [selectedAngle, setSelectedAngle] = useState(null);
  const [angleFeedback, setAngleFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const round = ROUNDS[roundIdx];
  const correctAngle = round.angles[round.missingIdx];

  const handleHotspotClick = (idx) => {
    if (step !== 'spot') return;
    sounds.click();
    if (idx === round.kiteIndex) {
      sounds.correct();
      setWrongSpot(null);
      setStep('build');
    } else {
      sounds.wrong();
      setWrongSpot(idx);
    }
  };

  const handleLockAngle = () => {
    if (selectedAngle == null || step !== 'build') return;
    sounds.click();
    if (selectedAngle === correctAngle) {
      sounds.correct();
      setAngleFeedback('correct');
      setScore((s) => s + 1);
      setStep('launched');
    } else {
      sounds.wrong();
      setAngleFeedback('wrong');
    }
  };

  const handleNextRound = () => {
    sounds.click();
    if (roundIdx + 1 >= ROUNDS.length) {
      setDone(true);
      onComplete?.(score);
      return;
    }
    setRoundIdx((r) => r + 1);
    setStep('spot');
    setWrongSpot(null);
    setSelectedAngle(null);
    setAngleFeedback(null);
  };

  if (done) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-3.5 p-4">
        <div className="text-5xl">🪁✨</div>
        <h4 className="font-display font-black text-2xl sm:text-3xl text-amber-300">
          Station A Complete! All 3 Kites Flying!
        </h4>
        <p className="text-base sm:text-lg font-bold text-slate-200 max-w-md">
          You spotted Acute, Right, and Obtuse kites in the sky and balanced every wooden frame to 180°!
        </p>
        <div className="bg-emerald-950/80 border border-emerald-400/50 rounded-2xl px-6 py-2.5 text-emerald-300 font-display font-black text-base">
          ✓ Station A Complete · Score: {score} / {ROUNDS.length}
        </div>
        <button
          onClick={onNextStation}
          className="btn-gold text-base font-black px-7 py-3 rounded-full cursor-pointer mt-1"
        >
          Continue to Station B: Bridge Truss →
        </button>
      </div>
    );
  }

  const knownSum = round.angles.reduce((acc, v, i) => (i === round.missingIdx ? acc : acc + v), 0);
  const previewTotal = selectedAngle != null ? knownSum + selectedAngle : knownSum;
  const pct = Math.min(100, Math.round((previewTotal / 180) * 100));

  const labelAt = (i) => {
    if (i !== round.missingIdx) return `${round.angles[i]}°`;
    if (step === 'launched') return `${correctAngle}°`;
    return selectedAngle != null ? `${selectedAngle}°` : '?';
  };

  const vertexCoords = round.kiteIndex === 0
    ? [[130, 48], [76, 152], [184, 152]]
    : round.kiteIndex === 1
    ? [[88, 146], [85, 58], [174, 150]]
    : [[130, 94], [64, 148], [196, 148]];

  return (
    <div className="flex flex-col justify-between gap-2 flex-1 min-h-0">
      {/* Round Header */}
      <div className="flex items-center justify-between text-xs sm:text-sm font-display font-bold text-slate-200 shrink-0">
        <span className="bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 px-3.5 py-0.5 rounded-full">
          Kite {roundIdx + 1} of {ROUNDS.length} · {round.kiteName}
        </span>
        <span className="text-amber-300 font-extrabold">
          {step === 'spot' ? 'Step 1: Select Kite from Sky' : 'Step 2: Balance Frame to 180°'}
        </span>
      </div>

      {/* STEP 1: Select kite from image */}
      {step === 'spot' && (
        <div className="flex flex-col gap-2.5 flex-1 justify-between min-h-0">
          <div className="bg-[#1b1040] border border-purple-400/35 rounded-2xl px-4 py-2 text-center shrink-0">
            <p className="font-display font-extrabold text-base sm:text-lg text-amber-200 leading-snug">
              {round.prompt}
            </p>
          </div>

          <div className="relative w-full rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-xl bg-[#0b0724] flex-1 min-h-[160px] max-h-[250px] mx-auto">
            <img
              src={simAKitesImg}
              alt="Three triangular kites flying in the sky: Acute coral kite, Right cyan sail kite, and Obtuse magenta glider"
              className="w-full h-full object-cover select-none"
              draggable={false}
            />

            {KITE_HOTSPOTS.map((hs) => {
              const isWrong = wrongSpot === hs.index;
              return (
                <button
                  key={hs.index}
                  onClick={() => handleHotspotClick(hs.index)}
                  aria-label={hs.label}
                  style={{ left: hs.left, width: hs.width, top: hs.top, height: hs.height }}
                  className={`absolute rounded-2xl border-2 transition-all cursor-pointer flex items-end justify-center pb-2 ${
                    isWrong
                      ? 'border-rose-400 bg-rose-500/20 shadow-[0_0_16px_rgba(244,63,94,0.6)]'
                      : 'border-white/25 hover:border-amber-300 hover:bg-amber-300/10 hover:shadow-[0_0_18px_rgba(250,204,21,0.45)]'
                  }`}
                >
                  <span className="bg-[#0b041c]/90 text-xs sm:text-sm font-display font-black px-3 py-0.5 rounded-full border border-white/25 text-white">
                    {isWrong ? 'Not this one!' : 'Tap to Inspect'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-center text-sm sm:text-base font-bold text-slate-200 bg-black/30 rounded-xl px-4 py-2 shrink-0">
            {wrongSpot != null
              ? `❌ Hint: ${
                  round.targetType === 'Right'
                    ? 'Look for the 90° L-shaped square corner.'
                    : round.targetType === 'Obtuse'
                    ? 'Look for the wide, flat-roofed kite with an angle > 90°.'
                    : 'Look for the tall kite with three sharp corners (< 90°).'
                }`
              : '👆 Click directly on the matching kite in the sky picture above!'}
          </div>
        </div>
      )}

      {/* STEP 2 & 3: Interactive Frame Builder */}
      {(step === 'build' || step === 'launched') && (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1 min-h-0 items-stretch">
          <div className="sm:col-span-6 bg-[#0d0829] border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center justify-between relative overflow-hidden">
            <div className="text-sm sm:text-base font-display font-extrabold text-cyan-300 self-start">
              📐 {round.kiteName} ({round.targetType})
            </div>

            <div className="relative w-full flex items-center justify-center flex-1 min-h-0">
              <AnimatePresence>
                {step === 'launched' && (
                  <motion.div
                    initial={{ y: 0, opacity: 1, scale: 1 }}
                    animate={{ y: -90, x: 45, opacity: 0, scale: 1.25, rotate: 14 }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                    className="absolute text-5xl z-20 pointer-events-none"
                  >
                    🪁
                  </motion.div>
                )}
              </AnimatePresence>

              <svg viewBox="0 0 260 190" className="w-full max-w-[235px] max-h-[165px] h-auto">
                <polygon
                  points={round.points}
                  fill={round.fill}
                  stroke="#d97706"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                />
                {round.kiteIndex === 0 && (
                  <line x1="130" y1="22" x2="130" y2="165" stroke="#b45309" strokeWidth="2.5" strokeDasharray="4 3" />
                )}
                {round.kiteIndex === 1 && (
                  <rect x="65" y="149" width="16" height="16" fill="none" stroke="#facc15" strokeWidth="2.5" />
                )}

                {vertexCoords.map(([cx, cy], i) => {
                  const isMissing = i === round.missingIdx;
                  const fill = isMissing ? (step === 'launched' ? '#4ade80' : '#fef08a') : '#1e1b4b';
                  const textFill = isMissing ? '#0f172a' : '#f8fafc';
                  const stroke = isMissing ? '#facc15' : round.color;
                  return (
                    <g key={i}>
                      <circle cx={cx} cy={cy} r="21" fill={fill} stroke={stroke} strokeWidth="2.5" />
                      <text
                        x={cx}
                        y={cy + 5}
                        textAnchor="middle"
                        fontFamily="Fredoka, sans-serif"
                        fontWeight="800"
                        fontSize="14"
                        fill={textFill}
                      >
                        {labelAt(i)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="w-full bg-black/40 rounded-xl p-2 border border-white/10 shrink-0">
              <div className="flex items-center justify-between text-xs sm:text-sm font-mono font-black mb-1">
                <span className="text-slate-200">
                  {round.angles.map((v, i) => (i === round.missingIdx ? (selectedAngle ?? '?') : v)).join('° + ')}°
                </span>
                <span className={previewTotal === 180 ? 'text-emerald-300' : previewTotal > 180 ? 'text-rose-300' : 'text-amber-300'}>
                  {previewTotal}° / 180°
                </span>
              </div>
              <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className={`h-full transition-all duration-200 ${
                    previewTotal === 180 ? 'bg-emerald-400' : previewTotal > 180 ? 'bg-rose-500' : 'bg-amber-400'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="sm:col-span-6 bg-[#1b1040] border-2 border-purple-400/35 rounded-2xl p-3.5 flex flex-col justify-between gap-2.5">
            <div>
              <p className="font-display font-black text-base sm:text-lg text-amber-200 mb-1">
                Cut the Missing Angle Strut!
              </p>
              <p className="text-sm sm:text-base text-slate-200 font-bold leading-snug">
                Tap an angle chip to preview it. All 3 angles must equal <span className="text-amber-300">180°</span>!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {round.options.map((opt) => {
                const isSel = selectedAngle === opt;
                let cls = 'option-btn text-lg sm:text-xl py-3';
                if (step === 'launched') {
                  if (opt === correctAngle) cls += ' correct';
                  else cls += ' disabled';
                } else if (isSel) {
                  cls += angleFeedback === 'wrong' ? ' wrong' : ' selected';
                }
                return (
                  <button
                    key={opt}
                    disabled={step === 'launched'}
                    onClick={() => {
                      sounds.click();
                      setSelectedAngle(opt);
                      setAngleFeedback(null);
                    }}
                    className={cls}
                  >
                    {opt}°
                  </button>
                );
              })}
            </div>

            {angleFeedback === 'wrong' && step === 'build' && (
              <div className="bg-rose-950/75 border border-rose-400/50 rounded-xl px-3 py-2 text-sm font-bold text-rose-200">
                ❌ {knownSum}° + {selectedAngle}° = {knownSum + selectedAngle}° (need 180°!). Try 180° − {knownSum}°.
              </div>
            )}

            {step === 'launched' && (
              <div className="bg-emerald-950/80 border border-emerald-400/60 rounded-xl px-3 py-2 text-sm font-bold text-emerald-200">
                🎉 Balanced! {round.angles.join('° + ')}° = 180°. Ready to fly!
              </div>
            )}

            {step === 'build' ? (
              <button
                onClick={handleLockAngle}
                disabled={selectedAngle == null}
                className="btn-gold text-base font-black py-2.5 rounded-full w-full cursor-pointer disabled:opacity-40"
              >
                Snap Strut &amp; Launch 🪁
              </button>
            ) : (
              <button
                onClick={handleNextRound}
                className="btn-gold text-base font-black py-2.5 rounded-full w-full cursor-pointer"
              >
                {roundIdx + 1 >= ROUNDS.length ? 'Finish Station A ✓' : 'Next Kite →'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
