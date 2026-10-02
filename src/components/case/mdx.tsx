import type { ReactNode } from "react";
import { facts, type FactKey } from "@/content/facts";
import { CONFIRM_MARK, gate, showPlaceholders } from "@/lib/facts";
import styles from "./Case.module.css";

/*
  Building blocks for the case MDX (brief 6.2), available in every .mdx file
  through mdx-components.tsx. They carry the honesty gate (brief 1.1) into
  prose: copy that quotes a fact awaiting sign-off is marked in development
  and absent from a production build, and so are placeholders.
*/

type Facts = FactKey | readonly FactKey[];
const keys = (f: Facts): readonly FactKey[] => (typeof f === "string" ? [f] : f);
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const Mark = () => <span className="confirm"> {CONFIRM_MARK}</span>;

/**
 * One section of a case: heading on the left, text on the right.
 * `anyOf`: in production the section shows only if at least one of these
 * facts is confirmed (the gated parts inside hide themselves).
 * `todo`: Arda still has to write it, so it shows only in development.
 */
export function Section({
  title,
  anyOf,
  todo,
  children,
}: {
  title: string;
  anyOf?: Facts;
  todo?: string;
  children?: ReactNode;
}) {
  if (todo && !showPlaceholders) return null;
  if (anyOf && keys(anyOf).every((k) => gate([k]) === "hide")) return null;
  const id = slug(title);
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      <div className={styles.sectionBody}>
        {children}
        {todo ? <p className="confirm">{todo}</p> : null}
      </div>
    </section>
  );
}

/** Copy resting on facts: shown when all are confirmed, marked in development, absent in production. */
export function G({ f, block, children }: { f: Facts; block?: boolean; children: ReactNode }) {
  const g = gate(keys(f));
  if (g === "hide") return null;
  if (g === "show") return <>{children}</>;
  return block ? (
    <div className={styles.gated}>
      {children}
      <p className="confirm">{CONFIRM_MARK}</p>
    </div>
  ) : (
    <>
      {children}
      <Mark />
    </>
  );
}

/** A fact's own wording as a paragraph, gated like G. */
export function FactP({ k }: { k: FactKey }) {
  const g = gate([k]);
  if (g === "hide") return null;
  return (
    <p>
      {facts[k].value}
      {g === "mark" ? <Mark /> : null}
    </p>
  );
}

/** A labelled placeholder such as "[WHY]": development only. */
export function Todo({ children }: { children: ReactNode }) {
  if (!showPlaceholders) return null;
  return <p className="confirm">{children}</p>;
}
