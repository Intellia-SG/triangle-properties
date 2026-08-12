// src/features/simulate/simulations/BridgeTrussMission.jsx
// 🌉 Bridge Truss Mission — pick exactly 3 of 4 beams to build a working
// triangular truss. Picking a beam combo that can't actually close into a
// triangle collapses the bridge (a real, if simplified, taste of the
// triangle inequality); a valid pick then asks you to classify it by
// its sides before the bridge locks in with a strength-meter payoff.
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function classifySides(a, b, c) {
  if (a === b && b === c) return 'Equilateral';
  if (a === b || b === c || a === c) return 'Isosceles';
  return 'Scalene';
}

function genRound() {
  const kind = pick(['equilateral', 'isosceles', 'scalene']);
  const base = randInt(4, 12);
  let a, b, c;
  if (kind === 'equilateral') { a = b = c = base; }
  else if (kind === 'isosceles') {
    const leg = base;
    let unequal = leg + (Math.random() < 0.5 ? 1 : -1) * randInt(1, Math.max(1, Math.floor(leg / 2)));
    if (unequal <= 0) unequal = leg + 2;
    [a, b, c] = [leg, leg, unequal];
  } else {
    a = base; b = a + randInt(1, 5); c = b + randInt(1, 5);
  }
  const sortedDesc = [a, b, c].sort((x, y) => y - x);
  const trap = sortedDesc[0] + sortedDesc[1] + randInt(2, 6);
  const beams = shuffle([a, b, c, trap]).map((len, i) => ({ id: i, len }));
  return { beams, validTriple: [a, b, c] };
}

const CLASSIFY_OPTIONS = ['Equilateral', 'Isosceles', 'Scalene', 'Right'];

export default function BridgeTrussMission({ onComplete }) {
  const [round, setRound] = useState(0);
  const [setup, setSetup] = useState(null);
  const [chosenIds, setChosenIds] = useState([]);
  const [stage, setStage] = useState('selecting'); // selecting | collapsed | classifying | done
  const [classifyPick, setClassifyPick] = useState(null);
  const [classifyConfirmed, setClassifyConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [shake, setShake] = useState(false);

  const newRound = () => {
    setSetup(genRound());
    setChosenIds([]);
    setStage('selecting');
    setClassifyPick(null);
    setClassifyConfirmed(false);
    setShake(false);
  };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const correctType = classifySides(...setup.validTriple);
  const isClassifyCorrect = classifyPick === correctType;

  const toggleBeam = (id) => {
    if (stage !== 'selecting') return;
    sounds.click();
    setChosenIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      const next = [...prev, id];
      if (next.length === 3) evaluateTriple(next);
      return next;
    });
  };

  const evaluateTriple = (ids) => {
    const lens = ids.map((id) => setup.beams.find((b) => b.id === id).len).sort((a, b) => b - a);
    const valid = lens[0] < lens[1] + lens[2];
    setTimeout(() => {
      if (valid) {
        sounds.correct();
        setStage('classifying');
      } else {
        sounds.wrong();
        setShake(true);
        setStage('collapsed');
        setTimeout(() => setShake(false), 500);
      }
    }, 250);
  };

  const retrySelection = () => { setChosenIds([]); setStage('selecting'); };

  const confirmClassify = () => {
    if (!classifyPick || classifyConfirmed) return;
    setClassifyConfirmed(true);
    if (isClassifyCorrect) { sounds.correct(); setScore((s) => s + 1); }
    else sounds.wrong();
    setStage('done');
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
        <span>Truss {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">
        {stage === 'selecting' && 'Tap exactly 3 beams that can close up into a real triangle!'}
        {stage === 'collapsed' && 'Those three beams can\u2019t form a triangle — the longest one is too long!'}
        {stage === 'classifying' && 'The truss holds! Now classify it by its sides.'}
        {stage === 'done' && (isClassifyCorrect ? 'Bridge locked in and ready for the festival crowd!' : 'Bridge holds, but double-check that classification.')}
      </p>

      <div style={{
        fontSize: '0.9rem',
        fontWeight: 800,
        textAlign: 'center',
        marginBottom: '8px',
        color: 'var(--color-text)',
      }}>
        ✅ Pick 3 beams that can close into a triangle
      </div>

      <motion.div
        animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
        transition={{ duration: 0.4 }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 10 }}
      >
        {setup.beams.map((beam) => {
          const isChosen = chosenIds.includes(beam.id);
          let cls = 'option-btn';
          if (stage === 'collapsed' && isChosen) cls += ' wrong';
          else if (isChosen) cls += ' selected';
          const disabled = stage !== 'selecting';
          return (
            <button key={beam.id} className={cls} onClick={() => toggleBeam(beam.id)} disabled={disabled}>
              🪵 {beam.len} cm
            </button>
          );
        })}
      </motion.div>

      {stage === 'collapsed' && (
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <Button variant="outline" size="sm" onClick={retrySelection}>🔁 Try Different Beams</Button>
        </div>
      )}

      {(stage === 'classifying' || stage === 'done') && (
        <div className="options-grid">
          {CLASSIFY_OPTIONS.map((opt) => {
            let cls = 'option-btn';
            if (classifyConfirmed) {
              if (opt === correctType) cls += ' correct';
              else if (opt === classifyPick) cls += ' wrong';
              else cls += ' disabled';
            } else if (classifyPick === opt) cls += ' selected';
            return (
              <button key={opt} className={cls} onClick={() => !classifyConfirmed && setClassifyPick(opt)} disabled={classifyConfirmed}>
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {stage === 'done' && (
        <div style={{ marginTop: 8 }}>
          <div style={{ height: 10, borderRadius: 6, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: isClassifyCorrect ? '100%' : '55%' }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              style={{ height: '100%', background: isClassifyCorrect ? 'var(--green, #00e676)' : 'var(--red, #ff5252)' }}
            />
          </div>
          <div style={{ fontSize: '0.72rem', textAlign: 'center', marginTop: 4, color: 'var(--color-text-muted)' }}>
            Bridge Strength
          </div>
        </div>
      )}

      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {stage === 'classifying' && (
          <Button variant="primary" size="sm" onClick={confirmClassify} disabled={!classifyPick} style={{ width: '100%' }}>
            Lock In Truss ✓
          </Button>
        )}
        {stage === 'done' && (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isClassifyCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isClassifyCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', textAlign: 'center',
            }}>
              {isClassifyCorrect ? '🌉 Bridge holds! Perfect classification.' : `❌ This truss is actually ${correctType}.`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish Mission ⭐' : 'Next Truss →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
