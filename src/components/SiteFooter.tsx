import Link from "next/link";
import { footer } from "@/content/site";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.line}>{footer.copyright}</p>
        <p className={styles.colophon}>
          {footer.colophon} <Link href="/colophon">Colophon</Link>
        </p>
      </div>
    </footer>
  );
}
