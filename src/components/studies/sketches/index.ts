/* The twelve study sketches by name (the prototype's data-art keys). */

import { abtest } from "./abtest";
import { bandit } from "./bandit";
import { cargo } from "./cargo";
import { conflict } from "./conflict";
import { crew } from "./crew";
import { markov } from "./markov";
import { pruning } from "./pruning";
import { pump } from "./pump";
import { steiner } from "./steiner";
import { surgery } from "./surgery";
import { timetable } from "./timetable";
import { wind } from "./wind";
import type { Sketch } from "./common";

export const SKETCHES = {
  abtest,
  bandit,
  steiner,
  conflict,
  pump,
  timetable,
  crew,
  wind,
  cargo,
  pruning,
  surgery,
  markov,
} satisfies Record<string, Sketch<unknown>>;

export type SketchName = keyof typeof SKETCHES;
