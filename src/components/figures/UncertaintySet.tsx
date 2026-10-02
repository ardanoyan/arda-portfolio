"use client";

import { canvasFont, token, useCanvas } from "@/lib/canvas";

/*
  TFRT figure (brief 7.3): the uncertainty set for one organ, schematic.
  Ported from concept.html `uset()`: same data ranges, padding, box, ratio
  bounds (2.5 and 5), set polygon, hatch, markers and labels.

  One deliberate correction. The prototype marks the worst case at
  (beta, alpha) = (0.02, 0.10), the set's smallest beta. Arda's IE 490 report
  (Run 2) shows the worst case is the upper corner (beta_U, alpha_U): the
  damage term alpha*A + beta*B has nonnegative A and B, so raising either
  parameter only increases damage. Over this polygon that is (0.06, 0.20).
*/

const BX: [number, number] = [0, 0.08];
const AY: [number, number] = [0, 0.26];
const PAD = { l: 38, r: 22, t: 22, b: 34 };

const R1 = 2.5;
const R2 = 5;
const BOX: [number, number][] = [
  [0.02, 0.08],
  [0.06, 0.08],
  [0.06, 0.2],
  [0.02, 0.2],
];
/* box intersected with { 2.5 beta <= alpha <= 5 beta } */
const SET: [number, number][] = [
  [0.032, 0.08],
  [0.06, 0.15],
  [0.06, 0.2],
  [0.04, 0.2],
  [0.02, 0.1],
  [0.02, 0.08],
];
const NOMINAL: [number, number] = [0.042, 0.14];
const WORST: [number, number] = [0.06, 0.2];

export function UncertaintySet() {
  const { ref } = useCanvas(
    (ctx, { w, h }) => {
      const stone = token("--stone", "#e8e6e1");
      const dust = token("--dust", "#a19f9a");
      const chalk = token("--chalk-night", "#d46e54");

      const X = (b: number) =>
        PAD.l + ((b - BX[0]) / (BX[1] - BX[0])) * (w - PAD.l - PAD.r);
      const Y = (a: number) =>
        h - PAD.b - ((a - AY[0]) / (AY[1] - AY[0])) * (h - PAD.t - PAD.b);
      const path = (pts: [number, number][]) => {
        ctx.beginPath();
        pts.forEach(([b, a], i) =>
          i === 0 ? ctx.moveTo(X(b), Y(a)) : ctx.lineTo(X(b), Y(a)),
        );
        ctx.closePath();
      };

      /* axes: an L, no ticks, no numbers */
      ctx.strokeStyle = dust;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0.26));
      ctx.lineTo(X(0), Y(0));
      ctx.lineTo(X(0.08), Y(0));
      ctx.stroke();

      /* axis letters in the math face */
      ctx.fillStyle = stone;
      ctx.font = canvasFont(15, "--math", "italic");
      ctx.fillText("β", X(0.08) - 8, Y(0) + 22);
      ctx.fillText("α", X(0) - 22, Y(0.26) + 10);

      /* ratio bounds through the origin */
      ctx.strokeStyle = "rgba(212, 110, 84, 0.85)";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      ctx.lineTo(X(0.08), Y(R1 * 0.08));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      ctx.lineTo(X(0.052), Y(R2 * 0.052));
      ctx.stroke();
      ctx.setLineDash([]);

      /* the box */
      ctx.strokeStyle = "rgba(161, 159, 154, 0.7)";
      ctx.setLineDash([3, 4]);
      path(BOX);
      ctx.stroke();
      ctx.setLineDash([]);

      /* hatch the set: 45 degree lines in screen space, 7px apart */
      ctx.save();
      path(SET);
      ctx.clip();
      ctx.strokeStyle = "rgba(232, 230, 225, 0.16)";
      for (let x = -h; x < w + h; x += 7) {
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x + h, 0);
        ctx.stroke();
      }
      ctx.restore();

      /* set outline */
      ctx.strokeStyle = stone;
      ctx.lineWidth = 1.3;
      path(SET);
      ctx.stroke();

      /* nominal: open circle */
      ctx.beginPath();
      ctx.arc(X(NOMINAL[0]), Y(NOMINAL[1]), 4, 0, Math.PI * 2);
      ctx.stroke();

      /* worst case: solid dot on the upper corner */
      ctx.fillStyle = chalk;
      ctx.beginPath();
      ctx.arc(X(WORST[0]), Y(WORST[1]), 4.5, 0, Math.PI * 2);
      ctx.fill();

      /* labels on a night halo, so no line strikes through them at any width */
      ctx.font = canvasFont(11, "--mono");
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.strokeStyle = token("--night", "#0b0c0d");
      const label = (text: string, x: number, y: number, color: string, align: CanvasTextAlign) => {
        ctx.textAlign = align;
        ctx.strokeText(text, x, y);
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
      };
      /* above the marker, inside the set, clear of every edge from a 280px plate up */
      label("nominal", X(NOMINAL[0]) - 7, Y(NOMINAL[1]) - 12, dust, "left");
      /* centred above the corner dot, clear of the steep ratio bound */
      label("worst case", X(WORST[0]), Y(WORST[1]) - 12, chalk, "center");
      /* right of the box edge; pinned 6px inside the plate when narrow */
      const rw = ctx.measureText("ratio bounds").width;
      label("ratio bounds", Math.min(X(0.06) + 10, w - 6 - rw), Y(0.145) + 16, dust, "left");
      ctx.textAlign = "left";
    },
    { animate: false },
  );

  return (
    <canvas
      ref={ref}
      style={{ width: "100%", height: "100%", display: "block" }}
      role="img"
      aria-label="Schematic uncertainty set for one organ: a box in beta and alpha, cut by two ratio bounds through the origin, a lower and an upper limit on alpha over beta. The nominal point lies inside the set. The worst case sits at the upper corner, where both parameters are largest."
    />
  );
}
