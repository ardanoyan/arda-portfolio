import { describe, expect, it } from "vitest";
import { GAP, HYSTERESIS, MARGIN, labelRect, labelSide, type LabelInput } from "@/lib/integer-hull/label";

const base: LabelInput = { x: 900, y: 400, lw: 220, lh: 15, w: 1440, cx: 720, prev: "right" };

describe("labelSide", () => {
  it("points away from the stone", () => {
    expect(labelSide({ ...base, x: 900 })).toBe("right");
    expect(labelSide({ ...base, x: 540, prev: "right" })).toBe("left");
  });

  it("keeps the previous side near the centre line, so it does not flicker", () => {
    expect(labelSide({ ...base, x: base.cx + HYSTERESIS - 1, prev: "left" })).toBe("left");
    expect(labelSide({ ...base, x: base.cx - HYSTERESIS + 1, prev: "right" })).toBe("right");
  });

  it("flips to the left near the right edge (the prototype's rule)", () => {
    expect(labelSide({ ...base, x: 1300 })).toBe("left");
  });

  it("flips to the right near the left edge", () => {
    expect(labelSide({ ...base, x: 100, cx: 400 })).toBe("right");
  });

  it("keeps off the wall label", () => {
    const avoid = { left: 56, top: 380, right: 500, bottom: 870 };
    /* outward would be left, onto the wall label: go right instead */
    expect(labelSide({ ...base, x: 600, y: 420, avoid })).toBe("right");
    /* above the wall label, left is free */
    expect(labelSide({ ...base, x: 600, y: 300, avoid })).toBe("left");
  });

  it("stays on screen when nothing fits", () => {
    expect(labelSide({ ...base, w: 300, x: 200, cx: 100 })).toBe("left");
  });

  it("places the rectangle GAP away from the optimum on either side", () => {
    expect(labelRect("right", base)).toEqual({ left: 910, right: 1130, top: 392, bottom: 407 });
    expect(labelRect("left", base).right).toBe(base.x - GAP);
    expect(MARGIN).toBeGreaterThan(0);
  });
});
