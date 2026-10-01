import Link from "next/link";
import { PolytopeMark } from "@/components/PolytopeMark";
import { nav } from "@/content/site";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.mark} aria-label="Home">
          <PolytopeMark />
          <span className={styles.wordmark}>A. N. Karasoglu</span>
        </Link>
        <nav aria-label="Primary" className={styles.nav}>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className={styles.link}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
