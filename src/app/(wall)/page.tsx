import { About } from "@/components/About";
import { SelectedWork } from "@/components/SelectedWork";
import { Timeline } from "@/components/Timeline";
import { Pieces } from "@/components/Pieces";
import { Contact } from "@/components/Contact";

export default function Home() {
  return (
    <>
      <About />
      <SelectedWork />
      <Timeline />
      <Pieces />
      <Contact />
    </>
  );
}
