import { facts, type Fact, type FactKey } from "@/content/facts";

/*
  The production gate from brief section 1.1.

  In production a fact whose status is "confirm" must not render at all.
  In development it renders with a visible [CONFIRM] marker so the gap is
  obvious while building.
*/

const isDev = process.env.NODE_ENV !== "production";

/** Returns the fact text, or null when it must not be shown. */
export function fact(key: FactKey): string | null {
  const entry = facts[key];
  if (entry.status === "confirmed") return entry.value;
  return isDev ? `${entry.value} [CONFIRM]` : null;
}

/** True when the fact is safe to render in the current build. */
export function hasFact(key: FactKey): boolean {
  return fact(key) !== null;
}

/** Every fact still awaiting sign-off, for the build report. */
export function pendingFacts(): { key: string; note?: string }[] {
  return Object.entries(facts as Record<string, Fact>)
    .filter(([, f]) => f.status === "confirm")
    .map(([key, f]) => ({ key, note: f.note }));
}
