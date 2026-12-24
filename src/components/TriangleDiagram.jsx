// src/components/TriangleDiagram.jsx
// Two rendering modes:
//  - Numeric mode (default): computes geometrically accurate vertices
//    from the given side lengths or angles, draws 90° square markers and
//    equal-side tick marks, and places labels safely outside edges/corners.
//  - Icon mode (`variant`): compact unlabelled silhouette for match_triangle_type.

const ICON_SHAPES = {
  equilateral: { points: '100,24 30,145 170,145', rightMark: false, ticks: [[[65, 84.5], [100, 24], [30, 145]], [[135, 84.5], [170, 145], [100, 24]], [[100, 145], [30, 145], [170, 145]]] },
  isosceles:   { points: '100,18 52,160 148,160',  rightMark: false, ticks: [[[76, 89], [100, 18], [52, 160]], [[124, 89], [148, 160], [100, 18]]] },
  scalene:     { points: '55,25 22,158 178,136',   rightMark: false, ticks: [] },
  right:       { points: '32,158 32,26 174,158',   rightMark: true, markAt: [32, 158], ticks: [] },
};

function tickSegment(mid, p1, p2, len = 9) {
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  return { x1: mid[0] - nx * (len / 2), y1: mid[1] - ny * (len / 2), x2: mid[0] + nx * (len / 2), y2: mid[1] + ny * (len / 2) };
}

function fitTrianglePoints(rawPts, box) {
  const xs = rawPts.map((p) => p[0]);
  const ys = rawPts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  const scale = Math.min((box.w) / w, (box.h) / h);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const targetCx = box.x + box.w / 2;
  const targetCy = box.y + box.h / 2;
  return rawPts.map(([x, y]) => [
    targetCx + (x - cx) * scale,
    targetCy + (y - cy) * scale,
  ]);
}

function buildVerticesFromSides(a, b, c) {
  // Base = a (bl -> br), left = b (bl -> top), right = c (br -> top)
  const cosB = Math.max(-0.92, Math.min(0.92, (a * a + b * b - c * c) / (2 * a * b)));
  const sinB = Math.sqrt(Math.max(0.05, 1 - cosB * cosB));
  return [
    [b * cosB, -b * sinB], // top
    [0, 0],                // bl
    [a, 0],                // br
  ];
}

function buildVerticesFromAngles(degTop, degBl, degBr) {
  const radTop = (degTop * Math.PI) / 180;
  const radBl  = (degBl * Math.PI) / 180;
  const radBr  = (degBr * Math.PI) / 180;
  // Base = 1, left side length c = sin(Br) / sin(Top)
  const c = Math.sin(radBr) / Math.max(0.08, Math.sin(radTop));
  return [
    [c * Math.cos(radBl), -c * Math.sin(radBl)], // top
    [0, 0],                                       // bl
    [1, 0],                                       // br
  ];
}

function rightAngleCornerPath(vertex, p1, p2, size = 15) {
  const v1 = [p1[0] - vertex[0], p1[1] - vertex[1]];
  const v2 = [p2[0] - vertex[0], p2[1] - vertex[1]];
  const l1 = Math.hypot(v1[0], v1[1]) || 1;
  const l2 = Math.hypot(v2[0], v2[1]) || 1;
  const u1 = [(v1[0] / l1) * size, (v1[1] / l1) * size];
  const u2 = [(v2[0] / l2) * size, (v2[1] / l2) * size];
  const a = [vertex[0] + u1[0], vertex[1] + u1[1]];
  const b = [vertex[0] + u1[0] + u2[0], vertex[1] + u1[1] + u2[1]];
  const c = [vertex[0] + u2[0], vertex[1] + u2[1]];
  return `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`;
}

export default function TriangleDiagram({
  labelMode = 'sides', // 'sides' | 'angles'
  sideA, sideB, sideC,
  angleA, angleB, angleC,
  variant,
  compact = false,
  isoscelesTicks = false,
  unit = 'cm',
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
        <polygon points={shape.points} fill="#4A90D9" fillOpacity="0.28" stroke="#60a5fa" strokeWidth="4" strokeLinejoin="round" />
        {shape.rightMark && (
          <rect x={shape.markAt[0]} y={shape.markAt[1] - 18} width="18" height="18" fill="none" stroke="#FFD54F" strokeWidth="3" />
        )}
        {shape.ticks.map(([mid, p1, p2], idx) => {
          const seg = tickSegment(mid, p1, p2, 12);
          return <line key={idx} {...seg} stroke="#FFD54F" strokeWidth="3" strokeLinecap="round" />;
        })}
      </svg>
    );
  }

  // Compute mathematically accurate geometry
  let top, bl, br;
  let numA = Number(sideA), numB = Number(sideB), numC = Number(sideC);
  let angTop = Number(angleA), angBl = Number(angleB), angBr = Number(angleC);

  if (labelMode === 'angles') {
    const knowns = [angTop, angBl, angBr].filter((n) => Number.isFinite(n) && n > 0);
    if (!Number.isFinite(angTop) || angTop <= 0) angTop = Math.max(15, 180 - knowns.reduce((s, v) => s + v, 0));
    if (!Number.isFinite(angBl) || angBl <= 0) angBl = Math.max(15, 180 - angTop - (Number.isFinite(angBr) ? angBr : 60));
    if (!Number.isFinite(angBr) || angBr <= 0) angBr = Math.max(15, 180 - angTop - angBl);
    const raw = buildVerticesFromAngles(angTop, angBl, angBr);
    [top, bl, br] = fitTrianglePoints(raw, { x: 52, y: 40, w: 196, h: 136 });
  } else {
    if (!Number.isFinite(numA) || numA <= 0) numA = 8;
    if (!Number.isFinite(numB) || numB <= 0) numB = 8;
    if (!Number.isFinite(numC) || numC <= 0) {
      numC = Math.max(Math.abs(numA - numB) + 1, Math.round((numA + numB) * 0.62));
    }
    const raw = buildVerticesFromSides(numA, numB, numC);
    [top, bl, br] = fitTrianglePoints(raw, { x: 70, y: 36, w: 160, h: 136 });
  }

  const centroid = [(top[0] + bl[0] + br[0]) / 3, (top[1] + bl[1] + br[1]) / 3];

  const outwardBadgePos = (p1, p2, offset = 28) => {
    const mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    const vx = mid[0] - centroid[0];
    const vy = mid[1] - centroid[1];
    // Outward normal perpendicular to edge (p1 -> p2)
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx * vx + ny * vy < 0) { nx = -nx; ny = -ny; }
    return [
      Math.max(38, Math.min(262, mid[0] + nx * offset)),
      Math.max(18, Math.min(212, mid[1] + ny * offset)),
    ];
  };

  const outwardVertexPos = (v, offset = 18) => {
    const vx = v[0] - centroid[0];
    const vy = v[1] - centroid[1];
    const L = Math.hypot(vx, vy) || 1;
    return [
      Math.max(28, Math.min(272, v[0] + (vx / L) * offset)),
      Math.max(24, Math.min(206, v[1] + (vy / L) * offset)),
    ];
  };

  // Equal side tick marks
  const sideTicks = [];
  if (labelMode === 'sides') {
    const allKnown = sideA !== '?' && sideB !== '?' && sideC !== '?';
    if (allKnown) {
      if (numA === numB && numB === numC) {
        sideTicks.push([[(bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2], bl, br]);
        sideTicks.push([[(bl[0] + top[0]) / 2, (bl[1] + top[1]) / 2], bl, top]);
        sideTicks.push([[(br[0] + top[0]) / 2, (br[1] + top[1]) / 2], br, top]);
      } else {
        if (numA === numB) {
          sideTicks.push([[(bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2], bl, br]);
          sideTicks.push([[(bl[0] + top[0]) / 2, (bl[1] + top[1]) / 2], bl, top]);
        }
        if (numB === numC) {
          sideTicks.push([[(bl[0] + top[0]) / 2, (bl[1] + top[1]) / 2], bl, top]);
          sideTicks.push([[(br[0] + top[0]) / 2, (br[1] + top[1]) / 2], br, top]);
        }
        if (numA === numC) {
          sideTicks.push([[(bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2], bl, br]);
          sideTicks.push([[(br[0] + top[0]) / 2, (br[1] + top[1]) / 2], br, top]);
        }
      }
    }
  } else if (isoscelesTicks) {
    sideTicks.push([[(bl[0] + top[0]) / 2, (bl[1] + top[1]) / 2], bl, top]);
    sideTicks.push([[(br[0] + top[0]) / 2, (br[1] + top[1]) / 2], br, top]);
  }

  const bottomBadge = outwardBadgePos(bl, br, 23);
  const leftBadge   = outwardBadgePos(bl, top, 34);
  const rightBadge  = outwardBadgePos(br, top, 34);

  const topAnglePos = outwardVertexPos(top, 4);
  const blAnglePos  = outwardVertexPos(bl, 4);
  const brAnglePos  = outwardVertexPos(br, 4);

  return (
    <svg
      viewBox="0 0 300 230"
      className="triangle-diagram"
      role="img"
      aria-label={labelMode === 'sides'
        ? `Triangle with sides ${sideA} ${unit}, ${sideB} ${unit}, ${sideC} ${unit}`
        : `Triangle with angles ${angleA}°, ${angleB}°, ${angleC}°`}
    >
      <polygon
        points={`${top.join(',')} ${bl.join(',')} ${br.join(',')}`}
        fill="#4A90D9" fillOpacity="0.22" stroke="#a78bfa" strokeWidth="3.2" strokeLinejoin="round"
      />

      {/* Right-angle 90° square markers */}
      {labelMode === 'angles' && Number(angleA) === 90 && (
        <path d={rightAngleCornerPath(top, bl, br)} fill="none" stroke="#FFD54F" strokeWidth="2.8" />
      )}
      {labelMode === 'angles' && Number(angleB) === 90 && (
        <path d={rightAngleCornerPath(bl, top, br)} fill="none" stroke="#FFD54F" strokeWidth="2.8" />
      )}
      {labelMode === 'angles' && Number(angleC) === 90 && (
        <path d={rightAngleCornerPath(br, top, bl)} fill="none" stroke="#FFD54F" strokeWidth="2.8" />
      )}

      {/* Equal side ticks */}
      {sideTicks.map(([mid, p1, p2], idx) => {
        const seg = tickSegment(mid, p1, p2, 10);
        return <line key={idx} {...seg} stroke="#FFD54F" strokeWidth="2.8" strokeLinecap="round" />;
      })}

      {labelMode === 'angles' && (
        <>
          <circle cx={topAnglePos[0]} cy={topAnglePos[1]} r="21" fill={angleA === '?' ? '#FFF9C4' : '#FF8A50'} stroke={angleA === '?' ? '#FFB300' : '#E65C00'} strokeWidth="2.5" />
          <text x={topAnglePos[0]} y={topAnglePos[1] + 5} textAnchor="middle" className="diagram-num small">{angleA === '?' ? '?' : `${angleA}°`}</text>

          <circle cx={blAnglePos[0]} cy={blAnglePos[1]} r="21" fill={angleB === '?' ? '#FFF9C4' : '#4A90D9'} stroke={angleB === '?' ? '#FFB300' : '#2E5C8A'} strokeWidth="2.5" />
          <text x={blAnglePos[0]} y={blAnglePos[1] + 5} textAnchor="middle" className="diagram-num small">{angleB === '?' ? '?' : `${angleB}°`}</text>

          <circle cx={brAnglePos[0]} cy={brAnglePos[1]} r="21" fill={angleC === '?' ? '#FFF9C4' : '#9C7FD8'} stroke={angleC === '?' ? '#FFB300' : '#6A4C93'} strokeWidth="2.5" />
          <text x={brAnglePos[0]} y={brAnglePos[1] + 5} textAnchor="middle" className="diagram-num small">{angleC === '?' ? '?' : `${angleC}°`}</text>
        </>
      )}

      {labelMode === 'sides' && (
        <>
          <rect x={bottomBadge[0] - 34} y={bottomBadge[1] - 14} width="68" height="28" rx="8" fill={sideA === '?' ? '#FFF9C4' : '#FF8A50'} stroke={sideA === '?' ? '#FFB300' : '#E65C00'} strokeWidth="2.2" />
          <text x={bottomBadge[0]} y={bottomBadge[1] + 5} textAnchor="middle" className="diagram-num small">
            {sideA === '?' ? '?' : `${sideA} ${unit}`}
          </text>

          <rect x={leftBadge[0] - 34} y={leftBadge[1] - 14} width="68" height="28" rx="8" fill={sideB === '?' ? '#FFF9C4' : '#4A90D9'} stroke={sideB === '?' ? '#FFB300' : '#2E5C8A'} strokeWidth="2.2" />
          <text x={leftBadge[0]} y={leftBadge[1] + 5} textAnchor="middle" className="diagram-num small">
            {sideB === '?' ? '?' : `${sideB} ${unit}`}
          </text>

          <rect x={rightBadge[0] - 34} y={rightBadge[1] - 14} width="68" height="28" rx="8" fill={sideC === '?' ? '#FFF9C4' : '#9C7FD8'} stroke={sideC === '?' ? '#FFB300' : '#6A4C93'} strokeWidth="2.2" />
          <text x={rightBadge[0]} y={rightBadge[1] + 5} textAnchor="middle" className="diagram-num small">
            {sideC === '?' ? '?' : `${sideC} ${unit}`}
          </text>
        </>
      )}
    </svg>
  );
}
