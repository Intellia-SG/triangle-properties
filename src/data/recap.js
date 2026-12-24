// src/data/recap.js — Reflect Phase 3-question Grade 5 conceptual recap

export const RECAP_QUESTIONS = [
  {
    id: 'recap-1',
    prompt: 'Maya measures two corners of a triangular kite frame: 65° and 75°. Why can Ollie immediately tell the third angle is 40°?',
    options: [
      { text: 'Every triangle’s three inside angles always add up to exactly 180°.', correct: true },
      { text: 'Every triangle always has at least one 40° corner.', correct: false },
      { text: 'You always subtract the two angles from 100°.', correct: false },
      { text: 'All three angles in every triangle must be equal.', correct: false },
    ],
    explanation: 'No matter the shape or size, the three interior angles of any triangle always sum to 180° (65° + 75° + 40° = 180°).',
  },
  {
    id: 'recap-2',
    prompt: 'Rohan has three wooden beams: 4 cm, 5 cm, and 11 cm. Why can’t they close into a bridge triangle?',
    options: [
      { text: 'The two shorter beams (4 + 5 = 9 cm) are shorter than the longest beam (11 cm), so they cannot meet!', correct: true },
      { text: 'Triangles can only be built with even numbers.', correct: false },
      { text: 'All three beams must be the exact same length to make a triangle.', correct: false },
      { text: '11 cm is too long for any ruler to measure.', correct: false },
    ],
    explanation: 'For three sticks to close into a triangle, any two sides added together must be longer than the third side. Here, 4 + 5 = 9 cm, which cannot reach across 11 cm!',
  },
  {
    id: 'recap-3',
    prompt: 'A festival pennant banner has sides 9 cm, 9 cm, and 6 cm. What type of triangle is it, and how much ribbon trims its edge?',
    options: [
      { text: 'Isosceles triangle · 24 cm total perimeter', correct: true },
      { text: 'Equilateral triangle · 27 cm total perimeter', correct: false },
      { text: 'Scalene triangle · 18 cm total perimeter', correct: false },
      { text: 'Isosceles triangle · 18 cm total perimeter', correct: false },
    ],
    explanation: 'Two equal sides (9 cm and 9 cm) make it an Isosceles triangle, and adding all three sides gives the perimeter: 9 + 9 + 6 = 24 cm.',
  },
];
