"use client";

import { useRef, useState } from "react";
import styles from "./CopyEmail.module.css";

/* Brief 7.2: copy to clipboard, fall back to selecting the text. Contact
   shows the address once, large, so there the button selects that instead. */
export function CopyEmail({
  email,
  showAddress = true,
  targetId,
}: {
  email: string;
  showAddress?: boolean;
  targetId?: string;
}) {
  const [label, setLabel] = useState("Copy email");
  const emailRef = useRef<HTMLAnchorElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
      setTimeout(() => setLabel("Copy email"), 1800);
    } catch {
      const node = targetId ? document.getElementById(targetId) : emailRef.current;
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
      {showAddress ? (
        <a ref={emailRef} href={`mailto:${email}`} className={styles.email}>
          {email}
        </a>
      ) : null}
      <button type="button" onClick={copy} className={styles.button}>
        {label}
      </button>
    </span>
  );
}
