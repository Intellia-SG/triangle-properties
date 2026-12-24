// src/core/questions/questionBank.js
// Procedural question generator — 100 questions, 10 types, 10 worlds
// Topic: Triangle Properties — Classify, Angle Sum & Perimeter (Grade 5)
import { BADGES } from '../../config/worlds.config.js';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function randMultiple(min, max, step) {
  const n = Math.floor((max - min) / step);
  return min + step * randInt(0, n);
}

// ── Per-world flavour: every world's practice questions are dressed in
// that world's own objects, so Candy Land is always about candy, Jungle
// Trek is always about the jungle, and so on. ──────────────────────────
const WORLD_CONTEXTS = [
  { noun: 'candy flag',    plural: 'candy flags',    emoji: '🍬' }, // 0 Candy Land
  { noun: 'leaf tent',     plural: 'leaf tents',     emoji: '🍃' }, // 1 Jungle Trek
  { noun: 'sail',          plural: 'sails',          emoji: '⛵' }, // 2 Ocean Deep
  { noun: 'kite',          plural: 'kites',          emoji: '🪁' }, // 3 Sky Islands
  { noun: 'warning flag',  plural: 'warning flags',  emoji: '🚩' }, // 4 Volcano Peak
  { noun: 'solar wing',    plural: 'solar wings',    emoji: '🛰️' }, // 5 Space Station
  { noun: 'gem facet',     plural: 'gem facets',     emoji: '💎' }, // 6 Dragon Cave
  { noun: 'crystal shard', plural: 'crystal shards', emoji: '🔷' }, // 7 Crystal Tower
  { noun: 'bunting flag',  plural: 'bunting flags',  emoji: '🎏' }, // 8 Rainbow Bridge
  { noun: 'mosaic tile',   plural: 'mosaic tiles',   emoji: '🔺' }, // 9 Number Palace
];

const names = ['Maya', 'Rohan', 'Priya', 'Dev', 'Aisha', 'Sam', 'Ivy', 'Omar', 'Nora', 'Kai'];

// ═══════════════════════════════════════════════════════════════════
// Angle helpers
// ═══════════════════════════════════════════════════════════════════

// kind: 'acute' | 'right' | 'obtuse' | 'any'
function genAngleSet(kind, diff) {
  const step = diff === 3 ? 1 : 5;

  if (kind === 'right') {
    const x = randMultiple(10, 80, step);
    let y = 90 - x;
    if (y < 5) y = 5;
    return shuffleArray([90, x, y]);
  }

  if (kind === 'acute') {
    let a, b, c, guard = 0;
    do {
      a = randMultiple(30, 80, step);
      b = randMultiple(30, 80, step);
      c = 180 - a - b;
      guard++;
    } while ((c <= 0 || c >= 90 || a >= 90 || b >= 90) && guard < 60);
    if (c <= 0 || c >= 90) return [60, 60, 60];
    return shuffleArray([a, b, c]);
  }

  if (kind === 'obtuse') {
    let a, b, c, guard = 0;
    do {
      a = randMultiple(100, 150, step);
      b = randMultiple(10, 50, step);
      c = 180 - a - b;
      guard++;
    } while ((c <= 0 || c >= 90) && guard < 60);
    if (c <= 0 || c >= 90) return shuffleArray([120, 40, 20]);
    return shuffleArray([a, b, c]);
  }

  // any
  let a, b, c, guard = 0;
  do {
    a = randMultiple(20, 140, step);
    b = randMultiple(20, 140, step);
    c = 180 - a - b;
    guard++;
  } while ((c < 10 || c > 150) && guard < 60);
  if (c < 10 || c > 150) return [60, 60, 60];
  return [a, b, c];
}

function classifyAngles(a, b, c) {
  if ([a, b, c].some((x) => x === 90)) return 'Right';
  if ([a, b, c].some((x) => x > 90)) return 'Obtuse';
  return 'Acute';
}

function generateAngleOptions(correct, diff) {
  const step = diff === 3 ? 1 : 5;
  const opts = new Set([correct]);
  const offsets = shuffleArray([step, -step, 2 * step, -2 * step, 3 * step, -3 * step]);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c > 0 && c < 180) opts.add(c);
  }
  let guard = 0;
  while (opts.size < 4 && guard < 30) {
    const c = correct + randInt(1, 4) * step * (Math.random() < 0.5 ? 1 : -1);
    if (c > 0 && c < 180) opts.add(c);
    guard++;
  }
  return shuffleArray([...opts]).slice(0, 4);
}

// ═══════════════════════════════════════════════════════════════════
// Side helpers
// ═══════════════════════════════════════════════════════════════════

// kind: 'equilateral' | 'isosceles' | 'scalene'
function genSideSet(kind, diff) {
  const base = diff === 1 ? randInt(3, 9) : diff === 2 ? randInt(6, 25) : randInt(15, 60);

  if (kind === 'equilateral') return [base, base, base];

  if (kind === 'isosceles') {
    const leg = base;
    let unequal = leg + (Math.random() < 0.5 ? 1 : -1) * randInt(1, Math.max(1, Math.floor(leg / 2)));
    if (unequal <= 0) unequal = leg + 2;
    return shuffleArray([leg, leg, unequal]);
  }

  // scalene — enforce triangle inequality (a + b > c)
  const a = Math.max(3, base);
  const b = a + randInt(1, 6);
  const maxC = a + b - 1;
  const minC = b + 1;
  const c = randInt(minC, Math.min(b + 6, maxC));
  return shuffleArray([a, b, c]);
}

function classifySides(a, b, c) {
  if (a === b && b === c) return 'Equilateral';
  if (a === b || b === c || a === c) return 'Isosceles';
  return 'Scalene';
}

// ═══════════════════════════════════════════════════════════════════
// Perimeter helpers
// ═══════════════════════════════════════════════════════════════════

function genPerimeterTriple(diff) {
  const [lo, hi] = diff === 1 ? [4, 20] : diff === 2 ? [15, 80] : [50, 280];
  const a = randInt(lo, hi);
  const b = randInt(lo, hi);
  const minC = Math.max(lo, Math.abs(a - b) + 1);
  const maxC = Math.min(hi + Math.floor(lo / 2), a + b - 1);
  const c = minC <= maxC ? randInt(minC, maxC) : Math.max(1, Math.min(a, b));
  return [a, b, c];
}

function generatePerimeterOptions(correct, diff) {
  const offsets = diff === 1 ? [1, 2, 3, -1, -2, -3]
    : diff === 2 ? [2, 4, 6, -2, -4, -6]
    : [5, 10, 15, -5, -10, -15];
  const opts = new Set([correct]);
  const shuffled = shuffleArray(offsets);
  for (const off of shuffled) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c > 0) opts.add(c);
  }
  let guard = 0;
  while (opts.size < 4 && guard < 30) { opts.add(Math.max(1, correct + randInt(1, 12))); guard++; }
  return shuffleArray([...opts]).slice(0, 4);
}

// ═══════════════════════════════════════════════════════════════════
// Q1: Angle-sum bond — find the missing angle (all 3 angles → 180°)
// ═══════════════════════════════════════════════════════════════════
function genQ1(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [a, b, c] = genAngleSet('any', diff);
  const missing = pick(['angleA', 'angleB', 'angleC']);
  const vals = { angleA: a, angleB: b, angleC: c };
  const correct = vals[missing];
  const others = ['angleA', 'angleB', 'angleC'].filter((k) => k !== missing).map((k) => vals[k]);

  return {
    id, type: 'angle_sum_bond', world: worldId, difficulty: diff,
    angleA: a, angleB: b, angleC: c, missingSlot: missing,
    questionText: `This ${ctx.noun} ${ctx.emoji} is triangular. Find the missing angle — remember, all three angles in a triangle always add up to 180°!`,
    visual: 'angle_bond',
    hint1: `Add the two known angles first: ${others[0]}° + ${others[1]}° = ${others[0] + others[1]}°.`,
    hint2: `180° − ${others[0] + others[1]}° = ?`,
    explanation: `${a}° + ${b}° + ${c}° = 180°, so the missing angle is ${correct}°.`,
    options: generateAngleOptions(correct, diff),
    correctAnswer: correct,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q2: Classify by sides — equilateral / isosceles / scalene
// ═══════════════════════════════════════════════════════════════════
function genQ2(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const kind = pick(['equilateral', 'isosceles', 'scalene']);
  const [sA, sB, sC] = genSideSet(kind, diff);
  const correctLabel = classifySides(sA, sB, sC);
  const pool = ['Equilateral', 'Isosceles', 'Scalene', 'Right'];
  const options = shuffleArray(pool.filter((l) => l !== correctLabel).concat(correctLabel));

  return {
    id, type: 'classify_by_sides', world: worldId, difficulty: diff,
    sideA: sA, sideB: sB, sideC: sC, missingSlot: 'none',
    questionText: `A ${ctx.noun} ${ctx.emoji} has sides ${sA} cm, ${sB} cm, and ${sC} cm. What type of triangle is it?`,
    visual: 'triangle_sides',
    hint1: `Compare the three side lengths carefully.`,
    hint2: correctLabel === 'Equilateral' ? `Are all three sides the same length?`
      : correctLabel === 'Isosceles' ? `Do exactly two sides match?`
      : `Do any two sides match at all?`,
    explanation: `The sides are ${sA} cm, ${sB} cm, and ${sC} cm — ${correctLabel === 'Equilateral' ? 'all three are equal' : correctLabel === 'Isosceles' ? 'exactly two are equal' : 'no two are equal'}, so this ${ctx.noun} is ${correctLabel}.`,
    options,
    correctAnswer: correctLabel,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q3: Classify by angles — acute / right / obtuse
// ═══════════════════════════════════════════════════════════════════
function genQ3(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const kind = pick(['acute', 'right', 'obtuse']);
  const [a, b, c] = genAngleSet(kind, diff);
  const correctLabel = classifyAngles(a, b, c);
  const pool = ['Acute', 'Right', 'Obtuse', 'Isosceles'];
  const options = shuffleArray(pool.filter((l) => l !== correctLabel).concat(correctLabel));

  return {
    id, type: 'classify_by_angles', world: worldId, difficulty: diff,
    angleA: a, angleB: b, angleC: c, missingSlot: 'none',
    questionText: `This ${ctx.noun} ${ctx.emoji} has angles ${a}°, ${b}°, and ${c}°. Is it acute, right, or obtuse?`,
    visual: 'triangle_angles',
    hint1: `Look for any angle that is exactly 90°, or one bigger than 90°.`,
    hint2: correctLabel === 'Right' ? `One angle is exactly 90° — that's the clue!`
      : correctLabel === 'Obtuse' ? `One angle is bigger than 90°.`
      : `All three angles are smaller than 90°.`,
    explanation: `${a}°, ${b}°, and ${c}° — ${correctLabel === 'Right' ? 'one angle is exactly 90°' : correctLabel === 'Obtuse' ? 'one angle is greater than 90°' : 'every angle is less than 90°'}, so this ${ctx.noun} is ${correctLabel}.`,
    options,
    correctAnswer: correctLabel,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q4: Word problem — find the missing angle
// ═══════════════════════════════════════════════════════════════════
function genQ4(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [a, b, c] = genAngleSet('any', diff);
  const missing = pick(['angleA', 'angleB', 'angleC']);
  const vals = { angleA: a, angleB: b, angleC: c };
  const correct = vals[missing];
  const knownKeys = ['angleA', 'angleB', 'angleC'].filter((k) => k !== missing);
  const k1 = vals[knownKeys[0]], k2 = vals[knownKeys[1]];
  const name = pick(names);

  return {
    id, type: 'word_problem_angle', world: worldId, difficulty: diff,
    angleA: a, angleB: b, angleC: c, missingSlot: missing,
    questionText: `${name} is measuring a ${ctx.noun} ${ctx.emoji}. Two corners measure ${k1}° and ${k2}°. What is the third corner's angle?`,
    visual: 'none',
    hint1: `Add the two known angles together first.`,
    hint2: `${k1}° + ${k2}° = ${k1 + k2}°, and 180° − ${k1 + k2}° = ?`,
    explanation: `${k1}° + ${k2}° + ${correct}° = 180°, so the missing angle is ${correct}°.`,
    options: generateAngleOptions(correct, diff),
    correctAnswer: correct,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q5: Find the missing angle, then classify the finished triangle
// ═══════════════════════════════════════════════════════════════════
function genQ5(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const kind = diff === 3 ? pick(['right', 'obtuse', 'acute']) : 'any';
  const [a, b, c] = genAngleSet(kind, diff);
  const classification = classifyAngles(a, b, c);
  const pool = ['Acute', 'Right', 'Obtuse', 'Isosceles'];
  const options = shuffleArray(pool.filter((l) => l !== classification).concat(classification));

  return {
    id, type: 'missing_angle_then_classify', world: worldId, difficulty: diff,
    angleA: a, angleB: b, angleC: c, missingSlot: 'classification',
    questionText: `First find the missing angle: this ${ctx.noun} ${ctx.emoji} has two corners measuring ${a}° and ${b}°. Then decide — is the finished triangle acute, right, or obtuse?`,
    visual: 'sentence',
    hint1: `Step 1 — ${a}° + ${b}° = ${a + b}°, so the third angle is 180° − ${a + b}° = ${c}°.`,
    hint2: `Step 2 — Is ${c}° less than 90°, exactly 90°, or more than 90°?`,
    explanation: `The missing angle is ${c}°. Since ${a}°, ${b}°, and ${c}° ${classification === 'Right' ? 'include one 90° angle' : classification === 'Obtuse' ? 'include one angle over 90°' : 'are all under 90°'}, this triangle is ${classification}.`,
    options,
    correctAnswer: classification,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q6: True / False — triangle property statements
// ═══════════════════════════════════════════════════════════════════
const CONCEPT_STATEMENTS = [
  { text: 'A triangle can have two right-angle corners.', answer: 'False',
    explanation: 'Two 90° angles already add up to 180° — leaving nothing for the third angle, so this is impossible.' },
  { text: 'The three angles of any triangle always add up to 180°.', answer: 'True',
    explanation: 'This is the angle-sum property — true for every triangle, no matter its shape or size.' },
  { text: 'An equilateral triangle has three equal sides and three equal angles.', answer: 'True',
    explanation: 'Equilateral triangles are always perfectly balanced: 3 equal sides and 3 equal 60° angles.' },
  { text: 'A scalene triangle can also be a right triangle.', answer: 'True',
    explanation: 'Side-classification (scalene) and angle-classification (right) are independent — a triangle can be both.' },
  { text: 'An obtuse triangle can have two angles bigger than 90°.', answer: 'False',
    explanation: 'Two angles over 90° would already total more than 180°, which is impossible in a triangle.' },
  { text: 'An isosceles triangle always has at least two equal angles.', answer: 'True',
    explanation: 'The two angles opposite the equal sides of an isosceles triangle are always equal too.' },
];

function genQ6(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const useNumeric = diff >= 2 && Math.random() < 0.55;

  if (useNumeric) {
    const [a, b, c] = genAngleSet('any', diff);
    const actual = classifyAngles(a, b, c);
    const isTrue = Math.random() < 0.5;
    const shown = isTrue ? actual : pick(['Acute', 'Right', 'Obtuse'].filter((x) => x !== actual));
    return {
      id, type: 'true_false_triangle', world: worldId, difficulty: diff,
      angleA: a, angleB: b, angleC: c, missingSlot: 'none',
      questionText: `This ${ctx.noun} ${ctx.emoji} has angles ${a}°, ${b}°, and ${c}°. Someone says it is a ${shown} triangle. True or False?`,
      visual: 'sentence',
      hint1: `Check each angle against 90°.`,
      hint2: `${a}°, ${b}°, ${c}° — what type does that actually make?`,
      explanation: `${a}°, ${b}°, and ${c}° make a ${actual} triangle, so the statement is ${isTrue ? 'True ✓' : 'False ✗'}.`,
      options: ['True', 'False'],
      correctAnswer: isTrue ? 'True' : 'False',
    };
  }

  const s = pick(CONCEPT_STATEMENTS);
  return {
    id, type: 'true_false_triangle', world: worldId, difficulty: diff,
    missingSlot: 'none',
    questionText: `In ${ctx.noun.charAt(0).toUpperCase() + ctx.noun.slice(1)} world ${ctx.emoji}, Ollie the owl says: "${s.text}" True or False?`,
    visual: 'sentence',
    hint1: `Think about what you know about triangle angles and sides.`,
    hint2: `Try to picture or sketch the triangle Ollie is describing.`,
    explanation: s.explanation,
    options: ['True', 'False'],
    correctAnswer: s.answer,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q7: Match the triangle type — visual icon options
// ═══════════════════════════════════════════════════════════════════
function genQ7(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const askType = pick(['Equilateral', 'Isosceles', 'Scalene', 'Right']);
  const variantMap = { Equilateral: 'equilateral', Isosceles: 'isosceles', Scalene: 'scalene', Right: 'right' };
  const options = shuffleArray(Object.values(variantMap));
  const descHints = {
    Equilateral: 'Look for the shape where all three sides look exactly the same length.',
    Isosceles: 'Look for the shape with exactly two matching sides.',
    Scalene: 'Look for the shape where all three sides look different.',
    Right: 'Look for the shape with a small square mark showing a 90° corner.',
  };

  return {
    id, type: 'match_triangle_type', world: worldId, difficulty: diff,
    missingSlot: 'none', askType,
    questionText: `Which ${ctx.noun} shape ${ctx.emoji} is a${askType === 'Equilateral' || askType === 'Isosceles' ? 'n' : ''} ${askType} triangle?`,
    visual: 'triangle_options',
    hint1: descHints[askType],
    hint2: `Compare the outlines side by side.`,
    explanation: `The ${askType} triangle is the one shown — ${askType === 'Equilateral' ? 'all sides equal' : askType === 'Isosceles' ? 'exactly two sides equal' : askType === 'Scalene' ? 'no sides equal' : 'one 90° corner marked with a small square'}.`,
    options,
    correctAnswer: variantMap[askType],
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q8: Isosceles triangle — find the missing base or vertex angle
// ═══════════════════════════════════════════════════════════════════
function genQ8(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const findBase = diff < 3 || Math.random() < 0.5;

  if (findBase) {
    const v = randMultiple(20, 160, 2);
    const base = (180 - v) / 2;
    return {
      id, type: 'isosceles_missing_angle', world: worldId, difficulty: diff,
      vertexAngle: v, baseAngle: base, missingSlot: 'base',
      questionText: `This isosceles ${ctx.noun} ${ctx.emoji} has a vertex angle of ${v}°, and its two base angles are equal. What is each base angle?`,
      visual: 'sentence',
      hint1: `The two base angles share the rest of 180° equally.`,
      hint2: `180° − ${v}° = ${180 - v}°, then divide by 2.`,
      explanation: `180° − ${v}° = ${180 - v}°. Split evenly between the two equal base angles: ${180 - v}° ÷ 2 = ${base}° each.`,
      options: generateAngleOptions(base, diff),
      correctAnswer: base,
    };
  }

  const base = randInt(10, 80);
  const vertex = 180 - 2 * base;
  return {
    id, type: 'isosceles_missing_angle', world: worldId, difficulty: diff,
    vertexAngle: vertex, baseAngle: base, missingSlot: 'vertex',
    questionText: `This isosceles ${ctx.noun} ${ctx.emoji} has two equal base angles of ${base}° each. What is the vertex angle?`,
    visual: 'sentence',
    hint1: `Add the two equal base angles first.`,
    hint2: `${base}° + ${base}° = ${2 * base}°, then 180° − ${2 * base}° = ?`,
    explanation: `${base}° + ${base}° = ${2 * base}°. 180° − ${2 * base}° = ${vertex}°, the vertex angle.`,
    options: generateAngleOptions(vertex, diff),
    correctAnswer: vertex,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q9: Perimeter word problem
// ═══════════════════════════════════════════════════════════════════
function genQ9(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [a, b, c] = genPerimeterTriple(diff);
  const perimeter = a + b + c;
  const name = pick(names);

  return {
    id, type: 'perimeter_word_problem', world: worldId, difficulty: diff,
    sideA: a, sideB: b, sideC: c, missingSlot: 'perimeter',
    questionText: `${name} is trimming ribbon around a triangular ${ctx.noun} ${ctx.emoji}. Its sides measure ${a} cm, ${b} cm, and ${c} cm. What is the total perimeter?`,
    visual: 'sentence',
    hint1: `Perimeter means adding up all three sides.`,
    hint2: `${a} + ${b} + ${c} = ?`,
    explanation: `${a} cm + ${b} cm + ${c} cm = ${perimeter} cm.`,
    options: generatePerimeterOptions(perimeter, diff),
    correctAnswer: perimeter,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q10: Find the missing side, given the perimeter
// ═══════════════════════════════════════════════════════════════════
function genQ10(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const [x, y] = genPerimeterTriple(diff);
  const a = x, b = y;
  const minC = Math.abs(a - b) + 1;
  const maxC = Math.max(minC, a + b - 1);
  const extra = randInt(minC, Math.min(maxC, Math.max(a, b) + Math.floor(Math.min(a, b) / 2)));
  const perimeter = a + b + extra;
  const correct = extra;

  return {
    id, type: 'missing_side_perimeter', world: worldId, difficulty: diff,
    sideA: a, sideB: b, perimeterGiven: perimeter, missingSlot: 'sideC',
    questionText: `The perimeter of this ${ctx.noun} ${ctx.emoji} is ${perimeter} cm. Two of its sides measure ${a} cm and ${b} cm. What is the length of the third side?`,
    visual: 'sentence',
    hint1: `Perimeter = side + side + side.`,
    hint2: `${perimeter} − ${a} − ${b} = ?`,
    explanation: `${perimeter} cm − ${a} cm − ${b} cm = ${correct} cm.`,
    options: generatePerimeterOptions(correct, diff),
    correctAnswer: correct,
  };
}

const TYPES = [
  ['angle_sum_bond',              genQ1],
  ['classify_by_sides',           genQ2],
  ['classify_by_angles',          genQ3],
  ['word_problem_angle',          genQ4],
  ['missing_angle_then_classify', genQ5],
  ['true_false_triangle',         genQ6],
  ['match_triangle_type',         genQ7],
  ['isosceles_missing_angle',     genQ8],
  ['perimeter_word_problem',      genQ9],
  ['missing_side_perimeter',      genQ10],
];

// Every world gets exactly one of each of the 10 question types, so a
// world's practice pool is always fully themed to that world's title
// (Candy Land → candy flags, Jungle Trek → leaf tents, etc.) — 10 worlds
// × 10 types = 100 questions total, matching the reference module's scale.
export function generateSessionQuestions() {
  const all = [];
  let counter = 1;
  for (let w = 0; w < 10; w++) {
    for (let t = 0; t < TYPES.length; t++) {
      const [, genFn] = TYPES[t];
      const diff = ((w + t) % 3) + 1;
      const type = TYPES[t][0];
      all.push(genFn(`${type}_${counter++}`, w, diff));
    }
  }
  return shuffleArray(all);
}

export const BADGE_TESTS = {
  first_triangle:   (s) => s.totalScore > 0,
  hot_streak:       (s) => s.maxStreak >= 5,
  mission_star:     (s) => s.simulateDone,
  triangle_master:  (s) => s.totalQuestions > 0 && s.totalScore / s.totalQuestions >= 0.8,
  perfect_triangle: (s) => s.worldResults.some((w) => w && w.correct === w.total),
  boss_slayer:      (s) => s.bossWon,
  full_journey:     (s) => s.reflectDone,
};

export function checkBadges(sessionState) {
  return BADGES.filter((b) => (BADGE_TESTS[b.id] ? BADGE_TESTS[b.id](sessionState) : false));
}

export function scoreAnswer({ isCorrect, isFirstTry, streak }) {
  if (!isCorrect) return { xp: 0, newStreak: 0 };
  let xp = isFirstTry ? 10 : 5;
  const newStreak = streak + 1;
  if (newStreak >= 5 && newStreak % 5 === 0) xp += 5;
  return { xp, newStreak };
}

export function calcStars(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function isWorldUnlocked() {
  return true; // direct phase/world switching is allowed throughout
}
