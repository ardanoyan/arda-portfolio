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

export function PathSteps() {
  return (
    <ol
      style={{
        listStyle: "none",
        margin: 0,
        padding: "18px 22px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "10px",
        height: "100%",
        fontFamily: "var(--mono)",
        fontSize: "0.75rem",
        letterSpacing: "0.02em",
        color: "var(--stone)",
      }}
    >
      {steps.map((step, i) => (
        <li
          key={step}
          style={{ display: "flex", alignItems: "center", gap: "10px" }}
        >
          <span style={{ color: "var(--chalk-night)" }}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
