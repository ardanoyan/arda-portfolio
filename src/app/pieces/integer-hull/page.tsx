import type { Metadata } from "next";
import { IntegerHullRoom } from "@/components/pieces/IntegerHullRoom";
import { pieces } from "@/content/site";

const hull = pieces.plates.find((p) => p.slug === "integer-hull")!;

export const metadata: Metadata = {
  title: hull.title,
  description: hull.description,
  alternates: { canonical: "/pieces/integer-hull" },
};

export default function IntegerHullPage() {
  return <IntegerHullRoom />;
}
