// src/config/worlds.config.js
export const WORLDS = [
  { id: 0, name: 'Candy Land',     emoji: '🍬', accent: '#ff7043',
    description: 'Classify candy-flag triangles and find missing angles',
    boss: { name: 'Sugar Boss',    emoji: '🍭', reward: 'Candy Triangle Badge 🍬' } },
  { id: 1, name: 'Jungle Trek',    emoji: '🌴', accent: '#4caf50',
    description: 'Sort leaf-tent triangles by their sides and angles',
    boss: { name: 'Vine Boss',     emoji: '🐍', reward: 'Jungle Triangle Badge 🌴' } },
  { id: 2, name: 'Ocean Deep',     emoji: '🌊', accent: '#0ea5e9',
    description: 'Measure sail triangles before setting out to sea',
    boss: { name: 'Tide Boss',     emoji: '🐙', reward: 'Ocean Triangle Badge 🌊' } },
  { id: 3, name: 'Sky Islands',    emoji: '☁️', accent: '#ffd54f',
    description: 'Design perfectly balanced kite triangles among the clouds',
    boss: { name: 'Storm Boss',    emoji: '⛈️', reward: 'Sky Triangle Badge ☁️' } },
  { id: 4, name: 'Volcano Peak',   emoji: '🌋', accent: '#ef5350',
    description: 'Check warning-flag triangles near the rumbling volcano',
    boss: { name: 'Magma Boss',    emoji: '🔥', reward: 'Volcano Triangle Badge 🌋' } },
  { id: 5, name: 'Space Station',  emoji: '🚀', accent: '#9c27b0',
    description: 'Calculate angles on solar-wing triangles in orbit',
    boss: { name: 'Comet Boss',    emoji: '☄️', reward: 'Space Triangle Badge 🚀' } },
  { id: 6, name: 'Dragon Cave',    emoji: '🐉', accent: '#ff5722',
    description: 'Classify gem-facet triangles hidden in the treasure hoard',
    boss: { name: 'Ember Boss',    emoji: '🐲', reward: 'Dragon Triangle Badge 🐉' } },
  { id: 7, name: 'Crystal Tower',  emoji: '💎', accent: '#3f51b5',
    description: 'Study crystal-shard triangles glittering in the tower',
    boss: { name: 'Prism Boss',    emoji: '🔮', reward: 'Crystal Triangle Badge 💎' } },
  { id: 8, name: 'Rainbow Bridge', emoji: '🌈', accent: '#e91e63',
    description: 'Design bunting-flag triangles across the bridge',
    boss: { name: 'Rainbow Boss',  emoji: '🦄', reward: 'Rainbow Triangle Badge 🌈' } },
  { id: 9, name: 'Number Palace',  emoji: '🏰', accent: '#00bcd4',
    description: 'Master every triangle property in the grand palace',
    boss: { name: 'Number Boss',   emoji: '👑', reward: 'Palace Triangle Badge 🏰' } },
];

// ── Practice modes (within each world) ──
export const PRACTICE_MODES = [
  {
    id: 'guided',
    name: 'Guided Practice',
    icon: '🧭',
    desc: '5 questions with hints, no time pressure',
    questionCount: 5,
    hints: true,
    timed: false,
    lives: false,
  },
  {
    id: 'independent',
    name: 'Independent Practice',
    icon: '✍️',
    desc: '10 questions, no hints, full XP',
    questionCount: 10,
    hints: false,
    timed: false,
    lives: false,
  },
  {
    id: 'timed',
    name: 'Timed Challenge',
    icon: '⏱️',
    desc: '8 questions in 60 seconds, bonus XP',
    questionCount: 8,
    hints: false,
    timed: true,
    timeLimit: 60,
    lives: false,
  },
  {
    id: 'boss',
    name: 'Boss Battle',
    icon: '👑',
    desc: '5 questions, 3 lives — defeat the boss!',
    questionCount: 5,
    hints: false,
    timed: false,
    lives: true,
  },
];

// ── Badges ──
export const BADGES = [
  { id: 'first_triangle',   name: 'First Triangle',    icon: '🏅', desc: 'First correct answer' },
  { id: 'hot_streak',       name: 'Hot Streak',        icon: '🔥', desc: '5 consecutive correct' },
  { id: 'mission_star',     name: 'Mission Star',      icon: '🥈', desc: 'Completed all Simulate missions' },
  { id: 'triangle_master',  name: 'Triangle Master',   icon: '🥇', desc: '80%+ correct overall' },
  { id: 'perfect_triangle', name: 'Perfect Triangle',  icon: '💎', desc: 'A perfect world score' },
  { id: 'boss_slayer',      name: 'Boss Slayer',       icon: '👑', desc: 'Defeated a boss battle' },
  { id: 'full_journey',     name: 'Full Journey',      icon: '🌟', desc: 'Completed every phase' },
];

// ── XP economy ──
export const XP_REWARDS = {
  CORRECT: 10,
  STREAK_BONUS: 15, // on 5+ streak (replaces base)
  STATION_COMPLETE: 20,
  WORLD_COMPLETE: 50,
  BOSS_WIN: 100,
};
