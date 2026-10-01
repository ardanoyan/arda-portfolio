/*
  Which side of the LP optimum its label goes on (brief 8.4: "flipped to the
  left near the right edge"). Generalised: the label points away from the
  stone, so its light text never lies across the white marble, and it keeps
  clear of the wall label and the screen edges. Pure, so it is tested.
*/

export type Side = "left" | "right";
export type Rect = { left: number; top: number; right: number; bottom: number };

export type LabelInput = {
  /* the optimum on screen */
  x: number;
  y: number;
  /* label size */
  lw: number;
  lh: number;
  /* stage width */
  w: number;
  /* the stone's centre on screen */
  cx: number;
  /* the side used last frame, kept while the optimum is near the centre line */
  prev: Side;
  /* the wall label, which the optimum label must not cover */
  avoid?: Rect | null;
};

export const GAP = 10;
export const MARGIN = 12;
/* how far past the centre line the optimum must move before the label swaps */
export const HYSTERESIS = 24;

export function labelRect(side: Side, { x, y, lw, lh }: Pick<LabelInput, "x" | "y" | "lw" | "lh">): Rect {
  const top = y - 8;
  return side === "right"
    ? { left: x + GAP, right: x + GAP + lw, top, bottom: top + lh }
    : { left: x - GAP - lw, right: x - GAP, top, bottom: top + lh };
}

const overlaps = (a: Rect, b: Rect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export function labelSide(o: LabelInput): Side {
  const fits = (side: Side) => {
    const r = labelRect(side, o);
    return r.left >= MARGIN && r.right <= o.w - MARGIN && !(o.avoid && overlaps(r, o.avoid));
  };
  const outward: Side = o.x < o.cx - HYSTERESIS ? "left" : o.x > o.cx + HYSTERESIS ? "right" : o.prev;
  const other: Side = outward === "left" ? "right" : "left";
  if (fits(outward)) return outward;
  if (fits(other)) return other;
  /* nothing fits cleanly: at least stay on screen, the prototype's rule */
  return o.x + GAP + o.lw > o.w - MARGIN ? "left" : "right";
}
