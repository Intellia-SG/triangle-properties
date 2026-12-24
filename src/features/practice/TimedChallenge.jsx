// src/features/practice/TimedChallenge.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QuestionCard from './QuestionCard.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';
import { CORRECT_NARRATIONS, WRONG_NARRATIONS } from '../../utils/narration.js';

const TIME_LIMIT = 60;

export default function TimedChallenge({ questions, worldAccent, onComplete, onAnswerRecorded, playNarration }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [finished, setFinished] = useState(false);
  const [popups, setPopups] = useState([]);

  const timerRef = useRef(null);
  const advanceRef = useRef(null);
  const completedRef = useRef(false);
  const scoreRef = useRef({ xp: 0, correct: 0 });
  scoreRef.current = { xp, correct };

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(advanceRef.current);
    };
  }, []);

  useEffect(() => {
    if (finished && !completedRef.current) {
      completedRef.current = true;
      clearInterval(timerRef.current);
      clearTimeout(advanceRef.current);
      onComplete?.({
        xp: scoreRef.current.xp,
        correct: scoreRef.current.correct,
        total: questions.length,
        timed: true,
      });
    }
  }, [finished, questions.length, onComplete]);

  const question = questions[index];
  const timerColor = timeLeft <= 10 ? 'var(--red)' : timeLeft <= 20 ? 'var(--gold)' : 'var(--green)';
  const timerPct = (timeLeft / TIME_LIMIT) * 100;

  const handleConfirm = () => {
    if (selected == null || confirmed || finished) return;
    const isCorrect = selected === question.correctAnswer;
    setConfirmed(true);
    if (isCorrect) {
      sounds.correct();
      playNarration?.([CORRECT_NARRATIONS[index % CORRECT_NARRATIONS.length]]);
      const gained = XP_REWARDS.CORRECT + 5;
      setXp((x) => x + gained);
      setCorrect((c) => c + 1);
      onAnswerRecorded?.({ isCorrect: true, xpDelta: gained });
      setPopups((p) => [...p, { id: Date.now(), amount: gained, x: '50%', y: '40%' }]);
      setTimeout(() => setPopups((p) => p.slice(1)), 1200);
    } else {
      sounds.wrong();
      playNarration?.([WRONG_NARRATIONS[index % WRONG_NARRATIONS.length]]);
      onAnswerRecorded?.({ isCorrect: false, xpDelta: 0 });
    }

    advanceRef.current = setTimeout(() => {
      if (index + 1 >= questions.length) {
        setFinished(true);
      } else {
        setIndex((i) => i + 1);
        setSelected(null);
        setConfirmed(false);
      }
    }, 1100);
  };

  if (!question) return null;

  return (
    <div className="w-full max-w-4xl flex flex-col gap-2 flex-1 min-h-0 overflow-hidden">
      <div className="hud shrink-0">
        <div className="hud-item" style={{ color: timerColor, fontWeight: 800 }}>
          ⏱️ {timeLeft}s
        </div>
        <div className="hud-item">⭐ {xp} XP</div>
        <div className="hud-item">📝 {index + 1} / {questions.length}</div>
      </div>

      <div className="progress-bar-track shrink-0">
        <div
          className="progress-bar-fill"
          style={{
            width: `${timerPct}%`,
            background: `linear-gradient(90deg, ${timerColor}, ${timerColor}aa)`,
            transition: 'width 1s linear',
          }}
        />
      </div>

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            className="flex-1 min-h-0 flex flex-col"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
          >
            <QuestionCard
              question={question}
              selected={selected}
              confirmed={confirmed}
              onSelect={(v) => { sounds.click(); setSelected(v); }}
              showHint={false}
              worldAccent={worldAccent}
              actionButton={
                !confirmed && (
                  <Button variant="primary" size="sm" onClick={handleConfirm} disabled={selected == null || finished}>
                    Answer! ⚡
                  </Button>
                )
              }
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <XPPopup popups={popups} />
    </div>
  );
}
