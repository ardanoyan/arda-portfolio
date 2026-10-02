/*
  Each sketch as its own lazy chunk. StudyPlate loads one only when a plate
  mounts, so a page that shows no planned study (every production build
  today) never downloads a line of sketch code.
*/

import type { Sketch } from "./common";
import type { SketchName } from ".";

type Loader = () => Promise<Sketch<unknown>>;

export const loadSketch: Record<SketchName, Loader> = {
  abtest: () => import("./abtest").then((m) => m.abtest as Sketch<unknown>),
  bandit: () => import("./bandit").then((m) => m.bandit as Sketch<unknown>),
  steiner: () => import("./steiner").then((m) => m.steiner as Sketch<unknown>),
  conflict: () => import("./conflict").then((m) => m.conflict as Sketch<unknown>),
  pump: () => import("./pump").then((m) => m.pump as Sketch<unknown>),
  timetable: () => import("./timetable").then((m) => m.timetable as Sketch<unknown>),
  crew: () => import("./crew").then((m) => m.crew as Sketch<unknown>),
  wind: () => import("./wind").then((m) => m.wind as Sketch<unknown>),
  cargo: () => import("./cargo").then((m) => m.cargo as Sketch<unknown>),
  pruning: () => import("./pruning").then((m) => m.pruning as Sketch<unknown>),
  surgery: () => import("./surgery").then((m) => m.surgery as Sketch<unknown>),
  markov: () => import("./markov").then((m) => m.markov as Sketch<unknown>),
};
