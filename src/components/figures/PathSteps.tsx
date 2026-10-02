/*
  PVhane figure (brief 7.3): the dealer's four-step path as an ordered
  list in mono on night. Markup, not canvas.
*/

const steps = [
  "Search an address on satellite imagery",
  "Draw the roofs, setbacks and obstacles",
  "Automatic module layout, live kWp",
  "Annual yield from PVGIS 5.3",
];

/* `large` on the case page, where the well is twice as wide */
export function PathSteps({ large = false }: { large?: boolean }) {
  return (
    <ol
      style={{
        listStyle: "none",
        margin: 0,
        padding: large ? "32px" : "22px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: large ? "14px" : "10px",
        height: "100%",
        fontFamily: "var(--mono)",
        fontSize: large ? "0.875rem" : "0.75rem",
        letterSpacing: "0.02em",
        color: "var(--stone)",
      }}
    >
      {steps.map((step, i) => (
        <li
          key={step}
          style={{ display: "flex", alignItems: "center", gap: "10px" }}
        >
          <span aria-hidden="true">{i + 1}.</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
