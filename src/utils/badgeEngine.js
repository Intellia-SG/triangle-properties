// src/utils/badgeEngine.js — Central gamification badge evaluator
import { BADGES } from '../config/worlds.config.js';

export { BADGES };

export function checkBadges(state = {}) {
  const unlocked = [];
  const currentBadges = state.badges || [];

  const {
    totalCorrect = 0,
    totalAnswered = 0,
    streak = 0,
    bestStreak = 0,
    simCompleted = [],
    worldResults = [],
    bossesDefeated = 0,
    journeyComplete = false,
  } = state;

  const effectiveStreak = Math.max(streak, bestStreak);

  if (totalCorrect >= 1 && !currentBadges.includes('first_triangle')) {
    unlocked.push(BADGES.find((b) => b.id === 'first_triangle'));
  }
  if (effectiveStreak >= 5 && !currentBadges.includes('hot_streak')) {
    unlocked.push(BADGES.find((b) => b.id === 'hot_streak'));
  }
  if (simCompleted.length >= 3 && simCompleted.slice(0, 3).every(Boolean) && !currentBadges.includes('mission_star')) {
    unlocked.push(BADGES.find((b) => b.id === 'mission_star'));
  }
  if (totalAnswered >= 5 && totalCorrect / totalAnswered >= 0.8 && !currentBadges.includes('triangle_master')) {
    unlocked.push(BADGES.find((b) => b.id === 'triangle_master'));
  }
  if (worldResults.some((r) => (r || 0) >= 3) && !currentBadges.includes('perfect_triangle')) {
    unlocked.push(BADGES.find((b) => b.id === 'perfect_triangle'));
  }
  if (bossesDefeated >= 1 && !currentBadges.includes('boss_slayer')) {
    unlocked.push(BADGES.find((b) => b.id === 'boss_slayer'));
  }
  if (journeyComplete && !currentBadges.includes('full_journey')) {
    unlocked.push(BADGES.find((b) => b.id === 'full_journey'));
  }

  return unlocked.filter(Boolean);
}
