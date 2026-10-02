/*
  The 404 drawing (brief 7.9): three half-planes whose shaded sides never
  meet. Each one is the outer side of an edge of the triangle ABC. A point in
  all three would have to lie outside every edge at once; the outward normals
  of a triangle's edges positively span the plane, so no such point exists.
  Static SVG (no script), coloured from the tokens.
*/

type P = [number, number];

const A: P = [96, 168];
const B: P = [244, 168];
const C: P = [170, 44];
const G: P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
const BAND = 18;
const REACH = 420;

/* the line through p and q, and a hatched band on the side away from G */
function halfPlane(p: P, q: P) {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const d: P = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
  let n: P = [d[1], -d[0]];
  const m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  if (n[0] * (G[0] - m[0]) + n[1] * (G[1] - m[1]) > 0) n = [-n[0], -n[1]];
  const a: P = [p[0] - d[0] * REACH, p[1] - d[1] * REACH];
  const b: P = [p[0] + d[0] * REACH, p[1] + d[1] * REACH];
  const f = (x: number) => x.toFixed(1);
  return {
    line: `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`,
    band: `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(b[0] + n[0] * BAND)} ${f(b[1] + n[1] * BAND)}L${f(a[0] + n[0] * BAND)} ${f(a[1] + n[1] * BAND)}Z`,
  };
}

const planes = [halfPlane(A, B), halfPlane(B, C), halfPlane(C, A)];

export function HalfPlanes() {
  return (
    <svg
      viewBox="0 0 340 212"
      role="img"
      aria-label="Three straight lines, each hatched on one side. The three hatched sides face away from each other, so no point lies on all of them."
    >
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="3" y1="0" x2="3" y2="6" stroke="var(--ink-2)" strokeWidth="1.25" />
        </pattern>
        <clipPath id="frame">
          <rect x="0" y="0" width="340" height="212" />
        </clipPath>
      </defs>
      <g clipPath="url(#frame)">
        {planes.map((h) => (
          <path key={h.band} d={h.band} fill="url(#hatch)" />
        ))}
        {planes.map((h) => (
          <path key={h.line} d={h.line} stroke="var(--ink)" strokeWidth="1.25" fill="none" />
        ))}
      </g>
    </svg>
  );
}
