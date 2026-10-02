import Link from "next/link";
import { workIntro, workIntroMore, workRows } from "@/content/site";
import { Figure } from "@/components/figures/Figure";
import { MathText } from "@/components/MathText";
import { CONFIRM_MARK, gate } from "@/lib/facts";
import styles from "./SelectedWork.module.css";

export function SelectedWork() {
  const more = gate(workIntroMore.facts);
  return (
    <section id="work" className={styles.section}>
      <div className="container">
        <div className="section-head">
          <h2>Selected work</h2>
          <p>
            {workIntro}
            {more !== "hide" ? <> {workIntroMore.text}</> : null}
            {more === "mark" ? <span className="confirm"> {CONFIRM_MARK}</span> : null}
          </p>
        </div>

        <div className={styles.rows}>
          {workRows.map((row) => {
            /* numbers resting on unconfirmed facts never reach a production build */
            const big = row.bigFigure ? gate(row.bigFigureFacts ?? []) : "hide";
            const fig = gate(row.figureFacts ?? []);
            return (
              <article key={row.slug} className={styles.row}>
                <div className={styles.meta}>
                  <span className={styles.year}>{row.year}</span>
                  <span className={`${styles.kind} ${row.kind === "Research" ? styles.kindResearch : ""}`}>
                    {row.kind}
                  </span>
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
                  {row.crossLink ? (
                    <p>
                      <Link href={row.crossLink.href} className={styles.cross}>
                        {row.crossLink.text} <span aria-hidden="true">→</span>
                      </Link>
                    </p>
                  ) : null}
                </div>

                {fig !== "hide" ? (
                  <div className={styles.well}>
                    <div className={`${styles.wellInner} ${row.figure === "path" ? styles.fitContent : ""}`}>
                      <Figure kind={row.figure} />
                    </div>
                    <p className={styles.wellCaption}>
                      <MathText text={row.figureCaption} />
                      {fig === "mark" ? <span className="confirm"> {CONFIRM_MARK}</span> : null}
                    </p>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
