"use client";

import { useState } from "react";
import Link from "next/link";
import { timelineFilters, timelineRows, timelineIntro } from "@/content/site";
import styles from "./Timeline.module.css";

const catFor: Record<string, string | null> = {
  All: null,
  Research: "research",
  Industry: "industry",
  Projects: "project",
  Education: "education",
};

export function Timeline() {
  const [active, setActive] = useState<string>("All");

  const counts = Object.fromEntries(
    timelineFilters.map((f) => {
      const cat = catFor[f];
      return [f, cat ? timelineRows.filter((r) => r.cat === cat).length : timelineRows.length];
    }),
  );

  const activeCat = catFor[active];
  const rows = activeCat
    ? timelineRows.filter((r) => r.cat === activeCat)
    : timelineRows;

  return (
    <section id="timeline" className={styles.section}>
      <div className="container">
        <div className="section-head">
          <h2>Timeline</h2>
          <p>{timelineIntro}</p>
        </div>

        <div className={styles.chips} role="group" aria-label="Filter timeline">
          {timelineFilters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={active === f}
              onClick={() => setActive(f)}
              className={styles.chip}
            >
              {f}
              <span className={styles.count}>{counts[f]}</span>
            </button>
          ))}
        </div>

        <ol className={styles.rows}>
          {rows.map((row) => (
            <li key={`${row.date}-${row.title}`} className={styles.row} data-cat={row.cat}>
              <span className={styles.date}>{row.date}</span>
              <span className={styles.rowTitle}>
                {row.href ? <Link href={row.href}>{row.title}</Link> : row.title}
              </span>
              <span className={styles.org}>{row.org}</span>
              <span
                className={`${styles.tag} ${row.cat === "research" ? styles.tagResearch : ""}`}
              >
                <span className="lattice" aria-hidden="true" />
                {row.tag}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
