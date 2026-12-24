// scripts/generate_audio.js
//
// Pre-generates all known narration phrases as .mp3 files into
// public/assets/audio/ and writes src/utils/audioMap.js.
//
// Usage: npm run generate-audio
// Requires: VITE_ELEVENLABS_API_KEY in .env.local

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Load .env.local ────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const [key, ...vals] = line.split('=');
    if (key && !process.env[key.trim()]) {
      process.env[key.trim()] = vals.join('=').trim();
    }
  }
}
loadEnv();

const API_KEY = process.env.VITE_ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('❌  VITE_ELEVENLABS_API_KEY not set in .env.local');
  process.exit(1);
}

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const VOICE_MODEL = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');
const MAP_PATH  = path.join(__dirname, '..', 'src', 'utils', 'audioMap.js');

const VOICE_SETTINGS = {
  statement:     { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
  question:      { stability: 0.55, similarity_boost: 0.75, style: 0.50 },
  encouragement: { stability: 0.50, similarity_boost: 0.85, style: 0.60 },
  emphasis:      { stability: 0.75, similarity_boost: 0.90, style: 0.20 },
  thinking:      { stability: 0.70, similarity_boost: 0.78, style: 0.40 },
  celebration:   { stability: 0.45, similarity_boost: 0.85, style: 0.80 },
  instruction:   { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
};

// ── Phrases to pre-generate ────────────────────────────────────────────────
// Every string here must exactly match the text passed to playNarration()
// in src/utils/narration.js, so audioMap.js lookups succeed at runtime.
// Generated from the segments actually fired by the app — keep this in
// sync whenever narration.js changes.
const phrases = [
  // WONDER — narrated text is built from each WONDER_QUESTIONS entry
  // (question + subtext), with units spelled out in full for speech.
  { text: "Hmm, I wonder! If two angles of a triangle are 70 degrees and 60 degrees, what is the third angle?", style: 'encouragement' },
  { text: "Every triangle's three angles always add up to 180 degrees!", style: 'thinking' },
  { text: "Hmm, I wonder! Can a triangle ever have two right-angle corners?", style: 'encouragement' },
  { text: "Think about what happens if two angles are already 90 degrees each!", style: 'thinking' },
  { text: "Hmm, I wonder! What makes an equilateral triangle so special?", style: 'encouragement' },
  { text: "All three sides — and all three angles — match exactly!", style: 'thinking' },
  { text: "Hmm, I wonder! Why do bridges and rooftops use triangle shapes instead of squares?", style: 'encouragement' },
  { text: "A triangle's shape doesn't bend or wobble like other shapes!", style: 'thinking' },
  { text: "Hmm, I wonder! If a triangle has sides 5 centimeters, 5 centimeters, and 8 centimeters, is it equilateral, isosceles, or scalene?", style: 'encouragement' },
  { text: "Look closely at which sides match!", style: 'thinking' },
  // STORY — 3 Sections (A, B, C) Maya & Rohan's Kite Festival (keep indices aligned with existing files)
  { text: "Maya and Rohan are building a triangular kite frame for the school Kite Festival. They have measured two of the three corners, but the third corner is a mystery. Before they cut the final strut, they wonder... what is the missing angle?", style: 'statement' },
  { text: "Ollie the owl swooped in with a secret every triangle keeps. No matter the shape or size, the three angles inside a triangle always add up to one hundred and eighty degrees! Maya measured sixty five degrees, and Rohan measured seventy five degrees.", style: 'statement' },
  { text: "Triangles tell two different stories, said Ollie. Their sides tell you if they are equilateral, isosceles, or scalene. Their angles tell you if they are acute, right, or obtuse. And no matter what, the three angles always add up to one hundred eighty degrees!", style: 'statement' },
  { text: "With the missing angle found, Maya and Rohan finished their kite frame, and it flew higher than anyone else's at the festival! Triangles are strong because their shape never bends. Triangle Properties — here we come! Your turn now!", style: 'celebration' },
  // SIMULATE
  { text: "Mission one — Kite Builder! Help Maya and Rohan choose the missing angle so their kite frame is perfectly balanced and ready to fly. Let's go!", style: 'statement' },
  { text: "Mission two — Bridge Truss! Pick three beams that can actually form a triangle, then work out what type of triangle you have built.", style: 'statement' },
  { text: "Final mission — Banner Designer! Add up the ribbon needed to trim every edge of the festival's triangular banners. You've got this!", style: 'statement' },
  // PLAY — Boss Battle
  { text: "The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Triangle Master trophy!", style: 'emphasis' },
  { text: "You defeated the boss! The Golden Triangle Trophy is yours!", style: 'celebration' },
  // INTRO
  { text: "Let's explore the amazing properties of triangles!", style: 'encouragement' },
  // NEW STORY SECTIONS B & C
  { text: "Maya and Rohan inspect the festival footbridge. Unlike a square that wobbles, a triangle locks tight! Sides sort triangles into equilateral, isosceles, or scalene, and the two shorter sides must add up to more than the longest side.", style: 'statement' },
  { text: "To decorate the festival archway, Maya measures around every triangular banner to find its perimeter by adding all three sides together!", style: 'celebration' },
  // PLAY PHASE
  { text: "Welcome to Play! Choose any of the ten geometry worlds to test your triangle skills and earn stars and badges!", style: 'encouragement' },
  { text: "Awesome job! You completed the world and earned new stars!", style: 'celebration' },
  { text: "Excellent! You've got it!", style: 'encouragement' },
  { text: "Brilliant! Keep going!", style: 'encouragement' },
  { text: "That's exactly right! Well done!", style: 'encouragement' },
  { text: "Not quite, but good try! Remember, all three angles in a triangle add up to one hundred eighty degrees.", style: 'thinking' },
  { text: "Almost! Check your angles or sides and try again.", style: 'thinking' },
  // REFLECT & CELEBRATION
  { text: "Reflect Phase! Answer the three quick triangle questions and share what you learned with Ollie the Owl!", style: 'instruction' },
  { text: "Congratulations! You are now a Grand Triangle Master!", style: 'celebration' },
];


// ── Helpers ───────────────────────────────────────────────────────────────
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 55);
}

// ── CLI args ──────────────────────────────────────────────────────────────
// node scripts/generate_audio.js --index 4
// node scripts/generate_audio.js --text "Hello there!" --style celebration
// node scripts/generate_audio.js --list                (show all phrases + indices)
function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--index') out.index = parseInt(args[++i], 10);
    if (args[i] === '--text') out.text = args[++i];
    if (args[i] === '--style') out.style = args[++i];
    if (args[i] === '--list') out.list = true;
  }
  return out;
}

async function generateAudio(text, style) {
  const settings = VOICE_SETTINGS[style] ?? VOICE_SETTINGS.statement;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
      body: JSON.stringify({ text, model_id: VOICE_MODEL, voice_settings: settings }),
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs error ${res.status}: ${await res.text()}`);
  const buf = await res.arrayBuffer();
  return Buffer.from(buf);
}

// ── Main ──────────────────────────────────────────────────────────────────
(async () => {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const { index, text: cliText, style: cliStyle, list } = parseArgs();

  if (list) {
    phrases.forEach((p, i) => console.log(`[${i}] (${p.style}) ${p.text.slice(0, 70)}…`));
    return;
  }

  if (cliText) {
    const style = cliStyle || 'statement';
    const filename = `audio_${slugify(cliText)}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating single statement (${style}): "${cliText.slice(0, 60)}…"`);
    const buf = await generateAudio(cliText, style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    return;
  }

  if (Number.isInteger(index)) {
    const phrase = phrases[index];
    if (!phrase) {
      console.error(`❌  No phrase at index ${index}. Run with --list to see valid indices.`);
      return;
    }
    const filename = `audio_${slugify(phrase.text)}_${index}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating [${index}] ${phrase.style}: "${phrase.text.slice(0, 60)}…"`);
    const buf = await generateAudio(phrase.text, phrase.style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    console.log(`ℹ️   This single run does NOT rewrite audioMap.js — run without flags to regenerate the full map.`);
    return;
  }

  // No flags: full batch generation
  const audioMapEntries = [];
  let generated = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const filename = `audio_${slugify(text)}_${i}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const assetPath = `assets/audio/${filename}`;

    audioMapEntries.push([text, assetPath]);

    if (fs.existsSync(filePath)) {
      console.log(`⏭  Skipping (exists): ${filename}`);
      continue;
    }

    try {
      process.stdout.write(`🎙  Generating [${i + 1}/${phrases.length}] ${style}: "${text.slice(0, 48)}…" `);
      const buf = await generateAudio(text, style);
      fs.writeFileSync(filePath, buf);
      console.log(`✓ ${filename}`);
      generated++;
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`\n❌  Failed: ${err.message}`);
    }
  }

  const mapContent = `// src/utils/audioMap.js
// AUTO-GENERATED by scripts/generate_audio.js — do not edit by hand.
// Run \`npm run generate-audio\` to regenerate.

export const audioMap = {
${audioMapEntries.map(([text, p]) => `  ${JSON.stringify(text)}: ${JSON.stringify(p)},`).join('\n')}
};
`;
  fs.writeFileSync(MAP_PATH, mapContent);

  console.log(`\n✅  Done. Generated ${generated} new files. audioMap.js updated (${audioMapEntries.length} entries).`);
})();
