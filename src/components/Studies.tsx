import { studiesIntro, type Study } from "@/content/studies";
import { creditParts, studyGroups } from "@/lib/studies";
import styles from "./Studies.module.css";

const STATUS: Record<Study["status"], string> = {
  planned: "Planned",
  "in-progress": "In progress",
  done: "Finished",
};

/* Studies (brief 7.3a). Renders nothing while no study is visible. */
export function Studies() {
  const groups = studyGroups();
  if (!groups.length) return null;
  const preview = groups.some((g) => g.studies.some((s) => s.status !== "done"));

  return (
    <section id="studies" className={`container ${styles.section}`} aria-labelledby="studies-title">
      <h2 id="studies-title" className={styles.title}>
        Studies
      </h2>
      <p className={styles.intro}>{studiesIntro}</p>

      {groups.map(({ group, studies }) => (
        <div key={group} className={styles.group}>
          <h3 className={styles.groupTitle}>{group}</h3>
          <ol className={styles.list}>
            {studies.map((s) => (
              <li key={s.slug} className={styles.study} data-status={s.status}>
                <span className={styles.status}>{STATUS[s.status]}</span>
                <div className={styles.main}>
                  <h4 className={styles.studyTitle}>{s.title}</h4>
                  <p className={styles.credit}>
                    {creditParts(s.credit).map((part, i) =>
                      part.title ? <em key={i}>{part.text}</em> : part.text,
                    )}
                  </p>
                  {s.status === "done" ? (
                    <>
                      <p>{s.whatIBuilt}</p>
                      <p className={styles.result}>{s.result}</p>
                      {s.figure ? (
                        <div className={styles.well}>
                          {/* eslint-disable-next-line @next/next/no-img-element -- figures come from the study repos as small SVG or PNG */}
                          <img src={s.figure.src} alt={s.figure.alt} loading="lazy" />
                        </div>
                      ) : null}
                      <p className={styles.links}>
                        <a href={s.repoUrl} target="_blank" rel="noopener noreferrer">
                          Code
                        </a>
                        <a href={s.originalUrl} target="_blank" rel="noopener noreferrer">
                          Original work
                        </a>
                      </p>
                    </>
                  ) : (
                    <p>{s.plan}</p>
                  )}
                </div>
                <span className={styles.tags}>{s.tags}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}

      {preview ? (
        <p className={`confirm ${styles.note}`}>
          [DEV] Planned studies show in development only. On the live site a study appears once it is
          finished, with its code, its result and the link to the original work.
        </p>
      ) : null}
    </section>
  );
}
