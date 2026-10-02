import { C, clamp, line, mono, type Pt, type Sketch } from "./common";

/* S7: branch-and-bound learns from an infeasible node and prunes a later one */
type Node = { path: number[]; pruned?: boolean; infeasible?: boolean };
type State = { nodes: Node[] };

export const conflict: Sketch<State> = {
  alt: "Sketch: a branch-and-bound tree in which one infeasible node teaches a rule that prunes a later node.",
  init() {
    const nodes: Node[] = [];
    const visit = (path: number[]) => {
      const key = path.join("");
      if (key === "011") {
        nodes.push({ path, pruned: true });
        return;
      }
      nodes.push({ path, infeasible: key === "001" });
      if (path.length < 4 && key !== "001") {
        visit(path.concat(0));
        visit(path.concat(1));
      }
    };
    visit([]);
    return { nodes };
  },
  draw(ctx, w, h, t, s) {
    const top = 22,
      dy = (h - 70) / 4;
    const pos = (path: number[]): Pt => {
      let lo = 0,
        hi = 1;
      for (const b of path) {
        const m = (lo + hi) / 2;
        if (b) lo = m;
        else hi = m;
      }
      return [16 + ((lo + hi) / 2) * (w - 32), top + path.length * dy];
    };
    const k = Math.floor(clamp((t % 9) / 6, 0, 1) * s.nodes.length);
    // the whole tree, faint, so the plate is never empty; the search draws over it in order
    s.nodes.forEach((nd) => {
      if (nd.path.length) line(ctx, [pos(nd.path.slice(0, -1)), pos(nd.path)], "rgba(232,230,225,0.06)");
    });
    s.nodes.forEach((nd, i) => {
      if (i > k || !nd.path.length) return;
      line(ctx, [pos(nd.path.slice(0, -1)), pos(nd.path)], C.soft);
    });
    let showLearn = false;
    s.nodes.forEach((nd, i) => {
      if (i > k) return;
      const [x, y] = pos(nd.path);
      if (nd.infeasible) {
        ctx.strokeStyle = C.chalk;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 4, y - 4);
        ctx.lineTo(x + 4, y + 4);
        ctx.moveTo(x + 4, y - 4);
        ctx.lineTo(x - 4, y + 4);
        ctx.stroke();
        showLearn = true;
      } else if (nd.pruned) {
        ctx.strokeStyle = C.chalk;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, 7);
        ctx.stroke();
        const a = pos(["0", "0", "1"].map(Number));
        line(ctx, [[a[0] + 6, a[1]], [x - 7, y]], C.chalkSoft, 1, [3, 3]);
      } else {
        ctx.fillStyle = nd.path.length === 4 ? C.mid : C.stone;
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, 7);
        ctx.fill();
      }
    });
    mono(ctx, 10, C.dust);
    for (let d = 1; d <= 4; d++) ctx.fillText(`x${d}`, 4, top + d * dy - dy / 2 + 3);
    if (showLearn) {
      mono(ctx, 10, C.chalk);
      ctx.fillText("learned: x1 = 0 and x3 = 1 cannot both hold", 16, h - 14);
    }
  },
};
