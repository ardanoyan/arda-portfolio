"use client";

import { useRef, useState } from "react";
import styles from "./CopyEmail.module.css";

/* Brief 7.2: copy to clipboard, fall back to selecting the text. */
export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");
  const emailRef = useRef<HTMLAnchorElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
      setTimeout(() => setLabel("Copy email"), 1800);
    } catch {
      const node = emailRef.current;
      if (node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setLabel("Selected, press Ctrl+C");
      setTimeout(() => setLabel("Copy email"), 2600);
    }
  }

  return (
    <span className={styles.wrap}>
      <a ref={emailRef} href={`mailto:${email}`} className={styles.email}>
        {email}
      </a>
      <button type="button" onClick={copy} className={styles.button}>
        {label}
      </button>
    </span>
  );
}
