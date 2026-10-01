/*
  The Integer Hull plate still, shared by the wall's plate and the room.
  Both ask next/image for the same `sizes`, so the browser picks the same
  file: the room's copy is already cached when the plate morphs into it.
  In the room the still is 646/900 of the stage height at 760:646, about
  85vh wide; on tall screens it is 89.75% of the width.
*/

export { default as hullStill } from "@/assets/integer-hull-still.png";

export const HULL_STILL_SIZES = "(max-aspect-ratio: 9409/10000) 90vw, 85vh";
