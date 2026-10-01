import type { WorkRow } from "@/content/site";
import { Bars } from "./Bars";
import { Columns } from "./Columns";
import { UncertaintySet } from "./UncertaintySet";
import { PathSteps } from "./PathSteps";

/* Dispatches a work row to its figure (brief 7.3). */
export function Figure({ kind }: { kind: WorkRow["figure"] }) {
  switch (kind) {
    case "bars":
      return <Bars />;
    case "columns":
      return <Columns />;
    case "uncertainty":
      return <UncertaintySet />;
    case "path":
      return <PathSteps />;
    default:
      return null;
  }
}
