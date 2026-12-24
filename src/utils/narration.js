// src/utils/narration.js
//
// Semantic helper functions wrap narration text with an ElevenLabs
// "style" tag (Alice voice Xb7hH8MSUJpSbSDYk0k2).
// Every string here matches the `phrases` array in scripts/generate_audio.js
// so pre-generated static audioMap.js lookups succeed across every phase.

export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export {
  VOICE_SETTINGS,
  VOICE_ID,
  VOICE_MODEL,
} from '../config/audio.config.js';

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Let's explore the amazing properties of triangles!")];
}

function spellUnits(text) {
  return text
    .replace(/(\d+)\s*°/g, '$1 degrees')
    .replace(/(\d+)\s*cm\b/g, '$1 centimeters');
}

// ─── WONDER ──────────────────────────────────────────────────────────────
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${spellUnits(wonder.question)}`),
    think(spellUnits(wonder.subtext)),
  ];
}

// ─── STORY — 3 Sections (A, B, C) "Maya & Rohan's Kite Festival" ────────
export const storyNarrations = {
  triangles: [
    say("Maya and Rohan are building a triangular kite frame for the school Kite Festival. They have measured two of the three corners, but the third corner is a mystery. Before they cut the final strut, they wonder... what is the missing angle?"),
    say("Maya and Rohan inspect the festival footbridge. Unlike a square that wobbles, a triangle locks tight! Sides sort triangles into equilateral, isosceles, or scalene, and the two shorter sides must add up to more than the longest side."),
    celebrate("To decorate the festival archway, Maya measures around every triangular banner to find its perimeter by adding all three sides together!"),
  ],
};

// ─── SIMULATE — 3 Stations (A, B, C) ──────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Mission one — Kite Builder! Help Maya and Rohan choose the missing angle so their kite frame is perfectly balanced and ready to fly. Let's go!")],
  [say("Mission two — Bridge Truss! Pick three beams that can actually form a triangle, then work out what type of triangle you have built.")],
  [say("Final mission — Banner Designer! Add up the ribbon needed to trim every edge of the festival's triangular banners. You've got this!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

// ─── PLAY PHASE ───────────────────────────────────────────────────────────
export function playIntroNarration() {
  return [cheer("Welcome to Play! Choose any of the ten geometry worlds to test your triangle skills and earn stars and badges!")];
}

export function playWorldCompleteNarration() {
  return [celebrate("Awesome job! You completed the world and earned new stars!")];
}

export const CORRECT_NARRATIONS = [
  cheer("Excellent! You've got it!"),
  cheer("Brilliant! Keep going!"),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Remember, all three angles in a triangle add up to one hundred eighty degrees."),
  think("Almost! Check your angles or sides and try again."),
];

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Triangle Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Triangle Trophy is yours!")];
}

// ─── REFLECT & CELEBRATION ────────────────────────────────────────────────
export function reflectIntroNarration() {
  return [instruct("Reflect Phase! Answer the three quick triangle questions and share what you learned with Ollie the Owl!")];
}

export function celebrationNarration() {
  return [celebrate("Congratulations! You are now a Grand Triangle Master!")];
}
