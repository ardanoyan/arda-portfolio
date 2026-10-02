import type { Metadata } from "next";
import { About } from "@/components/About";
import { SelectedWork } from "@/components/SelectedWork";
import { Studies } from "@/components/studies/Studies";
import { Timeline } from "@/components/Timeline";
import { Pieces } from "@/components/Pieces";
import { Contact } from "@/components/Contact";

/* only the home page is canonical at "/"; the 404 and others must not inherit it */
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <About />
      <SelectedWork />
      <Studies />
      <Timeline />
      <Pieces />
      <Contact />
    </>
  );
}
