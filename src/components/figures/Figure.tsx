import type { WorkRow } from "@/content/site";
import { Bars } from "./Bars";
import { Columns } from "./Columns";
import { UncertaintySet } from "./UncertaintySet";
import { PathSteps } from "./PathSteps";

/* Dispatches a work row to its figure (brief 7.3). */
export function Figure({ kind, large = false }: { kind: WorkRow["figure"]; large?: boolean }) {
  switch (kind) {
    case "bars":
      return <Bars />;
    case "columns":
      return <Columns />;
    case "uncertainty":
      return <UncertaintySet />;
    case "path":
      return <PathSteps large={large} />;
    default:
      return null;
  }
}
