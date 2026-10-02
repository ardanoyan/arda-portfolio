import Link from "next/link";
import { footer } from "@/content/site";
import { builtIso, builtLabel } from "@/lib/build";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={`no-print ${styles.footer}`}>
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
