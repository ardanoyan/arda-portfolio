import Link from "next/link";
import { workRows } from "@/content/site";
import styles from "./SelectedWork.module.css";

export function SelectedWork() {
  return (
    <section id="work" className={`container ${styles.section}`}>
      <h2 className={styles.title}>Selected work</h2>

      <div className={styles.rows}>
        {workRows.map((row) => (
          <article key={row.slug} className={styles.row}>
            <div className={styles.meta}>
              <span>{row.year}</span>
              <span>{row.kind}</span>
              <span className={styles.org}>{row.org}</span>
            </div>

            <div className={styles.main}>
              <h3 className={styles.rowTitle}>
                <Link href={`/work/${row.slug}`}>{row.title}</Link>
              </h3>
              <p className={styles.summary}>{row.summary}</p>

              {row.bigFigure ? (
                <p className={styles.figureBlock}>
                  <span className={styles.bigFigure}>{row.bigFigure}</span>
                  <span className={styles.figureLabel}>
                    {row.bigFigureLabel}
                  </span>
                </p>
              ) : null}

              <p>
                <Link href={`/work/${row.slug}`} className={styles.read}>
                  Read the case <span aria-hidden="true">→</span>
                </Link>
              </p>
              <p className={styles.stack}>{row.stack}</p>
            </div>

            <div className={styles.well}>
              <div className={styles.wellInner}>
                <span className={styles.wellNote}>
                  [FIGURE] {row.figure}
                </span>
              </div>
              <p className={styles.wellCaption}>{row.figureCaption}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
