// src/features/simulate/simulations/BannerDesignerMission.jsx
// Station C: Banner Ribbon Lab — Aligns with Story Section C (Perimeter & Missing Edge)
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import simCBannersImg from '../../../assets/sim/sim_c_banners.jpg';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = [
  {
    id: 0,
    mode: 'perimeter',
    title: 'Banner 1: Equilateral Welcome Pennant',
    prompt: 'All 3 edges are 12 cm. How much golden ribbon trims all the way around?',
    sides: [12, 12, 12],
    answer: 36,
    color: '#2dd4bf',
    equation: '12 + 12 + 12 = ?',
    hint: 'Perimeter = add all 3 outer sides (12 + 12 + 12).',
    choices: [24, 30, 36, 48],
  },
  {
    id: 1,
    mode: 'perimeter',
    title: 'Banner 2: Isosceles Archway Bunting',
    prompt: 'Two edges are 14 cm and the top edge is 10 cm. How much ribbon trim do we need?',
    sides: [10, 14, 14],
    answer: 38,
    color: '#fb923c',
    equation: '10 + 14 + 14 = ?',
    hint: 'Add the top edge and the two slanted sides: 10 + 14 + 14.',
    choices: [28, 34, 38, 42],
  },
  {
    id: 2,
    mode: 'missing_side',
    title: 'Banner 3: Pre-Cut Ribbon Mystery Edge',
    prompt: 'Total ribbon is 40 cm. Two edges use 13 cm and 15 cm. How long is the third edge?',
    sides: [13, 15, '?'],
    totalRibbon: 40,
    answer: 12,
    color: '#c084fc',
    equation: '40 − 13 − 15 = ?',
    hint: 'First add 13 + 15 = 28 cm, then subtract from 40 cm!',
    choices: [10, 12, 14, 16],
  },
];

export default function BannerDesignerMission({ onComplete, onNextStation }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('answering');
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const round = ROUNDS[roundIdx];

  const handleCheck = () => {
    if (selected == null || status === 'trimmed') return;
    sounds.click();
    if (selected === round.answer) {
      sounds.correct();
      setScore((s) => s + 1);
      setStatus('trimmed');
    } else {
      sounds.wrong();
      setStatus('wrong');
    }
  };

  const handleNext = () => {
    sounds.click();
    if (roundIdx + 1 >= ROUNDS.length) {
      setDone(true);
      onComplete?.(score);
      return;
    }
    setRoundIdx((r) => r + 1);
    setSelected(null);
    setStatus('answering');
  };

  if (done) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-3.5 p-4">
        <div className="text-5xl">🎏✨</div>
        <h4 className="font-display font-black text-2xl sm:text-3xl text-amber-300">
          Station C Complete! Festival Archway Decorated!
        </h4>
        <p className="text-base sm:text-lg font-bold text-slate-200 max-w-md">
          You measured perimeters by adding all 3 outer sides and found missing edges by subtracting from the total ribbon!
        </p>
        <div className="bg-emerald-950/80 border border-emerald-400/50 rounded-2xl px-6 py-2.5 text-emerald-300 font-display font-black text-base">
          ✓ Station C Complete · Score: {score} / {ROUNDS.length}
        </div>
        <button
          onClick={onNextStation}
          className="btn-gold text-base font-black px-7 py-3 rounded-full cursor-pointer mt-1"
        >
          Head to Play Phase 🎯 →
        </button>
      </div>
    );
  }

  const side3Label = round.sides[2] === '?'
    ? status === 'trimmed' ? `${round.answer} cm` : `${selected != null ? selected + ' cm' : '? cm'}`
    : `${round.sides[2]} cm`;

  return (
    <div className="flex flex-col justify-between gap-2 flex-1 min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between text-xs sm:text-sm font-display font-bold text-slate-200 shrink-0">
        <span className="bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 px-3.5 py-0.5 rounded-full">
          {round.title} ({roundIdx + 1}/{ROUNDS.length})
        </span>
        <span className="text-amber-300 font-mono font-black">{round.equation}</span>
      </div>

      {/* Craft Cutting Mat Workbench */}
      <div className="relative w-full rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-xl bg-[#111827] flex-1 min-h-[140px] max-h-[200px] mx-auto">
        <img
          src={simCBannersImg}
          alt="Craft cutting mat with golden ribbon spool and scissors"
          className="w-full h-full object-cover select-none"
          draggable={false}
        />

        <svg viewBox="0 0 400 200" className="absolute inset-0 w-full h-full pointer-events-none">
          <polygon
            points="100,44 300,44 200,166"
            fill={round.color}
            fillOpacity="0.88"
            stroke="#ffffff"
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          {status === 'trimmed' && (
            <motion.polygon
              points="100,44 300,44 200,166"
              fill="none"
              stroke="#facc15"
              strokeWidth="6"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
            />
          )}

          <circle cx="106" cy="50" r="4" fill="#0f172a" stroke="#facc15" strokeWidth="1.5" />
          <circle cx="294" cy="50" r="4" fill="#0f172a" stroke="#facc15" strokeWidth="1.5" />
          <circle cx="200" cy="158" r="4" fill="#0f172a" stroke="#facc15" strokeWidth="1.5" />

          <rect x="164" y="18" width="72" height="24" rx="8" fill="#0f172a" stroke="#facc15" strokeWidth="1.8" />
          <text x="200" y="34" textAnchor="middle" fill="#fef08a" fontFamily="Fredoka, sans-serif" fontWeight="800" fontSize="13">
            {round.sides[0]} cm
          </text>

          <rect x="68" y="100" width="72" height="24" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="104" y="116" textAnchor="middle" fill="#bae6fd" fontFamily="Fredoka, sans-serif" fontWeight="800" fontSize="13">
            {round.sides[1]} cm
          </text>

          <rect x="260" y="100" width="74" height="24" rx="8" fill={round.sides[2] === '?' ? '#fef08a' : '#0f172a'} stroke="#c084fc" strokeWidth="1.8" />
          <text x="297" y="116" textAnchor="middle" fill={round.sides[2] === '?' ? '#0f172a' : '#e9d5ff'} fontFamily="Fredoka, sans-serif" fontWeight="800" fontSize="13">
            {side3Label}
          </text>

          {round.totalRibbon && (
            <g>
              <rect x="128" y="171" width="144" height="24" rx="9" fill="#0f172a" stroke="#4ade80" strokeWidth="1.8" />
              <text x="200" y="187" textAnchor="middle" fill="#86efac" fontFamily="Fredoka, sans-serif" fontWeight="800" fontSize="12">
                Total Ribbon = {round.totalRibbon} cm
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Controls */}
      <div className="bg-[#1b1040] border border-purple-400/35 rounded-2xl p-3 flex flex-col gap-2 shrink-0">
        <p className="text-sm sm:text-base font-display font-extrabold text-amber-200 text-center leading-snug">
          {round.prompt}
        </p>

        <div className="grid grid-cols-4 gap-2">
          {round.choices.map((c) => {
            const isSel = selected === c;
            let cls = 'option-btn text-base sm:text-lg py-2.5';
            if (status === 'trimmed') {
              if (c === round.answer) cls += ' correct';
              else cls += ' disabled';
            } else if (isSel) {
              cls += status === 'wrong' ? ' wrong' : ' selected';
            }
            return (
              <button
                key={c}
                disabled={status === 'trimmed'}
                onClick={() => {
                  sounds.click();
                  setSelected(c);
                  if (status === 'wrong') setStatus('answering');
                }}
                className={cls}
              >
                {c} cm
              </button>
            );
          })}
        </div>

        {status === 'wrong' && (
          <div className="bg-rose-950/75 border border-rose-400/50 rounded-xl px-3 py-1.5 text-sm font-bold text-rose-200 text-center">
            ❌ Not quite! Hint: {round.hint}
          </div>
        )}

        {status === 'trimmed' && (
          <div className="bg-emerald-950/80 border border-emerald-400/60 rounded-xl px-3 py-1.5 text-sm font-bold text-emerald-200 text-center">
            🎉 Golden ribbon stitched cleanly! {round.mode === 'missing_side' ? '13 + 15 + 12 = 40 cm' : `Total perimeter = ${round.answer} cm`}.
          </div>
        )}

        {status !== 'trimmed' ? (
          <button
            onClick={handleCheck}
            disabled={selected == null}
            className="btn-gold text-sm sm:text-base font-black py-2.5 rounded-full w-full cursor-pointer disabled:opacity-40"
          >
            Wrap Golden Ribbon ✓
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="btn-gold text-sm sm:text-base font-black py-2.5 rounded-full w-full cursor-pointer"
          >
            {roundIdx + 1 >= ROUNDS.length ? 'Finish Station C ✓' : 'Next Banner →'}
          </button>
        )}
      </div>
    </div>
  );
}
