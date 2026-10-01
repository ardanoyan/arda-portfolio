import { CopyEmail } from "@/components/CopyEmail";
import { about } from "@/content/site";
import { facts } from "@/content/facts";
import { fact, hasFact } from "@/lib/facts";
import styles from "./About.module.css";

export function About() {
  return (
    <section className={`container ${styles.section}`} aria-labelledby="name">
      <div className={styles.grid}>
        <figure className={styles.portraitWrap}>
          <div className={styles.portrait} role="img" aria-label="Portrait placeholder">
            <span className={styles.portraitNote}>
              [YOUR PORTRAIT] 4:5, natural light, plain wall, looking slightly
              off camera
            </span>
          </div>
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
          <p className={styles.body}>{about.second}</p>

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
