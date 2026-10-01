/* Site mark: a small polytope line drawing (brief section 4, "small marks"). */
export function PolytopeMark({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.4 20.4 7.6v8.8L12 21.6 3.6 16.4V7.6z" />
      <path d="M12 2.4 12 12m0 0 8.4 4.4M12 12 3.6 16.4" opacity="0.55" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
