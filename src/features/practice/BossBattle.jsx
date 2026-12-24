// src/features/practice/BossBattle.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QuestionCard from './QuestionCard.jsx';
import FeedbackOverlay from '../../components/FeedbackOverlay.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';
import {
  bossBattleNarration,
  bossWinNarration,
  CORRECT_NARRATIONS,
  WRONG_NARRATIONS,
} from '../../utils/narration.js';

export default function BossBattle({ questions, world, worldAccent, onComplete, playNarration, onAnswerRecorded }) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [lives, setLives] = useState(3);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lost, setLost] = useState(false);
  const [popups, setPopups] = useState([]);

  const boss = world?.boss ?? { name: 'Triangle Boss', emoji: '👑', reward: 'Boss Badge 👑' };
  const question = questions[index];
  const isLast = index >= questions.length - 1;

  const handleConfirm = () => {
    if (selected == null || confirmed) return;
    const isCorrect = selected === question.correctAnswer;
    setConfirmed(true);
    setShowFeedback(true);

    if (isCorrect) {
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
      setLives((l) => Math.max(0, l - 1));
      onAnswerRecorded?.({ isCorrect: false, xpDelta: 0 });
    }
  };

  const handleDismiss = () => {
    setShowFeedback(false);
    if (lives <= 0) {
      setLost(true);
      return;
    }
    if (isLast) {
      const wonBattle = correct > 0 && lives > 0;
      if (wonBattle) {
        sounds.badge();
        playNarration?.(bossWinNarration());
        onComplete?.({
          xp: xp + XP_REWARDS.BOSS_WIN,
          correct,
          total: questions.length,
          boss: true,
          bossWon: true,
        });
      } else {
        onComplete?.({ xp, correct, total: questions.length, boss: true, lost: true });
      }
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setConfirmed(false);
  };

  if (!started) {
    return (
      <div className="w-full max-w-lg bg-[#1c0b3b]/95 border-2 border-rose-500/60 rounded-3xl p-6 text-center shadow-2xl my-auto">
        <motion.div
          className="text-6xl mb-2 inline-block"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.6 }}
        >
          {boss.emoji}
        </motion.div>
        <div className="inline-block bg-rose-950/80 border border-rose-400/50 text-rose-300 text-xs font-bold px-3 py-0.5 rounded-full mb-2 uppercase tracking-wider">
          👑 Boss Challenge
        </div>
        <h2 className="font-display font-black text-2xl sm:text-3xl text-amber-300 mb-2">
          {boss.name}
        </h2>
        <p className="text-slate-200 text-sm font-bold mb-4 leading-relaxed">
          Answer {questions.length} questions with 3 lives ❤️❤️❤️ to defeat {boss.name} and earn{' '}
          <span className="text-amber-300">{boss.reward}</span>!
        </p>
        <div className="conversion-fact-box mb-5 text-sm">
          🔑 Remember: <span className="mass-value">Angle A + Angle B + Angle C = 180°</span>
        </div>
        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            sounds.click();
            playNarration?.(bossBattleNarration());
            setStarted(true);
          }}
        >
          Begin Boss Battle! ⚔️
        </Button>
      </div>
    );
  }

  if (lost) {
    return (
      <div className="w-full max-w-md bg-[#1c0b3b]/95 border-2 border-rose-500/60 rounded-3xl p-6 text-center shadow-2xl my-auto">
        <div className="text-6xl mb-2">💔</div>
        <h3 className="font-display font-black text-2xl text-rose-300 mb-2">
          Out of Lives!
        </h3>
        <p className="text-slate-200 text-sm font-bold mb-4">
          You answered {correct} / {questions.length} correctly against {boss.name}.
        </p>
        <Button
          variant="primary"
          onClick={() => onComplete?.({ xp, correct, total: questions.length, boss: true, lost: true })}
        >
          See Result &amp; Retry
        </Button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="w-full max-w-4xl flex flex-col gap-2 flex-1 min-h-0 overflow-hidden">
      <div className="hud shrink-0">
        <div className="hud-item">
          {'❤️'.repeat(lives)}{'🖤'.repeat(3 - lives)}
        </div>
        <div className="hud-item">⭐ {xp} XP</div>
        <div className="hud-item">📝 {index + 1} / {questions.length}</div>
      </div>

      {/* Boss HP bar */}
      <div className="shrink-0">
        <div className="flex items-center justify-between text-xs font-display font-bold mb-1">
          <span>{boss.emoji} {boss.name}</span>
          <span className="text-rose-300">{questions.length - correct} HP left</span>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{
              width: `${((questions.length - correct) / questions.length) * 100}%`,
              background: 'linear-gradient(90deg, var(--red), #fb7185)',
            }}
          />
        </div>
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
              showHint={false}
              worldAccent={worldAccent}
              actionButton={
                !confirmed && (
                  <Button variant="primary" size="sm" onClick={handleConfirm} disabled={selected == null}>
                    Answer! ⚔️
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
        message={selected === question?.correctAnswer ? 'Direct hit! Well done! 🎉' : 'Not quite! Watch your lives!'}
        explanation={confirmed ? question?.explanation : null}
        onDismiss={handleDismiss}
        autoAdvanceMs={selected === question?.correctAnswer ? 2100 : undefined}
      />

      <XPPopup popups={popups} />
    </div>
  );
}
