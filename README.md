# Triangle Properties — Classify, Angle Sum & Perimeter

Interactive Grade 5 Math module teaching students to **classify triangles
by sides and angles**, apply the **angle-sum property** (every triangle's
three angles add up to 180°), and calculate **perimeter**.

Built with the same architecture, styling, and 5-phase learning flow as
the reference "Addition & Subtraction Using Estimation" module: **Wonder
→ Story → Simulate → Practice → Reflect**. (The "Play" phase is renamed
"Practice" throughout the UI and codebase in this module.)

## Quick start

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
```

## What's inside

- **Wonder** — 5 curiosity-hook questions about triangle properties.
- **Story** — "Maya & Rohan's Kite Festival", a 4-slide story introducing
  the 180° angle-sum property and the two ways to classify a triangle,
  narrated by Ollie the owl.
- **Simulate** — 3 hands-on, story-connected **missions** (more interactive
  build/select gameplay, not plain multiple choice):
  1. **🪁 Kite Builder Mission** — tap an angle piece to snap it into the
     kite frame; the diagram previews your pick live before you lock it in,
     and a correct build launches a little kite-flight animation.
  2. **🌉 Bridge Truss Mission** — pick exactly 3 of 4 beams; picking beams
     that can't actually close into a triangle collapses the bridge (a
     simplified, age-appropriate taste of the triangle inequality), then
     classify the valid truss by its sides for a strength-meter payoff.
  3. **🎏 Banner Designer Mission** — work out the ribbon trim (perimeter)
     needed for a festival banner; a correct answer unfurls it.
- **Practice** — 100 procedurally-generated questions (10 types × 10 themed
  worlds) across 4 modes (Guided, Independent, Timed, Boss Battle). Every
  world's questions are dressed in that world's own objects — Candy Land
  is always about candy flags, Dragon Cave is always about gem facets, and
  so on — so the theme actually matches the world title throughout.
- **Reflect** — recap quiz, key takeaways, and a confidence check-in.

## The 10 practice question types

1. Angle-sum bond — find the missing angle (diagram-based)
2. Classify by sides — equilateral / isosceles / scalene
3. Classify by angles — acute / right / obtuse
4. Word problem — find the missing angle
5. Find the missing angle, then classify the finished triangle
6. True / False — triangle property statements
7. Match the triangle type — visual icon options
8. Isosceles triangle — find the missing base or vertex angle
9. Perimeter word problem
10. Find the missing side, given the perimeter

## Story artwork

Slide images live in `src/assets/story/1.png` … `4.png` and are currently
**placeholders** — replace them with your own generated artwork at the
same file names.

**Recommended size: 1600 × 420 px, landscape** (this is the exact spec the
reference module itself documents in the same folder — the image frame,
rounded top corners, and `object-fit: cover` treatment are all unchanged
from the reference). Anything close to this ~3.8:1 landscape ratio will
crop cleanly; keep the main subject centered.

Suggested scenes (see `src/assets/story/README.md` for full prompts):
1. Maya & Rohan measuring angles on a half-built triangular kite frame
2. Ollie the owl revealing the 180° angle-sum secret
3. Split reveal — sides (equilateral/isosceles/scalene) vs angles (acute/right/obtuse)
4. Maya & Rohan's finished kite flying high at the festival

If an image file is missing, the app gracefully shows an "Image coming
soon" placeholder instead of crashing.

## Narration & units

`src/utils/narration.js` holds every spoken (text-to-speech) string. Units
are always **spelled out in full words** there — "degrees" and
"centimeters", never "°" or "cm" — so narration reads naturally instead of
stumbling over symbols. On-screen-only text that is never spoken (story
highlights, mascot speech bubbles, question option labels) can still use
compact symbols like "180°" for visual punch, since it's read, not heard.

No pre-generated audio is bundled with this module (`src/utils/audioMap.js`
is empty). Narration calls simply no-op silently until you generate audio.

To generate narration audio:
1. Add `VITE_ELEVENLABS_API_KEY=...` to a `.env.local` file.
2. Run `npm run generate-audio`.
3. Run `npm run clean-audio` any time to remove orphaned audio files.

## Large-text / accessibility notes

Font sizes and tap targets are intentionally larger in the **Simulate**
and **Practice** (games) phases for readability and easier navigation on
touch devices. The Story, Wonder, Reflect, and Intro screens keep the
reference module's original type scale. This is implemented via a single
`.game-scale` marker class (see the "LARGE-FONT / EASY-NAVIGATION
OVERRIDES" section at the bottom of `src/styles/globals.css`) — adjust the
sizes there if you want to tune it further. The new triangle/angle-sum
diagrams and mission components are wired into this same system.

The whole layout is responsive (see the `@media` blocks throughout
`globals.css`), matching the reference module's tablet/mobile breakpoints.

## Architecture

Same structure as the reference module:

```
src/
  config/          — characters, worlds/badges/modes, audio settings
  core/
    questions/      — procedural question bank + session/scoring helpers
    audio/          — narration hook
    hooks/          — keyboard & viewport helpers
  components/       — shared UI (buttons, diagrams, HUD, number pad, ...)
  features/
    wonder/  story/  simulate/  practice/  reflect/
  styles/          — design tokens + global CSS (theme-able)
```

Key renames vs. the reference module:
- `features/play/` → `features/practice/`, `PlayPhase.jsx` → `PracticePhase.jsx`
- `PLAY_MODES` → `PRACTICE_MODES` (in `src/config/worlds.config.js`)
- `EstimationDiagram.jsx` → `AngleSumDiagram.jsx`
- `NumberLineDiagram.jsx` → `TriangleDiagram.jsx`
- `features/simulate/simulations/*` → `KiteBuilderMission.jsx`,
  `BridgeTrussMission.jsx`, `BannerDesignerMission.jsx`
