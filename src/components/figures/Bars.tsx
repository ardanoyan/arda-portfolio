/*
  Hayat Finans figure (brief 7.3): two horizontal bars on one scale,
  171.2% and 33.6%, the model bar in sanguine. Static SVG, no JS.
*/

const MAX = 171.2;
const rows = [
  { label: "Rule-based multiplier", value: 171.2, accent: false },
  { label: "LightGBM", value: 33.6, accent: true },
];

export function Bars() {
  return (
    <svg
      viewBox="0 0 200 120"
      role="img"
      aria-label="Mean absolute percentage error on the held-out test set: rule-based multiplier 171.2 percent, LightGBM 33.6 percent."
      style={{ width: "100%", height: "100%" }}
    >
      {rows.map((row, i) => {
        const y = 30 + i * 46;
        const w = (row.value / MAX) * 150;
        return (
          <g key={row.label}>
            <text
              x="14"
              y={y - 8}
              fill="var(--dust)"
              fontSize="7"
              fontFamily="var(--mono)"
              letterSpacing="0.4"
            >
              {row.label}
            </text>
            <rect
              x="14"
              y={y}
              width={w}
              height="12"
              fill={row.accent ? "var(--chalk-night)" : "var(--night-rule)"}
              stroke={row.accent ? "none" : "var(--dust)"}
              strokeWidth="0.5"
            />
            <text
              x={14 + w + 6}
              y={y + 9.5}
              fill="var(--stone)"
              fontSize="8"
              fontFamily="var(--mono)"
            >
              {row.value.toFixed(1)}%
            </text>
          </g>
        );
      })}
      <text
        x="14"
        y="112"
        fill="var(--dust)"
        fontSize="6.5"
        fontFamily="var(--mono)"
        letterSpacing="0.3"
      >
        MAPE, test set. Lower is better.
      </text>
    </svg>
  );
}
