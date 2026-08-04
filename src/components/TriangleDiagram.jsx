// src/components/TriangleDiagram.jsx
// Two rendering modes on one component:
//  - Numeric mode (default): a stylised triangle outline labelled with
//    either its three side lengths or its three angle values — used for
//    classify_by_sides / classify_by_angles questions.
//  - Icon mode (pass `variant`): a compact, unlabelled shape distinguishing
//    equilateral / isosceles / scalene / right triangles by silhouette —
//    used for the match_triangle_type visual option grid.

const ICON_SHAPES = {
  equilateral: { points: '100,20 30,155 170,155', rightMark: false },
  isosceles:   { points: '100,15 55,160 145,160',  rightMark: false },
  scalene:     { points: '60,25 20,160 175,140',   rightMark: false },
  right:       { points: '30,160 30,25 175,160',   rightMark: true, markAt: [30, 160] },
};

export default function TriangleDiagram({
  labelMode = 'sides', // 'sides' | 'angles'
  sideA, sideB, sideC,
  angleA, angleB, angleC,
  variant,     // when set, renders the compact icon shape instead
  compact = false,
}) {
  if (variant) {
    const shape = ICON_SHAPES[variant] || ICON_SHAPES.scalene;
    return (
      <svg
        viewBox="0 0 200 180"
        className={`triangle-icon-diagram${compact ? ' compact' : ''}`}
        role="img"
        aria-label={`${variant} triangle shape`}
      >
        <polygon points={shape.points} fill="#4A90D9" fillOpacity="0.25" stroke="#4A90D9" strokeWidth="4" strokeLinejoin="round" />
        {shape.rightMark && (
          <rect x={shape.markAt[0]} y={shape.markAt[1] - 18} width="18" height="18" fill="none" stroke="#FFD54F" strokeWidth="3" />
        )}
      </svg>
    );
  }

  // Numeric-labelled generic triangle outline
  const top = [140, 26];
  const bl  = [46, 190];
  const br  = [234, 190];

  const vals = labelMode === 'angles'
    ? { top: angleA, bl: angleB, br: angleC }
    : null;
  const sideVals = labelMode === 'sides'
    ? { bottom: sideA, left: sideB, right: sideC }
    : null;

  return (
    <svg
      viewBox="0 0 280 230"
      className="triangle-diagram"
      role="img"
      aria-label={labelMode === 'sides'
        ? `Triangle with sides ${sideA}, ${sideB}, ${sideC}`
        : `Triangle with angles ${angleA}, ${angleB}, ${angleC}`}
    >
      <polygon
        points={`${top.join(',')} ${bl.join(',')} ${br.join(',')}`}
        fill="#4A90D9" fillOpacity="0.18" stroke="#9B8AC4" strokeWidth="3" strokeLinejoin="round"
      />

      {labelMode === 'angles' && (
        <>
          <circle cx={top[0]} cy={top[1] + 24} r="26" fill="#FF8A50" stroke="#E65C00" strokeWidth="2.5" />
          <text x={top[0]} y={top[1] + 31} textAnchor="middle" className="diagram-num small">{vals.top}°</text>

          <circle cx={bl[0] + 24} cy={bl[1] - 24} r="26" fill="#4A90D9" stroke="#2E5C8A" strokeWidth="2.5" />
          <text x={bl[0] + 24} y={bl[1] - 17} textAnchor="middle" className="diagram-num small">{vals.bl}°</text>

          <circle cx={br[0] - 24} cy={br[1] - 24} r="26" fill="#9C7FD8" stroke="#6A4C93" strokeWidth="2.5" />
          <text x={br[0] - 24} y={br[1] - 17} textAnchor="middle" className="diagram-num small">{vals.br}°</text>
        </>
      )}

      {labelMode === 'sides' && (
        <>
          <rect x={(bl[0] + br[0]) / 2 - 34} y={br[1] + 8} width="68" height="30" rx="8" fill="#FF8A50" stroke="#E65C00" strokeWidth="2.5" />
          <text x={(bl[0] + br[0]) / 2} y={br[1] + 28} textAnchor="middle" className="diagram-num small">{sideVals.bottom} cm</text>

          <rect x={(top[0] + bl[0]) / 2 - 78} y={(top[1] + bl[1]) / 2 - 15} width="66" height="30" rx="8" fill="#4A90D9" stroke="#2E5C8A" strokeWidth="2.5" />
          <text x={(top[0] + bl[0]) / 2 - 45} y={(top[1] + bl[1]) / 2 + 5} textAnchor="middle" className="diagram-num small">{sideVals.left} cm</text>

          <rect x={(top[0] + br[0]) / 2 + 12} y={(top[1] + br[1]) / 2 - 15} width="66" height="30" rx="8" fill="#9C7FD8" stroke="#6A4C93" strokeWidth="2.5" />
          <text x={(top[0] + br[0]) / 2 + 45} y={(top[1] + br[1]) / 2 + 5} textAnchor="middle" className="diagram-num small">{sideVals.right} cm</text>
        </>
      )}
    </svg>
  );
}
