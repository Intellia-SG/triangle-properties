// src/features/simulate/simulations/BridgeTrussMission.jsx
// Station B: Bridge Truss Lab — Aligns with Story Section B (Triangle Closing Rule + Side Classification)
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import simBBridgeImg from '../../../assets/sim/sim_b_bridge.jpg';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = [
  {
    id: 0,
    title: 'Span 1: Symmetrical Park Crossing',
    type: 'Equilateral',
    beams: [
      { id: 'a', len: 6 },
      { id: 'b', len: 14 },
      { id: 'c', len: 6 },
      { id: 'd', len: 6 },
    ],
  },
  {
    id: 1,
    title: 'Span 2: Twin-Arch Timber Truss',
    type: 'Isosceles',
    beams: [
      { id: 'a', len: 7 },
      { id: 'b', len: 10 },
      { id: 'c', len: 18 },
      { id: 'd', len: 7 },
    ],
  },
  {
    id: 2,
    title: 'Span 3: Custom Gorge Brace',
    type: 'Scalene',
    beams: [
      { id: 'a', len: 5 },
      { id: 'b', len: 8 },
      { id: 'c', len: 10 },
      { id: 'd', len: 19 },
    ],
  },
];

const SIDE_CHOICES = [
  { id: 'Equilateral', desc: 'All 3 sides equal' },
  { id: 'Isosceles',   desc: '2 sides equal' },
  { id: 'Scalene',     desc: 'All 3 sides different' },
];

export default function BridgeTrussMission({ onComplete, onNextStation }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [chosenIds, setChosenIds] = useState([]);
  const [stage, setStage] = useState('pick');
  const [classifyPick, setClassifyPick] = useState(null);
  const [classifyWrong, setClassifyWrong] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const round = ROUNDS[roundIdx];
  const chosenBeams = chosenIds.map((id) => round.beams.find((b) => b.id === id)).filter(Boolean);
  const sortedLens = [...chosenBeams.map((b) => b.len)].sort((x, y) => x - y);

  const toggleBeam = (id) => {
    if (stage !== 'pick' && stage !== 'failed') return;
    sounds.click();
    setStage('pick');
    setChosenIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const handleTestTruss = () => {
    if (chosenBeams.length !== 3) return;
    sounds.click();
    const [s1, s2, longest] = sortedLens;
    if (s1 + s2 > longest) {
      sounds.correct();
      setStage('classify');
    } else {
      sounds.wrong();
      setStage('failed');
    }
  };

  const handleClassify = (typeId) => {
    if (stage !== 'classify') return;
    sounds.click();
    setClassifyPick(typeId);
    if (typeId === round.type) {
      sounds.correct();
      setClassifyWrong(false);
      setScore((s) => s + 1);
      setStage('tested');
    } else {
      sounds.wrong();
      setClassifyWrong(true);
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
    setChosenIds([]);
    setStage('pick');
    setClassifyPick(null);
    setClassifyWrong(false);
  };

  if (done) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-3.5 p-4">
        <div className="text-5xl">🌉✅</div>
        <h4 className="font-display font-black text-2xl sm:text-3xl text-amber-300">
          Station B Complete! Bridge Open for the Festival!
        </h4>
        <p className="text-base sm:text-lg font-bold text-slate-200 max-w-md">
          You proved the Triangle Closing Rule (Short + Short &gt; Longest) and classified Equilateral, Isosceles, and Scalene trusses!
        </p>
        <div className="bg-emerald-950/80 border border-emerald-400/50 rounded-2xl px-6 py-2.5 text-emerald-300 font-display font-black text-base">
          ✓ Station B Complete · Score: {score} / {ROUNDS.length}
        </div>
        <button
          onClick={onNextStation}
          className="btn-gold text-base font-black px-7 py-3 rounded-full cursor-pointer mt-1"
        >
          Continue to Station C: Banner Ribbon →
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-2 flex-1 min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between text-xs sm:text-sm font-display font-bold text-slate-200 shrink-0">
        <span className="bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 px-3.5 py-0.5 rounded-full">
          {round.title} ({roundIdx + 1}/{ROUNDS.length})
        </span>
        <span className="text-amber-300 font-extrabold">
          Selected: {chosenIds.length} / 3 beams
        </span>
      </div>

      {/* River & Bridge Visual Scene */}
      <div className="relative w-full rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-xl bg-[#0d1f3a] flex-1 min-h-[135px] max-h-[195px] mx-auto">
        <img
          src={simBBridgeImg}
          alt="Park stream with two stone bridge piers ready for a triangular wooden truss"
          className="w-full h-full object-cover select-none"
          draggable={false}
        />

        <svg viewBox="0 0 400 200" className="absolute inset-0 w-full h-full pointer-events-none">
          {chosenBeams.length === 3 && (
            <>
              <line x1="108" y1="118" x2="292" y2="118" stroke="#92400e" strokeWidth="10" strokeLinecap="round" />
              <line x1="108" y1="118" x2="292" y2="118" stroke="#fbbf24" strokeWidth="2" strokeDasharray="6 6" />
              <text x="200" y="137" textAnchor="middle" fill="#fef08a" fontFamily="Fredoka, sans-serif" fontWeight="800" fontSize="14">
                {sortedLens[2]} m
              </text>

              {(stage === 'classify' || stage === 'tested') && (
                <g>
                  <line x1="108" y1="118" x2="200" y2="42" stroke="#b45309" strokeWidth="9" strokeLinecap="round" />
                  <line x1="292" y1="118" x2="200" y2="42" stroke="#b45309" strokeWidth="9" strokeLinecap="round" />
                  <circle cx="108" cy="118" r="5.5" fill="#4ade80" stroke="#0f172a" strokeWidth="2" />
                  <circle cx="292" cy="118" r="5.5" fill="#4ade80" stroke="#0f172a" strokeWidth="2" />
                  <circle cx="200" cy="42"  r="6.5" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
                  <text x="138" y="72" textAnchor="middle" fill="#ffffff" fontFamily="Fredoka, sans-serif" fontWeight="800" fontSize="14">
                    {sortedLens[0]} m
                  </text>
                  <text x="262" y="72" textAnchor="middle" fill="#ffffff" fontFamily="Fredoka, sans-serif" fontWeight="800" fontSize="14">
                    {sortedLens[1]} m
                  </text>
                </g>
              )}

              {stage === 'failed' && (
                <g>
                  <line x1="108" y1="118" x2="176" y2="96" stroke="#f43f5e" strokeWidth="8" strokeLinecap="round" />
                  <line x1="292" y1="118" x2="226" y2="96" stroke="#f43f5e" strokeWidth="8" strokeLinecap="round" />
                  <text x="200" y="86" textAnchor="middle" fill="#fda4af" fontFamily="Fredoka, sans-serif" fontWeight="800" fontSize="14">
                    GAP! {sortedLens[0]} + {sortedLens[1]} &lt; {sortedLens[2]}
                  </text>
                </g>
              )}
            </>
          )}
        </svg>

        {stage === 'tested' && (
          <motion.div
            initial={{ left: '12%' }}
            animate={{ left: '78%' }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            className="absolute top-[42%] text-3xl pointer-events-none"
          >
            🛒
          </motion.div>
        )}
      </div>

      {/* Beam Rack + Controls */}
      {(stage === 'pick' || stage === 'failed') && (
        <div className="bg-[#1b1040] border border-purple-400/35 rounded-2xl p-3 flex flex-col gap-2 shrink-0">
          <p className="text-sm sm:text-base font-display font-extrabold text-amber-200 text-center leading-snug">
            {stage === 'failed'
              ? `❌ ${sortedLens[0]} m + ${sortedLens[1]} m = ${sortedLens[0] + sortedLens[1]} m — too short for ${sortedLens[2]} m! Pick 3 different beams.`
              : 'Tap 3 timber beams that can close into a strong triangle:'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {round.beams.map((b) => {
              const isChosen = chosenIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  onClick={() => toggleBeam(b.id)}
                  className={`p-2.5 rounded-xl border-2 font-display font-black text-base flex flex-col items-center gap-1 cursor-pointer transition ${
                    isChosen
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200 shadow-md scale-[1.02]'
                      : 'border-white/15 bg-white/5 text-slate-100 hover:border-cyan-400'
                  }`}
                >
                  <div
                    style={{ width: `${Math.min(95, 25 + b.len * 3.5)}%` }}
                    className="h-2.5 rounded-full bg-amber-600 border border-amber-300/60"
                  />
                  <span>🪵 {b.len} m</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleTestTruss}
            disabled={chosenIds.length !== 3}
            className="btn-gold text-sm sm:text-base font-black py-2.5 rounded-full w-full cursor-pointer disabled:opacity-40"
          >
            Test Bridge Truss 🔨
          </button>
        </div>
      )}

      {/* Stage 2: Classify */}
      {(stage === 'classify' || stage === 'tested') && (
        <div className="bg-[#1b1040] border border-purple-400/35 rounded-2xl p-3 flex flex-col gap-2 shrink-0">
          <p className="text-sm sm:text-base font-display font-extrabold text-emerald-300 text-center">
            {stage === 'tested'
              ? `🎉 Bridge Strength 100%! ${sortedLens.join(' m, ')} m is ${round.type}!`
              : `✓ Beams lock! (${sortedLens[0]} + ${sortedLens[1]} = ${sortedLens[0] + sortedLens[1]} > ${sortedLens[2]}). Classify by sides:`}
          </p>

          <div className="grid grid-cols-3 gap-2">
            {SIDE_CHOICES.map((c) => {
              const isSelected = classifyPick === c.id;
              const isRight = stage === 'tested' && c.id === round.type;
              return (
                <button
                  key={c.id}
                  disabled={stage === 'tested'}
                  onClick={() => handleClassify(c.id)}
                  className={`p-2.5 rounded-xl border-2 text-center cursor-pointer transition ${
                    isRight
                      ? 'border-emerald-400 bg-emerald-950/80 text-emerald-200'
                      : isSelected && classifyWrong
                      ? 'border-rose-400 bg-rose-950/80 text-rose-200'
                      : 'border-white/15 bg-white/5 text-slate-100 hover:border-amber-400'
                  }`}
                >
                  <div className="font-display font-black text-sm sm:text-base">{c.id}</div>
                  <div className="text-xs text-slate-300 font-bold">{c.desc}</div>
                </button>
              );
            })}
          </div>

          {classifyWrong && stage === 'classify' && (
            <p className="text-sm font-bold text-rose-300 text-center">
              ❌ Compare {sortedLens.join(' m, ')} m — how many sides are equal?
            </p>
          )}

          {stage === 'tested' && (
            <button
              onClick={handleNext}
              className="btn-gold text-sm sm:text-base font-black py-2.5 rounded-full w-full cursor-pointer"
            >
              {roundIdx + 1 >= ROUNDS.length ? 'Finish Station B ✓' : 'Next Bridge Span →'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
