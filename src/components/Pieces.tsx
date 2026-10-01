import Link from "next/link";
import { pieces } from "@/content/site";
import { ZigzagPlate } from "@/components/pieces/ZigzagPlate";
import { RoofPackingPlate } from "@/components/pieces/RoofPackingPlate";
import styles from "./Pieces.module.css";

export function Pieces() {
  return (
    <section id="pieces" className={`container ${styles.section}`}>
      <h2 className={styles.title}>{pieces.sectionTitle}</h2>
      <p className={styles.intro}>{pieces.sectionIntro}</p>

      <ul className={styles.grid}>
        {pieces.plates.map((plate) => (
          <li key={plate.slug} className={styles.item}>
            {plate.slug === "zigzag" ? (
              <ZigzagPlate />
            ) : plate.slug === "roof-packing" ? (
              <RoofPackingPlate />
            ) : (
              <Link
                href="/pieces/integer-hull"
                className={styles.stillLink}
                aria-label="Enter the Integer Hull room"
              >
                <div className={styles.still}>
                  <span className={styles.stillNote}>
                    [PLATE STILL] generated in phase 3
                  </span>
                </div>
              </Link>
            )}
            <h3 className={styles.plateTitle}>{plate.title}</h3>
            <p className={styles.meta}>{plate.meta}</p>
            <p className={styles.description}>{plate.description}</p>
            {plate.linkText ? (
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
