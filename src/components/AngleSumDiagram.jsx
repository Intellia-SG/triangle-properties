// src/components/AngleSumDiagram.jsx
// Angle-sum "bond" diagram — three angle branches always join up to a
// fixed 180° total. Same visual language (bond circles + branch lines)
// as the reference module's estimation bond, extended to three legs.

export default function AngleSumDiagram({ angleA, angleB, angleC, missing = 'none', previewValue = null, animated = false }) {
  const isMissing = (slot) => missing === slot;
  const display = (val, slot) => {
    if (!isMissing(slot)) return `${val}°`;
    return previewValue != null ? `${previewValue}°` : '?';
  };

  const legColours = {
    angleA: { fill: '#4A90D9', stroke: '#2E5C8A', label: 'Angle A' },
    angleB: { fill: '#9C7FD8', stroke: '#6A4C93', label: 'Angle B' },
    angleC: { fill: '#FF8A50', stroke: '#E65C00', label: 'Angle C' },
  };

  const fillFor = (slot) => (isMissing(slot) ? '#FFF9C4' : legColours[slot].fill);
  const strokeFor = (slot) => (isMissing(slot) ? '#FFB300' : legColours[slot].stroke);
  const dashFor = (slot) => (isMissing(slot) ? '6 4' : 'none');

  const legs = [
    { slot: 'angleA', cx: 60,  val: angleA },
    { slot: 'angleB', cx: 140, val: angleB },
    { slot: 'angleC', cx: 220, val: angleC },
  ];

  return (
    <svg
      viewBox="0 0 280 260"
      className={`angle-sum-diagram${animated ? ' animated' : ''}`}
      role="img"
      aria-label={`Angle sum diagram: ${angleA}°, ${angleB}°, ${angleC}° add up to 180°`}
    >
      {/* Branch lines, top node to each leg */}
      <line x1="140" y1="90" x2="60"  y2="163" stroke="#9B8AC4" strokeWidth="3" />
      <line x1="140" y1="90" x2="140" y2="163" stroke="#9B8AC4" strokeWidth="3" />
      <line x1="140" y1="90" x2="220" y2="163" stroke="#9B8AC4" strokeWidth="3" />

      {/* Fixed 180° total — top circle, never the missing slot */}
      <circle cx="140" cy="50" r="42" fill="#FFD54F" stroke="#FF8F00" strokeWidth="3" />
      <text x="140" y="57" textAnchor="middle" className="diagram-num">180°</text>
      <text x="140" y="16" textAnchor="middle" className="diagram-label">Sum</text>

      {/* Three angle legs */}
      {legs.map((leg) => (
        <g key={leg.slot}>
          <circle
            cx={leg.cx} cy="197" r="34"
            fill={fillFor(leg.slot)} stroke={strokeFor(leg.slot)}
            strokeWidth="3" strokeDasharray={dashFor(leg.slot)}
          />
          <text x={leg.cx} y="204" textAnchor="middle" className="diagram-num">
            {display(leg.val, leg.slot)}
          </text>
          <text x={leg.cx} y="248" textAnchor="middle" className="diagram-label">
            {legColours[leg.slot].label}
          </text>
        </g>
      ))}
    </svg>
  );
}
