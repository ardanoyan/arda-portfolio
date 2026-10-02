import Link from "next/link";
import { footer } from "@/content/site";
import styles from "./SiteFooter.module.css";

/* Every wall page is static, so this runs at build time: it is the build date (brief 7.7). */
const built = new Date();
const builtIso = built.toISOString().slice(0, 10);
const builtLabel = built.toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.line}>
          {footer.copyright}.{" "}
          <span className={styles.updated}>
            {footer.lastUpdated}{" "}
            <time className={styles.date} dateTime={builtIso}>
              {builtLabel}
            </time>
          </span>
        </p>
        <p className={styles.colophon}>
          {footer.colophon} <Link href="/colophon">Colophon</Link>
        </p>
      </div>
    </footer>
  );
}
