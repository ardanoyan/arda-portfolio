import { Container } from "@/components/Container";

/*
  A clearly labeled placeholder block. The brief forbids unlabeled
  placeholder text, so every in-progress route renders one of these.
*/
export function WipNotice({ phase, children }: { phase: string; children: React.ReactNode }) {
  return (
    <Container className="pb-24">
      <div className="rounded-2xl border border-dashed border-line bg-surface/50 p-8 md:p-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
          Placeholder, {phase}
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist">
          {children}
        </p>
      </div>
    </Container>
  );
}
