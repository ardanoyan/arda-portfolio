/*
  DenizBank figure (brief 7.3): two columns, before and after, relative,
  "about 40% less". Static SVG, no JS.
*/

const cols = [
  { label: "Before", value: 100, accent: false },
  { label: "After, about \u2212 40%", value: 60, accent: true },
];

export function Columns() {
  return (
    <svg
      viewBox="0 0 200 120"
      role="img"
      aria-label="Preparation time for the recurring reports, relative: before 100, after about 60, a reduction of about 40 percent."
      style={{ width: "100%", height: "100%" }}
    >
      {cols.map((col, i) => {
        const h = (col.value / 100) * 68;
        const x = 56 + i * 56;
        const y = 92 - h;
        return (
          <g key={col.label}>
            <rect
              x={x}
              y={y}
              width="30"
              height={h}
              fill={col.accent ? "var(--chalk-night)" : "var(--night-rule)"}
              stroke={col.accent ? "none" : "var(--dust)"}
              strokeWidth="0.5"
            />
            <text
              x={x + 15}
              y="104"
              fill="var(--dust)"
              fontSize="6.5"
              fontFamily="var(--mono)"
              textAnchor="middle"
            >
              {col.label}
            </text>
          </g>
        );
      })}
      <line
        x1="40"
        y1="92"
        x2="170"
        y2="92"
        stroke="var(--night-rule)"
        strokeWidth="0.75"
      />
    </svg>
  );
}
