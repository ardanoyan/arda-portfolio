/* Site mark: the prototype's small cut polytope (brief section 4, "small marks";
   design/src/body.html, header). */
export function PolytopeMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 8.2 10.2 3.2 19.2 5.2 21 14.2 14 21 5 17.2Z" />
      <path d="M10.2 3.2 12.2 11.4 21 14.2M12.2 11.4 5 17.2M4 8.2 12.2 11.4M12.2 11.4 14 21" />
    </svg>
  );
}
