/*
  The honesty gate (brief section 1): numbers that rest on a "confirm" fact
  never reach a production build. These tests make the rule structural:
  copy that quotes a number must name the facts it rests on.
*/

import { describe, expect, it } from "vitest";
import { facts, type Fact, type FactKey } from "@/content/facts";
import { workRows } from "@/content/site";
import { gate } from "@/lib/facts";

const confirmed = (Object.keys(facts) as FactKey[]).filter((k) => facts[k].status === "confirmed");
const pending = (Object.keys(facts) as FactKey[]).filter((k) => facts[k].status === "confirm");

describe("gate", () => {
  it("shows copy whose facts are all confirmed, in every build", () => {
    expect(gate(confirmed.slice(0, 3), true)).toBe("show");
    expect(gate(confirmed.slice(0, 3), false)).toBe("show");
    expect(gate([], false)).toBe("show");
  });

  it("marks copy resting on any pending fact in development and hides it in production", () => {
    const mixed = [confirmed[0], pending[0]];
    expect(gate(mixed, true)).toBe("mark");
    expect(gate(mixed, false)).toBe("hide");
  });
});

describe("work rows", () => {
  const hasNumber = (s?: string) => !!s && /\d/.test(s);

  it.each(workRows.map((r) => [r.slug, r] as const))(
    "%s names the facts behind its big figure",
    (_, row) => {
      if (hasNumber(row.bigFigure) || hasNumber(row.bigFigureLabel)) {
        expect(row.bigFigureFacts?.length).toBeGreaterThan(0);
      }
      for (const k of [...(row.bigFigureFacts ?? []), ...(row.figureFacts ?? [])]) expect(facts).toHaveProperty(k);
    },
  );

  it("names the facts behind every figure that plots numbers", () => {
    for (const row of workRows.filter((r) => r.figure === "bars" || r.figure === "columns")) {
      expect(row.figureFacts?.length, row.slug).toBeGreaterThan(0);
    }
  });

  it("hides today's unconfirmed headlines in production", () => {
    const hidden = workRows.filter((r) => r.bigFigure && gate(r.bigFigureFacts ?? [], false) === "hide");
    expect(hidden.map((r) => r.slug)).toEqual(["robust-radiotherapy-scheduling", "income-prediction-digital-bank"]);
  });
});

describe("facts register", () => {
  it("gives every pending fact audit strings, so the build audit can find leaks", () => {
    for (const k of pending) expect((facts[k] as Fact).audit?.length, k).toBeGreaterThan(0);
  });
});
