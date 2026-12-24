// src/features/practice/PracticePhase.jsx (Play Phase)
import React, { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import FloatingSymbols from '../../components/FloatingSymbols.jsx';
import GuidedPractice      from './GuidedPractice.jsx';
import IndependentPractice from './IndependentPractice.jsx';
import TimedChallenge      from './TimedChallenge.jsx';
import BossBattle          from './BossBattle.jsx';
import Button              from '../../components/Button.jsx';
import { WORLDS, PRACTICE_MODES, BADGES, XP_REWARDS } from '../../config/worlds.config.js';
import { generateModeQuestions } from '../../core/questions/questionFactory.js';
import { calcStars } from '../../core/questions/questionBank.js';
import { sounds } from '../../utils/audio.js';
import { playIntroNarration, playWorldCompleteNarration } from '../../utils/narration.js';

function StarRow({ stars }) {
  return (
    <div className="star-rating text-base">
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < stars ? 'star-filled' : 'star-empty'}>⭐</span>
      ))}
    </div>
  );
}

function BadgesModal({ unlockedBadges = [], onClose }) {
  const unlockedSet = new Set(unlockedBadges);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md fade-in-up">
      <div className="w-full max-w-2xl bg-[#160b38]/95 border-2 border-purple-400/50 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-3 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎖️</span>
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">Geometry Badges</h2>
              <p className="text-xs text-slate-300 font-bold">
                {unlockedSet.size} of {BADGES.length} Badges Unlocked
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close badges"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto flex-1 p-1">
          {BADGES.map((b) => {
            const isUnlocked = unlockedSet.has(b.id);
            return (
              <div
                key={b.id}
                className={`p-3 rounded-2xl border-2 flex items-center gap-3 transition-all ${
                  isUnlocked
                    ? 'border-amber-400/60 bg-[#25154c]/90 text-white shadow-md'
                    : 'border-white/10 bg-[#100726]/50 text-slate-400 opacity-60'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                    isUnlocked ? 'bg-amber-400/20 border border-amber-400/40' : 'bg-white/5 border border-white/10'
                  }`}
                >
                  {isUnlocked ? b.icon : '🔒'}
                </div>
                <div className="text-left flex-1 min-w-0">
                  <h4 className="font-display font-extrabold text-xs sm:text-sm leading-tight truncate">
                    {b.name}
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function PracticePhase({
  onComplete,
  playNarration,
  stop,
  xp = 0,
  streak = 0,
  badges = [],
  worldResults = Array(10).fill(null),
  onUpdateScore,
}) {
  const [screen, setScreen] = useState('worlds');
  const [selectedWorld, setSelectedWorld] = useState(null);
  const [selectedMode, setSelectedMode] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [lastResult, setLastResult] = useState(null);
  const [showBadges, setShowBadges] = useState(false);

  useEffect(() => {
    playNarration?.(playIntroNarration());
    return () => stop?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);

  const handleWorldSelect = (w) => {
    sounds.click();
    setSelectedWorld(w);
    setScreen('modes');
  };

  const handleModeSelect = (m) => {
    sounds.click();
    stop?.();
    setSelectedMode(m);
    setQuestions(generateModeQuestions(selectedWorld.id, m.questionCount, { excludeHard: m.id === 'guided' }));
    setScreen('playing');
  };

  const handleAnswerRecorded = useCallback(({ isCorrect, xpDelta }) => {
    onUpdateScore?.({ isCorrect, xpDelta });
  }, [onUpdateScore]);

  const handleGameComplete = useCallback((result) => {
    setLastResult(result);
    const stars = calcStars(result.correct, result.total);
    onUpdateScore?.({
      worldIdx: selectedWorld.id,
      stars,
      xpDelta: result.bossWon ? XP_REWARDS.BOSS_WIN : 0,
      bossWon: Boolean(result.bossWon),
    });
    if (!result.bossWon && !result.lost) {
      playNarration?.(playWorldCompleteNarration());
    }
    setScreen('worldComplete');
  }, [selectedWorld, onUpdateScore, playNarration]);

  const renderGame = () => {
    const props = {
      questions,
      worldAccent: selectedWorld?.accent,
      onComplete: handleGameComplete,
      onAnswerRecorded: handleAnswerRecorded,
      playNarration,
    };
    switch (selectedMode?.id) {
      case 'guided':      return <GuidedPractice      {...props} />;
      case 'independent': return <IndependentPractice {...props} />;
      case 'timed':       return <TimedChallenge      {...props} />;
      case 'boss':        return <BossBattle          {...props} world={selectedWorld} />;
      default: return null;
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10 w-full h-full">
      <FloatingSymbols />

      <div className="w-full max-w-6xl h-full max-h-[calc(100dvh-var(--header-h,56px)-16px)] bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl p-3 sm:p-4 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-hidden">
        <div className="phase-band phase-band--play shrink-0" />

        {/* VIEW 1: 10 WORLDS GRID */}
        {screen === 'worlds' && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-hidden">
            <div className="w-full flex items-center justify-between flex-wrap gap-2 mb-3 shrink-0">
              <div className="flex items-center gap-2.5 text-left">
                <span className="text-2xl sm:text-3xl">🎯</span>
                <div>
                  <h2 className="font-display font-black text-lg sm:text-2xl text-emerald-200 leading-tight">
                    Play Geometry Worlds
                  </h2>
                  <p className="text-xs font-extrabold text-emerald-300">
                    10 Worlds · 100 Triangle Challenges · Choose any world!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => { sounds.click(); setShowBadges(true); }}
                  className="bg-[#14082c]/90 border border-purple-400/40 rounded-full px-3 py-1 flex items-center gap-1.5 shadow-md cursor-pointer hover:border-amber-400 transition text-xs font-display font-black text-white"
                >
                  <span>🎖️</span>
                  <span>{badges.length} Badges</span>
                </button>
                <div className="bg-[#14082c]/90 border border-amber-400/40 rounded-full px-3 py-1 flex items-center gap-1 text-xs font-display font-black text-amber-300">
                  <span>✨</span>
                  <span>{xp} XP</span>
                </div>
                <div className="bg-[#14082c]/90 border border-emerald-400/40 rounded-full px-3 py-1 flex items-center gap-1 text-xs font-display font-black text-white">
                  <span>⭐</span>
                  <span>{totalStars} / 30</span>
                </div>
                <button
                  onClick={() => { sounds.click(); onComplete?.(); }}
                  className="btn-gold text-xs font-black px-4 py-1.5 rounded-full cursor-pointer"
                >
                  Go to Reflect 📝
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 w-full flex-1 min-h-0 overflow-y-auto p-1">
              {WORLDS.map((world, idx) => {
                const stars = worldResults[world.id] ?? 0;
                const played = worldResults[world.id] != null;
                return (
                  <motion.button
                    key={world.id}
                    whileHover={{ y: -2, scale: 1.02 }}
                    onClick={() => handleWorldSelect(world)}
                    style={{ borderColor: `${world.accent}70` }}
                    className="p-2.5 sm:p-3 rounded-2xl border-2 bg-[#14082c]/95 flex flex-col items-center justify-between text-center cursor-pointer shadow-lg transition min-h-[125px]"
                  >
                    <div className="w-full flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span className="bg-white/10 px-2 py-0.5 rounded-md font-mono">W{idx + 1}</span>
                      <span style={{ color: world.accent }} className="font-extrabold">
                        {played ? `${stars}★` : 'OPEN'}
                      </span>
                    </div>
                    <span className="text-3xl my-1">{world.emoji}</span>
                    <div className="w-full">
                      <div className="font-display font-black text-xs sm:text-sm text-white truncate">
                        {world.name}
                      </div>
                      <div className="text-[10px] text-slate-300 line-clamp-1 mt-0.5">
                        {world.boss.name}
                      </div>
                    </div>
                    {played ? <StarRow stars={stars} /> : <span className="text-emerald-400 text-[11px] font-bold">Play →</span>}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 2: MODE SELECTOR */}
        {screen === 'modes' && selectedWorld && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 justify-between py-2">
            <div className="w-full flex items-center justify-between">
              <button
                onClick={() => { sounds.click(); setScreen('worlds'); }}
                className="bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full cursor-pointer transition"
              >
                ← All Worlds
              </button>
              <span className="text-xs font-display font-bold text-amber-300">
                🔥 Streak: {streak} · ✨ {xp} XP
              </span>
            </div>

            <div className="text-center my-2">
              <div className="text-4xl mb-1">{selectedWorld.emoji}</div>
              <h2 className="font-display font-black text-2xl sm:text-3xl" style={{ color: selectedWorld.accent }}>
                {selectedWorld.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 font-bold mt-1">{selectedWorld.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl my-auto">
              {PRACTICE_MODES.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => handleModeSelect(mode)}
                  className="p-4 rounded-2xl border-2 border-purple-400/35 bg-[#14082c]/95 hover:border-amber-400 hover:bg-[#20104a] text-left flex items-center gap-3.5 cursor-pointer transition shadow-lg"
                >
                  <span className="text-3xl shrink-0">{mode.icon}</span>
                  <div>
                    <div className="font-display font-black text-base text-white">{mode.name}</div>
                    <div className="text-xs text-slate-300 font-bold mt-0.5">{mode.desc}</div>
                  </div>
                </button>
              ))}
            </div>
            <div />
          </div>
        )}

        {/* VIEW 3: ACTIVE GAMEPLAY — Zero Scrolling */}
        {screen === 'playing' && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-hidden">
            <div className="w-full max-w-4xl flex items-center justify-between border-b border-white/10 pb-1.5 mb-2 shrink-0 gap-2">
              <button
                onClick={() => { sounds.click(); stop?.(); setScreen('modes'); }}
                className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full cursor-pointer transition"
              >
                ← Modes
              </button>
              <span className="font-display font-black text-xs sm:text-sm text-white truncate">
                {selectedWorld?.emoji} {selectedWorld?.name} ·{' '}
                <span style={{ color: selectedWorld?.accent }}>{selectedMode?.icon} {selectedMode?.name}</span>
              </span>
              <span className="text-xs font-display font-black text-amber-300">✨ {xp} XP</span>
            </div>

            {renderGame()}
          </div>
        )}

        {/* VIEW 4: WORLD COMPLETE */}
        {screen === 'worldComplete' && lastResult && selectedWorld && (
          <div className="flex-1 flex flex-col items-center justify-center w-full">
            <motion.div
              className="w-full max-w-md bg-[#14082c]/95 border-2 border-amber-400/50 rounded-3xl p-6 text-center shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <div className="text-5xl mb-2">{selectedWorld.emoji}</div>
              <h2 className="font-display font-black text-2xl text-amber-300 mb-2">
                {selectedWorld.name} Complete!
              </h2>
              <StarRow stars={calcStars(lastResult.correct, lastResult.total)} />
              <p className="my-3 text-base font-bold text-slate-100">
                {lastResult.correct} / {lastResult.total} correct · +{lastResult.xp} XP
              </p>
              {lastResult.bossWon && (
                <p className="text-amber-300 font-display font-black text-sm mb-3">
                  👑 Boss Defeated! +{XP_REWARDS.BOSS_WIN} Bonus XP
                </p>
              )}
              <div className="flex gap-2.5 justify-center flex-wrap mt-4">
                <Button variant="outline" size="sm" onClick={() => handleModeSelect(selectedMode)}>🔄 Play Again</Button>
                <Button variant="outline" size="sm" onClick={() => setScreen('worlds')}>🌍 Worlds</Button>
                <Button variant="primary" size="sm" onClick={onComplete}>📝 Reflect</Button>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {showBadges && <BadgesModal unlockedBadges={badges} onClose={() => setShowBadges(false)} />}
    </div>
  );
}
