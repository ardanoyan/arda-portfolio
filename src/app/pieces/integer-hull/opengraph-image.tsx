import { pieces } from "@/content/site";
import { ogSize, ogType, roomImage } from "@/lib/og";

/* The room's share image: the plate still on the night ground (brief 10). */
export const alt = "Integer Hull: a marble polytope cut until every corner is an integer point.";
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return roomImage("Integer Hull", pieces.room.artistLine, "integer-hull-still.png");
}
