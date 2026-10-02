import type { Metadata } from "next";
import Link from "next/link";
import { cv, type CvEntry, type CvLine } from "@/content/cv";
import { facts } from "@/content/facts";
import { CONFIRM_MARK, gate } from "@/lib/facts";
import styles from "./Cv.module.css";

/* The CV (brief 7.8): the HTML version of Arda's one-page CV, with an A4 print
   stylesheet. /Karasoglu_Arda_CV.pdf is printed from this page by
   scripts/cv-pdf.mjs against a production build, so it carries the same gates. */

export const metadata: Metadata = {
  title: "CV",
  description: `${facts.name.value}: ${cv.headline}. Experience, projects, education and skills.`,
  alternates: { canonical: "/cv" },
};

const PDF = "/Karasoglu_Arda_CV.pdf";
const linkedinText = facts.linkedin.value.replace(/^https:\/\/www\./, "");

/* a line resting on unconfirmed facts: marked in development, gone in production */
function visible<T extends CvLine>(lines: readonly T[]) {
  return lines
    .map((l) => ({ ...l, g: gate(l.facts ?? []) }))
    .filter((l) => l.g !== "hide");
}

const Mark = () => <span className="confirm"> {CONFIRM_MARK}</span>;

function Entry({ e }: { e: CvEntry }) {
  const bullets = visible(e.bullets);
  return (
    <article className={styles.entry}>
      <div className={styles.entryHead}>
        <h3 className={styles.entryTitle}>
          {e.href ? <Link href={e.href}>{e.title}</Link> : e.title}
        </h3>
        <p className={styles.dates}>{e.dates}</p>
      </div>
      <p className={styles.org}>{e.org}</p>
      {bullets.length ? (
        <ul className={styles.bullets}>
          {bullets.map((b) => (
            <li key={b.text}>
              {b.text}
              {b.g === "mark" ? <Mark /> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {e.tools ? (
        <p className={styles.tools}>
          <span className={styles.toolsLabel}>Tools:</span> {e.tools}
        </p>
      ) : null}
    </article>
  );
}

export default function CvPage() {
  const summary = visible(cv.summary);
  const skills = visible(cv.skills);
  const ed = cv.education;
  const skillsTitle = skills.some((s) => s.label === "Work Authorization")
    ? "Skills, languages and work authorization"
    : "Skills and languages";

  return (
    <article className={`container ${styles.cv}`}>
      <header className={styles.head}>
        <div className={styles.identity}>
          <h1 className={styles.name}>{facts.name.value}</h1>
          <p className={styles.headline}>{cv.headline}</p>
          <p className={styles.reach}>
            <span>{cv.location}</span>
            <a href={`mailto:${facts.email.value}`}>{facts.email.value}</a>
            <a href={facts.linkedin.value} target="_blank" rel="noopener noreferrer">
              {linkedinText}
            </a>
          </p>
        </div>
        <p className={styles.download}>
          <a href={PDF} download>
            Download PDF <span aria-hidden="true">↓</span>
          </a>
        </p>
      </header>

      <p className={styles.summary}>
        {summary.map((s, i) => (
          <span key={s.text}>
            {i ? " " : null}
            {s.text}
            {s.g === "mark" ? <Mark /> : null}
          </span>
        ))}
      </p>

      <section className={styles.section} aria-labelledby="cv-experience">
        <h2 id="cv-experience" className={styles.sectionTitle}>
          Experience
        </h2>
        <div className={styles.entries}>
          {cv.experience.map((e) => (
            <Entry key={e.title} e={e} />
          ))}
          <p className={styles.earlier}>
            <span className={styles.toolsLabel}>Earlier:</span> {cv.earlier}
          </p>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="cv-projects">
        <h2 id="cv-projects" className={styles.sectionTitle}>
          Selected projects
        </h2>
        <div className={styles.entries}>
          {cv.projects.map((e) => (
            <Entry key={e.title} e={e} />
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="cv-education">
        <h2 id="cv-education" className={styles.sectionTitle}>
          Education
        </h2>
        <div className={styles.entries}>
          <article className={styles.entry}>
            <div className={styles.entryHead}>
              <h3 className={styles.entryTitle}>{ed.title}</h3>
              <p className={styles.dates}>{ed.dates}</p>
            </div>
            <p className={styles.org}>{ed.org}</p>
            {ed.lines.map((l) => (
              <p key={l} className={styles.line}>
                {l}
              </p>
            ))}
            <p className={styles.line}>
              <span className={styles.toolsLabel}>{ed.research.label}</span>{" "}
              <Link href={ed.research.href}>{ed.research.text}</Link>
            </p>
            <p className={styles.line}>
              <span className={styles.toolsLabel}>{ed.certifications.label}</span> {ed.certifications.text}
            </p>
          </article>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="cv-skills">
        <h2 id="cv-skills" className={styles.sectionTitle}>
          {skillsTitle}
        </h2>
        <dl className={styles.skills}>
          {skills.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>
                {s.text}
                {s.g === "mark" ? <Mark /> : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}
