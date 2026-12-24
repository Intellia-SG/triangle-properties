// src/features/story/storyScripts/slides.js
// 3 Story Sections (A, B, C) — directly aligned with Simulation Stations A, B, and C!
import storyAImg from '../../../assets/story/1.png';
import storyBImg from '../../../assets/story/story_b_bridge.jpg';
import storyCImg from '../../../assets/story/story_c_banners.jpg';

export const STORY_SLIDES = [
  {
    panel: 1,
    section: 'A',
    badge: 'Section A · The 180° Angle Secret',
    title: "Maya & Rohan's Kite Frame",
    text: "Maya and Rohan are building a wooden triangle kite frame for the school Kite Festival! Using a protractor, Maya measures 65° at one corner and Rohan measures 75° at the top corner. Before cutting the final wooden corner, Ollie the Owl reveals a secret every triangle keeps: the three inside angles always add up to 180°! Since 65° + 75° = 140°, the missing angle must be 180° − 140° = 40°. And because all three corners are smaller than 90°, it's an Acute triangle!",
    highlight: '65° + 75° + 40° = 180° · Angles tell if a triangle is Acute, Right (90°), or Obtuse (> 90°)',
    character: 'Ollie the Owl',
    characterEmoji: '🦉',
    image: storyAImg,
    imageAlt: 'Maya and Rohan measuring 65° and 75° on their triangular kite frame at the Kite Festival',
    bubble: 'Every triangle hides 180° inside — add two corners, then subtract from 180°!',
  },
  {
    panel: 2,
    section: 'B',
    badge: 'Section B · Triangle Strength & Side Types',
    title: 'The Festival Footbridge Truss',
    text: "Next, Maya and Rohan inspect the wooden footbridge crossing the park stream. Unlike a square frame that wobbles when pushed, a triangle locks tight and never bends! Ollie shows how bridge builders sort triangles by their sides: Equilateral (all 3 sides equal), Isosceles (2 sides equal), or Scalene (all 3 sides different). And remember the Triangle Closing Rule: the two shorter beams added together must always be longer than the longest beam, or the frame won't reach!",
    highlight: 'Short + Short > Longest closes a triangle · Sides → Equilateral / Isosceles / Scalene',
    character: 'Rohan',
    characterEmoji: '🧑',
    image: storyBImg,
    imageAlt: 'Maya, Rohan, and Ollie beside a wooden triangular truss footbridge and a triangle vs square easel',
    bubble: "If two short sticks can't reach past the longest stick, they'll never meet into a triangle!",
  },
  {
    panel: 3,
    section: 'C',
    badge: 'Section C · Perimeter & Ribbon Trim',
    title: 'Festival Banners & Golden Ribbon',
    text: "To welcome festival guests, Maya and Rohan decorate the archway with colourful triangular fabric banners! To buy the exact length of golden ribbon trim for the outside border, Maya runs her yellow measuring tape around all three edges and adds them up — that total distance around a triangle is called its Perimeter! And if she knows the total ribbon and two edges, she can subtract to find the missing third edge.",
    highlight: 'Perimeter = Side 1 + Side 2 + Side 3 · Subtract known sides from total to find a missing edge!',
    character: 'Maya',
    characterEmoji: '👧',
    image: storyCImg,
    imageAlt: 'Maya measuring a teal triangular banner with a yellow tape measure while Rohan holds golden ribbon spools',
    bubble: 'Measure all three outer edges and add them up — not a single centimetre of ribbon wasted!',
  },
];
