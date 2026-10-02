import { facts } from "@/content/facts";
import { ogSize, ogType, wallImage } from "@/lib/og";

/* The default share image for every wall page without its own (brief 10). */
export const alt = `${facts.name.value}. ${facts.roleLine.value}`;
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return wallImage(facts.name.value, facts.roleLine.value);
}
