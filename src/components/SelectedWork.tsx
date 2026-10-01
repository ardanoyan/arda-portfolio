import Link from "next/link";
import { workRows } from "@/content/site";
import { Figure } from "@/components/figures/Figure";
import { CONFIRM_MARK, gate } from "@/lib/facts";
import styles from "./SelectedWork.module.css";

export function SelectedWork() {
  return (
    <section id="work" className={`container ${styles.section}`}>
      <h2 className={styles.title}>Selected work</h2>

      <div className={styles.rows}>
        {workRows.map((row) => {
          /* numbers resting on unconfirmed facts never reach a production build */
          const big = row.bigFigure ? gate(row.bigFigureFacts ?? []) : "hide";
          const fig = gate(row.figureFacts ?? []);
          return (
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

                {big !== "hide" ? (
                  <p className={styles.figureBlock}>
                    <span className={styles.bigFigure}>{row.bigFigure}</span>
                    <span className={styles.figureLabel}>
                      {row.bigFigureLabel}
                      {big === "mark" ? <span className="confirm"> {CONFIRM_MARK}</span> : null}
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

              {fig !== "hide" ? (
                <div className={styles.well}>
                  <div className={styles.wellInner}>
                    <Figure kind={row.figure} />
                  </div>
                  <p className={styles.wellCaption}>
                    {row.figureCaption}
                    {fig === "mark" ? <span className="confirm"> {CONFIRM_MARK}</span> : null}
                  </p>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
