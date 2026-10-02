import { studiesIntro, type Study } from "@/content/studies";
import { arrangeGroup, creditParts, showPlanned, studyGroups, type Card } from "@/lib/studies";
/* server-side only: labels and wide flags; the drawing code loads lazily in StudyPlate */
import { SKETCHES } from "./sketches";
import { StudyDrawer } from "./StudyDrawer";
import { StudyPlate } from "./StudyPlate";
import styles from "./Studies.module.css";

/*
  Studies (brief 7.3a): a drawer of small night plates, one block per theme.
  Renders nothing while no study is visible.
*/

const wideSketch = (name: Study["sketch"]) => !!SKETCHES[name].wide;

export function Studies() {
  const groups = studyGroups();
  if (!groups.length) return null;

  return (
    <section id="studies" className={styles.section} aria-labelledby="studies-title">
      <div className="container">
        <div className={styles.head}>
          <h2 id="studies-title" className={styles.title}>
            Studies
          </h2>
          <p className={styles.intro}>{studiesIntro}</p>
        </div>

        {groups.map(({ group, label, studies }, gi) => (
          <section key={group} className={styles.group} aria-labelledby={`sg-${group}`}>
            <header className={styles.groupHead}>
              <span className={styles.index}>{String(gi + 1).padStart(2, "0")}</span>
              <h3 id={`sg-${group}`} className={styles.groupTitle}>
                {label}
              </h3>
              <span className={styles.count}>
                {studies.length} {studies.length === 1 ? "study" : "studies"}
                {/* one card cannot scroll, so a lone study gets no swipe hint */}
                {studies.length > 1 ? <span className={styles.swipe}> · swipe</span> : null}
              </span>
            </header>
            <StudyDrawer label={`${label}, scrolls sideways`} className={styles.grid}>
              {arrangeGroup(studies, wideSketch).map((card) => (
                <StudyCard key={card.study.slug} {...card} />
              ))}
            </StudyDrawer>
          </section>
        ))}

        {showPlanned ? (
          <p className={`confirm ${styles.note}`}>
            [DEV] Planned studies show only with NEXT_PUBLIC_SHOW_PLANNED=1 in local development. The plates
            are live sketches of each problem, not results. On the live site a study appears only once it is
            finished, with its code, its result and the link to the original work.
          </p>
        ) : null}
      </div>
    </section>
  );
}

function StudyCard({ study: s, span3, span2 }: Card) {
  const done = s.status === "done";
  return (
    <article id={`study-${s.code.toLowerCase()}`} className={styles.card} data-span3={span3} data-span2={span2}>
      <div className={styles.plate}>
        <p className={styles.bar}>
          <span className={styles.code}>{s.code}</span>
          <span className={styles.kind}>{done ? "result" : "sketch"}</span>
          <span className={styles.chip} data-done={done ? "" : undefined}>
            <span className={styles.srOnly}>Status: </span>
            {done ? "Finished" : "Planned"}
          </span>
        </p>
        {done && s.figure ? <ResultFigure study={s} span3={span3} span2={span2} /> : <StudyPlate sketch={s.sketch} label={SKETCHES[s.sketch].alt} />}
      </div>
      <div className={styles.text}>
        <div className={styles.textHead}>
          <h4 className={styles.studyTitle}>{s.title}</h4>
          <p className={styles.credit}>
            {creditParts(s.credit).map((part, i) => (part.title ? <em key={i}>{part.text}</em> : part.text))}
          </p>
        </div>
        <div className={styles.textBody}>
          <p className={styles.what}>{done ? s.whatIBuilt : s.plan}</p>
          {done ? <p className={styles.result}>{s.result}</p> : null}
          <p className={styles.tags}>{s.tags}</p>
          {done ? (
            <p className={styles.links}>
              <a href={s.repoUrl} target="_blank" rel="noopener noreferrer">
                Code
              </a>
              <a href={s.originalUrl} target="_blank" rel="noopener noreferrer">
                Original work
              </a>
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/* The real result from the study's repo; the panorama where the card is wide. */
function ResultFigure({ study: s, span3, span2 }: { study: Study; span3: number; span2: number }) {
  const f = s.figure!;
  const wide = (span: number) => (span > 1 && f.panorama ? f.panorama : f.src);
  return (
    <picture className={styles.figure}>
      <source media="(max-width: 760px)" srcSet={f.src} />
      <source media="(max-width: 1040px)" srcSet={wide(span2)} />
      {/* plain img: the figures are small SVGs from the study repos */}
      <img src={wide(span3)} alt={f.alt} loading="lazy" />
    </picture>
  );
}
