import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { CountUp } from "@/components/CountUp";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { featuredResearch, researchItems } from "@/content/research";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Robust and mixed-integer optimization, machine learning, simulation, and pricing projects from the industrial engineering degree.",
};

export default function ResearchPage() {
  const r = featuredResearch;

  return (
    <>
      <PageHeader
        eyebrow="Research and academic"
        title="Optimization and machine learning."
        lead="Robust and mixed-integer optimization, applied machine learning, simulation, and pricing. The featured project is robust optimization for radiation therapy scheduling."
        motif="/illustrations/motif-research.svg"
      />

      {/* Featured: IE 490 */}
      <Container className="pb-8">
        <Reveal delay={0.1}>
        <article className="overflow-hidden rounded-2xl border border-line bg-surface/40">
          <div className="border-b border-line p-6 md:p-9">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
              <span>Featured</span>
              <span className="text-faint">/</span>
              <span className="text-mist">{r.course}</span>
              <span className="text-faint">/</span>
              <span className="text-mist">{r.year}</span>
              {r.grade ? (
                <>
                  <span className="text-faint">/</span>
                  <span className="text-mist">Grade {r.grade}</span>
                </>
              ) : null}
            </div>
            <h2 className="mt-5 max-w-3xl font-display text-2xl leading-tight text-bone md:text-4xl">
              {r.title}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist">
              {r.summary}
            </p>
            {r.advisor ? (
              <p className="mt-3 text-sm text-faint">Advisor: {r.advisor}</p>
            ) : null}

            <ul className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
              {r.stats.map((s) => (
                <li key={s.label} className="bg-ink p-4">
                  <p className="font-display text-2xl text-bone">
                    <CountUp value={s.value} />
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                    {s.label}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-8 p-6 md:grid-cols-3 md:p-9">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                Problem
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                {r.problem}
              </p>
            </div>
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                Approach
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                {r.approach}
              </p>
            </div>
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                Outcome
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                {r.outcome}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-line p-6 md:px-9">
            {r.stack.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line px-3 py-1 text-xs text-mist"
              >
                {tag}
              </span>
            ))}
          </div>
        </article>
        </Reveal>
      </Container>

      {/* The rest, as a compact list */}
      <Container className="pb-24">
        <h2 className="border-t border-line pt-10 font-display text-2xl text-bone md:text-3xl">
          Other projects
        </h2>
        <ul className="mt-6 divide-y divide-line">
          {researchItems.map((item) => (
            <li key={item.course} className="py-6 md:grid md:grid-cols-[220px_1fr] md:gap-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                {item.course}
              </p>
              <div className="mt-2 md:mt-0">
                <h3 className="font-display text-lg text-bone">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">
                  {item.description}
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-mist"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
