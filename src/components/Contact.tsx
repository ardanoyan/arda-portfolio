import { CopyEmail } from "@/components/CopyEmail";
import { contact } from "@/content/site";
import { facts } from "@/content/facts";
import { fact } from "@/lib/facts";
import styles from "./Contact.module.css";

/* "Relocating to Berlin. Available now. No visa sponsorship required." with
   the last sentence held back until the work-authorisation wording is confirmed. */
const availability = [facts.locationLine.value, facts.availability.value, fact("workAuth")]
  .filter(Boolean)
  .map((s) => `${s}.`)
  .join(" ");

export function Contact() {
  return (
    <section id="contact" className={`container ${styles.section}`}>
      <p className={styles.label}>{contact.label}</p>
      <p className={styles.email}>
        <a href={`mailto:${facts.email.value}`}>{facts.email.value}</a>
      </p>
      <div className={styles.row}>
        <CopyEmail email={facts.email.value} />
        <a
          href={facts.linkedin.value}
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
      </div>
      <p className={styles.availability}>{availability}</p>
    </section>
  );
}
