import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Todo } from "@/components/case/mdx";

/* Paintings, sculptures and client websites are out of scope for v1 (brief 0).
   The route is kept for later, off unless NEXT_PUBLIC_STUDIO=1; off, it is a 404. */
const enabled = process.env.NEXT_PUBLIC_STUDIO === "1";

export const metadata: Metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  if (!enabled) notFound();
  return (
    <div className="container" style={{ paddingBlock: "var(--section-pad)" }}>
      <h1>Studio</h1>
      <Todo>[STUDIO] paintings and sculptures, when Arda adds them</Todo>
    </div>
  );
}
