import { About } from "@/components/About";
import { SelectedWork } from "@/components/SelectedWork";
import { Studies } from "@/components/studies/Studies";
import { Timeline } from "@/components/Timeline";
import { Pieces } from "@/components/Pieces";
import { Contact } from "@/components/Contact";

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
