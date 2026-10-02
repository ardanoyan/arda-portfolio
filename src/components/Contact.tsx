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
  const [local, domain] = facts.email.value.split("@");
  return (
    <section id="contact" className={styles.section}>
      <div className="container">
        <p className={styles.label}>{contact.label}</p>
        <p className={styles.email}>
          {/* a long address breaks at the @ on phones, never inside the domain */}
          <a id="contact-email" href={`mailto:${facts.email.value}`}>
            {local}
            <wbr />@{domain}
          </a>
        </p>
        <div className={styles.row}>
          <CopyEmail email={facts.email.value} showAddress={false} targetId="contact-email" />
          <a
            href={facts.linkedin.value}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <span className={styles.availability}>{availability}</span>
        </div>
      </div>
    </section>
  );
}
