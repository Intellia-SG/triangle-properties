// src/features/simulate/simulations/KiteBuilderMission.jsx
// 🪁 Kite Builder Mission — build Maya & Rohan's kite frame by snapping
// the correct missing angle into place. Tapping an angle chip previews
// it live in the diagram before you lock it in, and a correct build
// launches the kite with a little flight animation.
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import AngleSumDiagram from '../../../components/AngleSumDiagram.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;
const SLOTS = ['angleA', 'angleB', 'angleC'];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randMultiple(min, max, step) { const n = Math.floor((max - min) / step); return min + step * randInt(0, n); }

function genRound() {
  let a, b, c, guard = 0;
  do {
    a = randMultiple(20, 140, 5);
    b = randMultiple(20, 140, 5);
    c = 180 - a - b;
    guard++;
  } while ((c < 10 || c > 150) && guard < 40);
  if (c < 10 || c > 150) { a = 60; b = 60; c = 60; }
  const missing = SLOTS[Math.floor(Math.random() * SLOTS.length)];
  const vals = { angleA: a, angleB: b, angleC: c };
  return { angleA: a, angleB: b, angleC: c, missing, correct: vals[missing] };
}

function classify(a, b, c) {
  if ([a, b, c].some((x) => x === 90)) return 'Right';
  if ([a, b, c].some((x) => x > 90)) return 'Obtuse';
  return 'Acute';
}

function genOptions(correct) {
  const opts = new Set([correct]);
  const offsets = [5, -5, 10, -10, 15, -15].sort(() => Math.random() - 0.5);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c > 0 && c < 180) opts.add(c);
  }
  while (opts.size < 4) opts.add(Math.max(5, correct + randInt(1, 4) * 5));
  return [...opts].sort(() => Math.random() - 0.5);
}

export default function KiteBuilderMission({ onComplete }) {
  const [round, setRound] = useState(0);
  const [setup, setSetup] = useState(null);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [launched, setLaunched] = useState(false);

  const newRound = () => {
    const s = genRound();
    setSetup(s);
    setOptions(genOptions(s.correct));
    setSelected(null);
    setConfirmed(false);
    setLaunched(false);
  };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const isCorrect = selected === setup.correct;
  const finalAngles = { angleA: setup.angleA, angleB: setup.angleB, angleC: setup.angleC };
  if (confirmed) finalAngles[setup.missing] = setup.correct; // always reveal the true value once locked in
  const triangleType = classify(finalAngles.angleA, finalAngles.angleB, finalAngles.angleC);

  const tapChip = (opt) => {
    if (confirmed) return;
    sounds.click();
    setSelected(opt);
  };

  const handleConfirm = () => {
    if (selected == null || confirmed) return;
    setConfirmed(true);
    if (isCorrect) {
      sounds.correct();
      setScore((s) => s + 1);
      setTimeout(() => setLaunched(true), 300);
    } else {
      sounds.wrong();
    }
  };

  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) { onComplete?.(score); return; }
    setRound(next);
    newRound();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        fontSize: '0.78rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Build {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">
        {confirmed
          ? (isCorrect ? 'The kite frame is balanced!' : 'That angle doesn\u2019t quite fit — here\u2019s the correct one.')
          : 'Tap the angle piece that completes the kite frame — remember, every triangle sums to 180°!'}
      </p>

      <div style={{ position: 'relative' }}>
        <AnimatePresence>
          {launched && (
            <motion.div
              initial={{ opacity: 0, y: 0, x: 0, rotate: 0, scale: 1 }}
              animate={{ opacity: [1, 1, 0], y: -140, x: 60, rotate: 18, scale: 1.15 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              style={{ position: 'absolute', top: 10, left: '38%', fontSize: '2.2rem', zIndex: 5 }}
            >
              🪁
            </motion.div>
          )}
        </AnimatePresence>
        <AngleSumDiagram
          angleA={finalAngles.angleA}
          angleB={finalAngles.angleB}
          angleC={finalAngles.angleC}
          missing={confirmed ? 'none' : setup.missing}
          previewValue={!confirmed ? selected : null}
          animated
        />
        <div style={{
          textAlign: 'center',
          fontFamily: 'var(--font-display)',
          fontSize: '0.9rem',
          fontWeight: 800,
          color: 'var(--gold)',
          marginTop: '4px',
          marginBottom: '8px'
        }}>
          🎯 Target: angles must sum to 180°
        </div>
      </div>

      <div className="options-grid">
        {options.map((opt) => {
          let cls = 'option-btn';
          if (confirmed) {
            if (opt === setup.correct) cls += ' correct';
            else if (opt === selected) cls += ' wrong';
            else cls += ' disabled';
          } else if (selected === opt) cls += ' selected';
          return (
            <button key={opt} className={cls} onClick={() => tapChip(opt)} disabled={confirmed}>
              {opt}°
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleConfirm} disabled={selected == null} style={{ width: '100%' }}>
            Snap It In ✓
          </Button>
        ) : (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', textAlign: 'center',
            }}>
              {isCorrect
                ? `🪁 Kite ready to fly! This frame is a ${triangleType} triangle.`
                : `❌ The missing angle was ${setup.correct}°. This frame is a ${triangleType} triangle.`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish Mission ⭐' : 'Next Kite →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
