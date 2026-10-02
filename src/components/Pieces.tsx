import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { pieces } from "@/content/site";
import { HULL_STILL_SIZES, hullStill } from "@/components/pieces/hullStill";
import { ZigzagPlate } from "@/components/pieces/ZigzagPlate";
import { RoofPackingPlate } from "@/components/pieces/RoofPackingPlate";
import styles from "./Pieces.module.css";

export function Pieces() {
  return (
    <section id="pieces" className={styles.section}>
      <div className="container">
        <div className="section-head">
          <h2>{pieces.sectionTitle}</h2>
          <p>{pieces.sectionIntro}</p>
        </div>

        <ul className={styles.grid}>
          {pieces.plates.map((plate) => (
            <li key={plate.slug} id={`piece-${plate.slug}`} className={styles.item}>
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
                  {/* shares its name with the room's stage still: the plate morphs into the room */}
                  <ViewTransition name="integer-hull" share="morph" default="none">
                    <div className={styles.still}>
                      <Image
                        src={hullStill}
                        alt="A white marble polytope with blue-grey veins, cut into facets, floating among faint lattice points."
                        sizes={HULL_STILL_SIZES}
                        className={styles.stillImage}
                      />
                    </div>
                  </ViewTransition>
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
      </div>
    </section>
  );
}
