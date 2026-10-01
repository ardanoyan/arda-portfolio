import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { MaskedText } from "@/components/MaskedText";
import { Reveal } from "@/components/Reveal";
import { work } from "@/content/work";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected freelance and product work: premium websites and product concepts, built end to end.",
};

export default function WorkPage() {
  return (
    <>
      {/* Header with the signature convergence illustration */}
      <Container className="grid gap-10 pt-20 pb-12 md:grid-cols-[1fr_0.9fr] md:items-center md:pt-28">
        <div>
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              Selected work
            </p>
          </Reveal>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,5vw+0.6rem,3.9rem)] leading-[1.05] tracking-tight text-bone">
            <MaskedText
              segments={[{ text: "Premium sites, built end to end." }]}
              delay={0.12}
            />
          </h1>
          <Reveal delay={0.25}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
              Freelance and product work for restaurants, brands, and founders.
              Full case studies are in progress; a few details wait on client
              sign-off.
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.15} y={0}>
          <img
            src="/illustrations/hero-convergence-triangle.svg"
            alt="Three overlapping fields converging"
            className="w-full rounded-2xl border border-line"
            loading="eager"
          />
        </Reveal>
      </Container>

      {/* Cover grid */}
      <Container className="pb-24">
        <ul className="grid gap-6 sm:grid-cols-2">
          {work.map((item) => {
            const inner = (
              <>
                <div className="aspect-[16/10] overflow-hidden border-b border-line">
                  <img
                    src={item.cover}
                    alt={item.coverAlt ?? `${item.title}, cover illustration`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-xl text-bone">
                      {item.title}
                    </h2>
                    {item.status ? (
                      <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mist">
                        {item.status}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                    {item.year} · {item.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-mist">
                    {item.blurb}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-mist"
                      >
                        {tag}
                      </span>
                    ))}
                    {item.href ? (
                      <span className="ml-auto font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                        Visit site
                      </span>
                    ) : null}
                  </div>
                </div>
              </>
            );

            return (
              <li key={item.slug}>
                <Reveal delay={(work.indexOf(item) % 2) * 0.1}>
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block overflow-hidden rounded-2xl border border-line bg-surface/40 transition-all duration-300 hover:-translate-y-1 hover:border-mist hover:shadow-[0_16px_48px_-20px_rgba(198,161,91,0.28)]"
                  >
                    {inner}
                  </a>
                ) : (
                  <article className="group block overflow-hidden rounded-2xl border border-line bg-surface/40">
                    {inner}
                  </article>
                )}
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
