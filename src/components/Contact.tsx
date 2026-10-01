import { CopyEmail } from "@/components/CopyEmail";
import { contact } from "@/content/site";
import { facts } from "@/content/facts";
import styles from "./Contact.module.css";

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
      <p className={styles.availability}>{contact.availabilityLine}</p>
    </section>
  );
}
