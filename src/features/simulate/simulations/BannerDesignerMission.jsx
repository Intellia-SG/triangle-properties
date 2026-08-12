// src/features/simulate/simulations/BannerDesignerMission.jsx
// 🎏 Banner Designer Mission — measure the ribbon trim needed for the
// Kite Festival's triangular banners (perimeter = side + side + side).
// A correct answer unfurls the banner with a little flourish.
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import NumberPad from '../../../components/NumberPad.jsx';
import TriangleDiagram from '../../../components/TriangleDiagram.jsx';
import { sounds } from '../../../utils/audio.js';

const ROUNDS = 3;
const FLAG_COLOURS = ['#ff7043', '#4caf50', '#0ea5e9', '#e91e63', '#ffd54f'];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genRound() {
  const a = randInt(5, 35);
  const b = randInt(5, 35);
  const c = randInt(5, 35);
  return { a, b, c, perimeter: a + b + c };
}

export default function BannerDesignerMission({ onComplete }) {
  const [round, setRound] = useState(0);
  const [setup, setSetup] = useState(null);
  const [value, setValue] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [unfurled, setUnfurled] = useState(false);

  const newRound = () => {
    setSetup(genRound());
    setValue('');
    setConfirmed(false);
    setUnfurled(false);
  };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const isCorrect = Number(value) === setup.perimeter;
  const flagColour = FLAG_COLOURS[round % FLAG_COLOURS.length];

  const typedVal = Number(value) || 0;
  const targetVal = setup.perimeter;
  let progressPct = 0;
  if (targetVal > 0) {
    progressPct = Math.min(100, (typedVal / targetVal) * 100);
  }

  let progressColor = 'var(--gold)';
  if (typedVal === targetVal) {
    progressColor = '#00e676';
  } else if (typedVal > targetVal) {
    progressColor = '#ff5252';
    progressPct = 100;
  }

  const handleSubmit = () => {
    if (!value || confirmed) return;
    setConfirmed(true);
    if (isCorrect) {
      sounds.correct();
      setScore((s) => s + 1);
      setTimeout(() => setUnfurled(true), 200);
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
        <span>Banner {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">How much ribbon trim is needed to go all the way around this banner?</p>

      <TriangleDiagram labelMode="sides" sideA={setup.a} sideB={setup.b} sideC={setup.c} />

      <div className="number-sentence" style={{ marginTop: 4 }}>
        <span className="ns-num">{setup.a}</span>
        <span className="ns-op">+</span>
        <span className="ns-num">{setup.b}</span>
        <span className="ns-op">+</span>
        <span className="ns-num">{setup.c}</span>
        <span className="ns-op">=</span>
        <span className="ns-blank">{value || '?'}</span>
      </div>

      {/* Perimeter Progress Bar */}
      <div style={{ width: '100%', height: '8px', borderRadius: '4px', background: 'rgba(255,255,255,0.1)', marginTop: '8px', overflow: 'hidden' }}>
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: progressColor,
            transition: 'width 0.2s ease, background-color 0.2s ease',
          }}
        />
      </div>

      <div style={{ position: 'relative', minHeight: 34, margin: '8px 0' }}>
        <AnimatePresence>
          {unfurled && (
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              style={{
                transformOrigin: 'left center',
                height: 30,
                borderRadius: 6,
                background: `linear-gradient(90deg, ${flagColour}, ${flagColour}aa)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.8rem', color: '#1a1a2e',
              }}
            >
              🎏 Banner unfurled! {setup.perimeter} cm of ribbon used
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!confirmed && <NumberPad value={value} onChange={setValue} onSubmit={handleSubmit} />}

      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleSubmit} disabled={!value} style={{ width: '100%' }}>
            Trim Ribbon ✓
          </Button>
        ) : (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', textAlign: 'center',
            }}>
              {isCorrect ? '🎉 Perfect! The banner is ready for the festival!' : `❌ You need ${setup.perimeter} cm of ribbon.`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish Mission ⭐' : 'Next Banner →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
