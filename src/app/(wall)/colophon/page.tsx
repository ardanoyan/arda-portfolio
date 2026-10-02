import type { Metadata } from "next";
import Colophon from "@/content/colophon.mdx";
import { builtIso, builtLabel } from "@/lib/build";
import styles from "@/components/case/Case.module.css";

export const metadata: Metadata = {
  title: "Colophon",
  description: "How this site is made: type, stack and the pieces.",
  alternates: { canonical: "/colophon" },
};

/* The colophon (brief 5), laid out like a case page. */
export default function ColophonPage() {
  return (
    <article className={`container ${styles.case}`}>
      <header className={styles.head}>
        <h1 className={styles.title}>Colophon</h1>
        <p className={styles.summary}>How this site is made.</p>
      </header>
      <div className={styles.body}>
        <Colophon />
        <section className={styles.section} aria-labelledby="updated">
          <h2 id="updated" className={styles.sectionTitle}>
            Last updated
          </h2>
          <div className={styles.sectionBody}>
            <p>
              <time dateTime={builtIso}>{builtLabel}</time>
            </p>
          </div>
        </section>
      </div>
    </article>
  );
}
