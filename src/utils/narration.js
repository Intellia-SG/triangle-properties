// src/utils/narration.js
//
// Semantic helper functions wrap narration text with an ElevenLabs
// "style" tag. Every string here MUST exactly match the on-screen
// text shown in UI components (1:1 parity) and the `phrases` array
// in scripts/generate_audio.js, so audioMap.js lookups succeed.
//
// Units are always spelled out in full in narrated text — "degrees"
// and "centimeters", never "°" or "cm" — so text-to-speech reads them
// naturally instead of stumbling over symbols/abbreviations.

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

// wonder.constants.js keeps on-screen question/subtext text in compact,
// standard math notation ("70°", "5 cm") since it reads naturally on
// screen. wonderHookNarration narrates that same text aloud, so this
// helper spells the units out in full first — "70 degrees", "5
// centimeters" — right before it reaches text-to-speech.
function spellUnits(text) {
  return text
    .replace(/(\d+)\s*°/g, '$1 degrees')
    .replace(/(\d+)\s*cm\b/g, '$1 centimeters');
}

// ─── WONDER ──────────────────────────────────────────────────────────────
// Narrates the EXACT question + subtext shown on screen (built from the
// WONDER_QUESTIONS entry itself) so audio/visual text can never drift apart.
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${spellUnits(wonder.question)}`),
    think(spellUnits(wonder.subtext)),
  ];
}

// ─── STORY — "Maya & Rohan's Kite Festival" ───────────────────────────────
export const storyNarrations = {
  triangles: [
    say("Maya and Rohan are building a triangular kite frame for the school Kite Festival. They have measured two of the three corners, but the third corner is a mystery. Before they cut the final strut, they wonder... what is the missing angle?"),
    say("Ollie the owl swooped in with a secret every triangle keeps. No matter the shape or size, the three angles inside a triangle always add up to one hundred and eighty degrees! Maya measured sixty five degrees, and Rohan measured seventy five degrees."),
    say("Triangles tell two different stories, said Ollie. Their sides tell you if they are equilateral, isosceles, or scalene. Their angles tell you if they are acute, right, or obtuse. And no matter what, the three angles always add up to one hundred eighty degrees!"),
    celebrate("With the missing angle found, Maya and Rohan finished their kite frame, and it flew higher than anyone else's at the festival! Triangles are strong because their shape never bends. Triangle Properties — here we come! Your turn now!"),
  ],
};

// ─── SIMULATE ────────────────────────────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Mission one — Kite Builder! Help Maya and Rohan choose the missing angle so their kite frame is perfectly balanced and ready to fly. Let's go!")],
  [say("Mission two — Bridge Truss! Pick three beams that can actually form a triangle, then work out what type of triangle you have built.")],
  [say("Final mission — Banner Designer! Add up the ribbon needed to trim every edge of the festival's triangular banners. You've got this!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

// ─── PRACTICE ───────────────────────────────────────────────────────────────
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
