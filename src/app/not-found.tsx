import type { Metadata } from "next";
import Link from "next/link";
import { HalfPlanes } from "@/components/HalfPlanes";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import styles from "@/components/NotFound.module.css";

/* 404, "Infeasible" (brief 7.9). It sits outside the wall group, so it brings
   the wall's header and footer itself. */
export const metadata: Metadata = {
  title: "Infeasible",
};

export default function NotFound() {
  return (
    <div>
      <SiteHeader />
      <main id="main" className={`container ${styles.page}`}>
        <div className={styles.text}>
          <h1 className={styles.title}>Infeasible</h1>
          <p className={styles.lead}>
            No point satisfies all of these constraints. The page you asked for does not exist.
          </p>
          <p>
            <Link href="/" className={styles.home}>
              Back to the home page <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
        <figure className={styles.figure}>
          <HalfPlanes />
        </figure>
      </main>
      <SiteFooter />
    </div>
  );
}
