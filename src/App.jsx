// src/App.jsx
import React, { useReducer, useState, useEffect, useCallback } from 'react';
import TopNav          from './components/TopNav.jsx';
import IntroScreen     from './components/IntroScreen.jsx';
import WonderPhase     from './features/wonder/WonderPhase.jsx';
import StoryPhase      from './features/story/StoryPhase.jsx';
import SimulatePhase   from './features/simulate/SimulatePhase.jsx';
import PracticePhase   from './features/practice/PracticePhase.jsx';
import ReflectPhase, { CelebrationScreen } from './features/reflect/ReflectPhase.jsx';

import { useAudio } from './core/audio/useAudio.js';
import { resetSession } from './core/questions/questionFactory.js';
import { checkBadges } from './utils/badgeEngine.js';

const INITIAL_STATE = {
  phase: 'intro', // 'intro' | 'wonder' | 'story' | 'simulate' | 'practice' | 'reflect' | 'celebration'
  simCompleted: [false, false, false],
  worldResults: Array(10).fill(null),
  xp: 0,
  streak: 0,
  bestStreak: 0,
  badges: [],
  totalCorrect: 0,
  totalAnswered: 0,
  bossesDefeated: 0,
  journeyComplete: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.payload };

    case 'COMPLETE_SIM_STATION': {
      const idx = action.payload;
      const updated = [...state.simCompleted];
      const wasDone = updated[idx];
      updated[idx] = true;
      return {
        ...state,
        simCompleted: updated,
        xp: wasDone ? state.xp : state.xp + 20,
      };
    }

    case 'UPDATE_SCORE': {
      const { xpDelta = 0, isCorrect, newBadges = [], worldIdx, stars, bossWon } = action.payload || {};
      let nextStreak = state.streak;
      let nextBest = state.bestStreak;
      let nextCorrect = state.totalCorrect;
      let nextAnswered = state.totalAnswered;
      let nextBosses = state.bossesDefeated;

      if (isCorrect !== undefined) {
        if (isCorrect) {
          nextStreak += 1;
          nextBest = Math.max(nextBest, nextStreak);
          nextCorrect += 1;
        } else {
          nextStreak = 0;
        }
        nextAnswered += 1;
      }

      if (bossWon) nextBosses += 1;

      const nextResults = [...state.worldResults];
      if (worldIdx !== undefined && stars !== undefined) {
        nextResults[worldIdx] = Math.max(nextResults[worldIdx] || 0, stars);
      }

      return {
        ...state,
        xp: state.xp + xpDelta,
        streak: nextStreak,
        bestStreak: nextBest,
        totalCorrect: nextCorrect,
        totalAnswered: nextAnswered,
        bossesDefeated: nextBosses,
        worldResults: nextResults,
        badges: Array.from(new Set([...state.badges, ...newBadges])),
      };
    }

    case 'COMPLETE_JOURNEY':
      return { ...state, journeyComplete: true, phase: 'celebration' };

    case 'RESET_SESSION':
      return { ...INITIAL_STATE };

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);
  const [slideInfo, setSlideInfo] = useState(null);
  const { audioEnabled, toggleAudio, playNarration, stop } = useAudio();

  useEffect(() => {
    const newlyUnlocked = checkBadges(state);
    if (newlyUnlocked.length > 0) {
      dispatch({
        type: 'UPDATE_SCORE',
        payload: { newBadges: newlyUnlocked.map((b) => b.id) },
      });
    }
  }, [
    state.totalCorrect,
    state.totalAnswered,
    state.bestStreak,
    state.simCompleted,
    state.worldResults,
    state.bossesDefeated,
    state.journeyComplete,
    state.badges,
  ]);

  const goPhase = useCallback((targetPhase) => {
    stop();
    if (targetPhase !== 'story') setSlideInfo(null);
    dispatch({ type: 'SET_PHASE', payload: targetPhase });
  }, [stop]);

  const goHome = useCallback(() => {
    stop();
    resetSession();
    setSlideInfo(null);
    dispatch({ type: 'RESET_SESSION' });
  }, [stop]);

  const handleSlideChange = useCallback((current, total) => {
    setSlideInfo({ current, total });
  }, []);

  const totalStars = state.worldResults.reduce((a, b) => a + (b || 0), 0);
  const hasProgress = state.xp > 0 || totalStars > 0 || state.badges.length > 0 || state.simCompleted.some(Boolean);
  const audioProps = { playNarration, stop, audioEnabled };

  return (
    <div className="app-container">
      {state.phase !== 'intro' && state.phase !== 'celebration' && (
        <TopNav
          phase={state.phase}
          muted={!audioEnabled}
          onToggleMute={toggleAudio}
          onHome={goHome}
          onGoPhase={goPhase}
          slideInfo={state.phase === 'story' ? slideInfo : null}
          hasProgress={hasProgress}
        />
      )}

      <main className="app-main flex-1 flex flex-col min-h-0 w-full overflow-hidden relative z-10">
        {state.phase === 'intro' && (
          <IntroScreen onBegin={() => goPhase('wonder')} {...audioProps} />
        )}

        {state.phase === 'wonder' && (
          <WonderPhase onComplete={() => goPhase('story')} {...audioProps} />
        )}

        {state.phase === 'story' && (
          <StoryPhase
            onComplete={() => goPhase('simulate')}
            onSlideChange={handleSlideChange}
            {...audioProps}
          />
        )}

        {state.phase === 'simulate' && (
          <SimulatePhase
            simCompleted={state.simCompleted}
            onCompleteStation={(idx) => dispatch({ type: 'COMPLETE_SIM_STATION', payload: idx })}
            onComplete={() => goPhase('play')}
            {...audioProps}
          />
        )}

        {state.phase === 'play' && (
          <PracticePhase
            xp={state.xp}
            streak={state.streak}
            badges={state.badges}
            worldResults={state.worldResults}
            onUpdateScore={(payload) => dispatch({ type: 'UPDATE_SCORE', payload })}
            onComplete={() => goPhase('reflect')}
            {...audioProps}
          />
        )}

        {state.phase === 'reflect' && (
          <ReflectPhase
            xp={state.xp}
            stars={totalStars}
            bestStreak={state.bestStreak}
            badges={state.badges}
            worldResults={state.worldResults}
            onComplete={() => dispatch({ type: 'COMPLETE_JOURNEY' })}
            {...audioProps}
          />
        )}

        {state.phase === 'celebration' && (
          <CelebrationScreen
            xp={state.xp}
            stars={totalStars}
            bestStreak={state.bestStreak}
            onRestart={goHome}
            {...audioProps}
          />
        )}
      </main>
    </div>
  );
}
