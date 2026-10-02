import { CopyEmail } from "@/components/CopyEmail";
import { about } from "@/content/site";
import { facts } from "@/content/facts";
import { CONFIRM_MARK, fact, gate, hasFact, showPlaceholders } from "@/lib/facts";
import styles from "./About.module.css";

export function About() {
  const beforeGate = gate(about.before.facts);
  return (
    <section className={`container ${styles.section}`} aria-labelledby="name">
      <div className={styles.grid}>
        <figure className={styles.portraitWrap}>
          {/* Until Arda's photo arrives (brief 14.1): an empty frame, with the
              art direction shown in development only. The publish audit
              reads data-portrait and blocks production while it is missing. */}
          {showPlaceholders ? (
            <div className={styles.portrait} role="img" aria-label="Portrait placeholder" data-portrait="missing">
              <span className={styles.portraitNote}>
                [YOUR PORTRAIT] 4:5, natural light, plain wall, looking slightly
                off camera
              </span>
            </div>
          ) : (
            <div className={styles.portrait} aria-hidden="true" data-portrait="missing" />
          )}
          <figcaption className={styles.caption}>
            {about.portraitCaption}
          </figcaption>
        </figure>

        <div className={styles.text}>
          <h1 id="name" className={styles.name}>
            {facts.name.value}
          </h1>
          <p className={styles.role}>{facts.roleLine.value}</p>

          <div className={styles.reach}>
            <CopyEmail email={facts.email.value} />
            <a
              href={facts.linkedin.value}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.linkedin}
            >
              LinkedIn
            </a>
          </div>

          <p className={styles.intro}>{about.intro}</p>
          <p className={styles.body}>
            {about.second}{" "}
            {beforeGate === "hide" ? about.before.fallback : about.before.text}
            {beforeGate === "mark" ? <span className="confirm"> {CONFIRM_MARK}</span> : null}
          </p>

          <p>
            <a href="#contact" className={styles.openTo}>
              {about.openTo} <span aria-hidden="true">→</span>
            </a>
          </p>

          <ul className={styles.facts}>
            <li>
              <span className="lattice" aria-hidden="true" />
              {facts.locationLine.value}
            </li>
            <li>
              <span className="lattice" aria-hidden="true" />
              {facts.availability.value}
            </li>
            {hasFact("workAuth") ? (
              <li>
                <span className="lattice" aria-hidden="true" />
                {fact("workAuth")}
              </li>
            ) : null}
          </ul>

          <details className={styles.more}>
            <summary>{about.moreAboutMeLabel}</summary>
            <p>{about.moreAboutMe}</p>
            {hasFact("languages") ? (
              <p>{about.languagesSentence}</p>
            ) : null}
          </details>
        </div>
      </div>
    </section>
  );
}
