// src/features/practice/GuidedPractice.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QuestionCard from './QuestionCard.jsx';
import FeedbackOverlay from '../../components/FeedbackOverlay.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';
import { CORRECT_NARRATIONS, WRONG_NARRATIONS } from '../../utils/narration.js';

export default function GuidedPractice({ questions, worldAccent, onComplete, onAnswerRecorded, playNarration }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [popups, setPopups] = useState([]);

  const question = questions[index];
  const isLast = index >= questions.length - 1;

  const handleConfirm = () => {
    if (selected == null || confirmed) return;
    const ok = selected === question.correctAnswer;
    setConfirmed(true);
    setShowFeedback(true);
    if (ok) {
      sounds.correct();
      playNarration?.([CORRECT_NARRATIONS[index % CORRECT_NARRATIONS.length]]);
      const gained = XP_REWARDS.CORRECT;
      setXp((x) => x + gained);
      setCorrect((c) => c + 1);
      onAnswerRecorded?.({ isCorrect: true, xpDelta: gained });
      setPopups((p) => [...p, { id: Date.now(), amount: gained, x: '50%', y: '40%' }]);
      setTimeout(() => setPopups((p) => p.slice(1)), 1400);
    } else {
      sounds.wrong();
      playNarration?.([WRONG_NARRATIONS[index % WRONG_NARRATIONS.length]]);
      onAnswerRecorded?.({ isCorrect: false, xpDelta: 0 });
    }
  };

  const handleDismiss = () => {
    setShowFeedback(false);
    if (isLast) {
      onComplete?.({ xp, correct, total: questions.length });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setConfirmed(false);
  };

  if (!question) return null;

  return (
    <div className="w-full max-w-4xl flex flex-col gap-2 flex-1 min-h-0 overflow-hidden">
      <div className="hud shrink-0">
        <div className="hud-item">📝 {index + 1} / {questions.length}</div>
        <div className="hud-item">⭐ {xp} XP</div>
        <div className="hud-item">✅ {correct}</div>
      </div>

      <div className="progress-bar-track shrink-0">
        <div className="progress-bar-fill" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            className="flex-1 min-h-0 flex flex-col"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
          >
            <QuestionCard
              question={question}
              selected={selected}
              confirmed={confirmed}
              onSelect={(v) => { sounds.click(); setSelected(v); }}
              showHint
              worldAccent={worldAccent}
              actionButton={
                !confirmed && (
                  <Button variant="primary" size="sm" onClick={handleConfirm} disabled={selected == null}>
                    Check Answer ✓
                  </Button>
                )
              }
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question?.correctAnswer}
        message={selected === question?.correctAnswer ? "Excellent! You've got it! 🎉" : 'Not quite — check the clue below!'}
        explanation={confirmed ? question?.explanation : null}
        onDismiss={handleDismiss}
        autoAdvanceMs={selected === question?.correctAnswer ? 2200 : undefined}
      />
      <XPPopup popups={popups} />
    </div>
  );
}
