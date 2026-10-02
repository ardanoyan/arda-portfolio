import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
/* KaTeX's stylesheet and fonts, bundled and served from this site (brief 10) */
import "katex/dist/katex.min.css";
import { Figure } from "@/components/figures/Figure";
import { MathText } from "@/components/MathText";
import { caseBodies, caseBySlug, caseSlugs } from "@/lib/cases";
import { CONFIRM_MARK, gate, showPlaceholders } from "@/lib/facts";
import styles from "@/components/case/Case.module.css";

/* A case page (brief 6.2), one per work row; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return caseSlugs.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = caseBySlug((await params).slug);
  if (!c) return {};
  return {
    title: c.row.title,
    description: c.row.summary,
    alternates: { canonical: `/work/${c.row.slug}` },
  };
}

const Mark = () => <span className="confirm"> {CONFIRM_MARK}</span>;

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const c = caseBySlug(slug);
  if (!c) notFound();
  const { row, meta, prev, next } = c;
  const { default: Body } = await caseBodies[slug]();

  /* the same gates as the home row: numbers on unconfirmed facts never ship */
  const big = row.bigFigure ? gate(row.bigFigureFacts ?? []) : "hide";
  const fig = gate(row.figureFacts ?? []);
  const myPart = gate(meta.myPart.facts ?? []);
  const showLinks = meta.links.length > 0 || (showPlaceholders && meta.todo);

  return (
    <article className={`container ${styles.case}`}>
      <p className={styles.back}>
        <Link href="/#work">
          <span aria-hidden="true">←</span> Selected work
        </Link>
      </p>

      <header className={styles.head}>
        <h1 className={styles.title}>{row.title}</h1>
        <p className={styles.summary}>{row.summary}</p>
      </header>

      <dl className={styles.meta}>
        <div>
          <dt>Year</dt>
          <dd>{row.year}</dd>
        </div>
        <div>
          <dt>Kind</dt>
          <dd className={row.kind === "Research" ? styles.research : undefined}>{row.kind}</dd>
        </div>
        <div>
          <dt>Where</dt>
          <dd>{meta.where}</dd>
        </div>
        {meta.team ? (
          <div>
            <dt>Team</dt>
            <dd>{meta.team}</dd>
          </div>
        ) : null}
        {myPart !== "hide" ? (
          <div>
            <dt>My part</dt>
            <dd>
              {meta.myPart.text}
              {myPart === "mark" ? <Mark /> : null}
            </dd>
          </div>
        ) : null}
        <div className={styles.stackItem}>
          <dt>Stack</dt>
          <dd>{row.stack}</dd>
        </div>
      </dl>

      {fig !== "hide" || big !== "hide" ? (
        <section className={styles.key} aria-label="Key figure">
          {fig !== "hide" ? (
            <figure className={styles.figure}>
              <div className={`${styles.well} ${row.figure === "path" ? styles.fit : ""}`}>
                <Figure kind={row.figure} large />
              </div>
              <figcaption className={styles.caption}>
                <MathText text={row.figureCaption} />
                {fig === "mark" ? <Mark /> : null}
              </figcaption>
            </figure>
          ) : null}
          {big !== "hide" ? (
            <p className={styles.stat}>
              <span className={styles.bigFigure}>{row.bigFigure}</span>
              <span className={styles.statLabel}>
                {row.bigFigureLabel}
                {big === "mark" ? <Mark /> : null}
              </span>
            </p>
          ) : null}
        </section>
      ) : null}

      <div className={styles.body}>
        <Body />

        {showLinks ? (
          <section className={styles.section} aria-labelledby="links">
            <h2 id="links" className={styles.sectionTitle}>
              Links
            </h2>
            <div className={styles.sectionBody}>
              {meta.links.length ? (
                <ul className={styles.links}>
                  {meta.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.text}</Link>, {l.note}.
                    </li>
                  ))}
                </ul>
              ) : null}
              {showPlaceholders && meta.todo ? <p className="confirm">{meta.todo}</p> : null}
            </div>
          </section>
        ) : null}
      </div>

      <nav className={styles.pager} aria-label="More cases">
        <Link href={`/work/${prev.slug}`} className={styles.prev}>
          <span className={styles.pagerLabel}>
            <span aria-hidden="true">←</span> Previous case
          </span>
          <span className={styles.pagerTitle}>{prev.title}</span>
        </Link>
        <Link href={`/work/${next.slug}`} className={styles.next}>
          <span className={styles.pagerLabel}>
            Next case <span aria-hidden="true">→</span>
          </span>
          <span className={styles.pagerTitle}>{next.title}</span>
        </Link>
      </nav>
    </article>
  );
}
