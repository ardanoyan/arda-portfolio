import Link from "next/link";
import { pieces } from "@/content/site";
import styles from "./Pieces.module.css";

export function Pieces() {
  return (
    <section id="pieces" className={`container ${styles.section}`}>
      <h2 className={styles.title}>{pieces.sectionTitle}</h2>
      <p className={styles.intro}>{pieces.sectionIntro}</p>

      <ul className={styles.grid}>
        {pieces.plates.map((plate) => (
          <li key={plate.slug} className={styles.item}>
            <div className={styles.plate}>
              <span className={styles.plateNote}>[PLATE] {plate.title}</span>
            </div>
            <h3 className={styles.plateTitle}>{plate.title}</h3>
            <p className={styles.meta}>{plate.meta}</p>
            <p className={styles.description}>{plate.description}</p>
            {plate.slug === "integer-hull" ? (
              <p>
                <Link href="/pieces/integer-hull" className={styles.link}>
                  {plate.linkText}
                </Link>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
