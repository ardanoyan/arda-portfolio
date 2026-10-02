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
  return isDev ? `${entry.value} ${CONFIRM_MARK}` : null;
}

/** True when the fact is safe to render in the current build. */
export function hasFact(key: FactKey): boolean {
  return fact(key) !== null;
}

export const CONFIRM_MARK = "[CONFIRM]";

/** Labelled placeholders such as "[YOUR PART]" and drafts show only in
    development; a production build leaves them out (brief 1.1). */
export const showPlaceholders = isDev;

export type Gate = "show" | "mark" | "hide";

/**
 * For copy that quotes several facts at once, such as a headline number and
 * its label: "show" when all are confirmed, otherwise "mark" in development
 * (render with CONFIRM_MARK) and "hide" in production.
 */
export function gate(keys: readonly FactKey[], dev: boolean = isDev): Gate {
  if (keys.every((k) => facts[k].status === "confirmed")) return "show";
  return dev ? "mark" : "hide";
}

/** Every fact still awaiting sign-off, for the build report. */
export function pendingFacts(): { key: string; note?: string }[] {
  return Object.entries(facts as Record<string, Fact>)
    .filter(([, f]) => f.status === "confirm")
    .map(([key, f]) => ({ key, note: f.note }));
}
