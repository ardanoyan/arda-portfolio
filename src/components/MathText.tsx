/* Greek variables in running copy, set in the maths face (brief 4: STIX Two
   Text italic, for alpha, beta and inline variables), as the prototype's
   <span class="math">. */
export function MathText({ text }: { text: string }) {
  return text.split(/([α-ωΓ-Ω])/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="math">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
