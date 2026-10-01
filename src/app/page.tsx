import Link from "next/link";
import { Container } from "@/components/Container";
import { ConvergenceMark } from "@/components/ConvergenceMark";
import { CountUp } from "@/components/CountUp";
import { MaskedText } from "@/components/MaskedText";
import { Reveal } from "@/components/Reveal";
import { fields, site } from "@/lib/site";
import { work } from "@/content/work";
import { featuredResearch } from "@/content/research";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Arda Noyan Karaşoğlu",
  jobTitle: "Data and optimization analyst",
  url: site.url,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Berlin", addressCountry: "DE" },
  sameAs: [site.linkedin],
  knowsAbout: ["Optimization", "Data science", "Quantitative finance", "Design"],
};

function SectionHeading({
  title,
  href,
  linkLabel,
  motif,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  motif?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 border-t border-line pt-10">
      <div className="flex items-center gap-4">
        {motif ? (
          <img
            src={motif}
            alt=""
            aria-hidden="true"
            className="hidden h-11 w-11 opacity-80 sm:block"
            loading="lazy"
          />
        ) : null}
        <h2 className="font-display text-2xl text-bone md:text-3xl">{title}</h2>
      </div>
      {href ? (
        <Link
          href={href}
          className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-mist transition-colors hover:text-bone"
        >
          {linkLabel ?? "View all"}
        </Link>
      ) : null}
    </div>
  );
}

export default function Home() {
  const r = featuredResearch;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* Hero */}
      <Container className="relative grid gap-14 pt-20 pb-16 md:grid-cols-[1.15fr_0.85fr] md:items-center md:pt-28 md:pb-24">
        <div>
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              {site.role} · {site.location}
            </p>
          </Reveal>
          <h1 className="mt-5 font-display text-[clamp(2rem,2.6vw+0.85rem,2.75rem)] leading-[1.08] tracking-tight text-bone">
            <MaskedText
              delay={0.1}
              segments={[
                { text: "Where " },
                {
                  text: "optimization,",
                  className:
                    "text-[color:color-mix(in_oklab,var(--color-field-opt)_62%,var(--color-bone))]",
                },
                { text: " " },
                {
                  text: "quantitative finance,",
                  className:
                    "text-[color:color-mix(in_oklab,var(--color-field-fin)_62%,var(--color-bone))]",
                },
                { text: " and " },
                {
                  text: "design",
                  className:
                    "text-[color:color-mix(in_oklab,var(--color-field-art)_62%,var(--color-bone))]",
                },
                { text: " meet." },
              ]}
            />
          </h1>
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
              Mixed-integer optimization research at the Zuse Institute Berlin,
              with two years of banking analytics behind it.
            </p>
          </Reveal>

          <Reveal delay={0.4}>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/work"
                className="rounded-full bg-bone px-5 py-2.5 text-sm font-medium text-ink transition-opacity hover:opacity-90"
              >
                Selected work
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-bone transition-colors hover:border-mist"
              >
                About
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Signature mark with field legend */}
        <div className="flex flex-col items-center gap-8">
          <ConvergenceMark size={280} className="max-w-full" interactive />
          <ul className="grid w-full max-w-xs gap-2.5">
            {fields.map((f) => (
              <li key={f.key} className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: f.color }}
                />
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-mist">
                  {f.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* Selected work */}
      <Container className="pb-20">
        <Reveal>
          <SectionHeading
            title="Selected work."
            href="/work"
            motif="/illustrations/motif-work.svg"
          />
        </Reveal>

        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
          {work.map((item, i) => (
            <li key={item.slug}>
              <Reveal delay={(i % 2) * 0.1}>
                <Link
                  href="/work"
                  className="group block overflow-hidden rounded-2xl border border-line bg-surface/40 transition-all duration-300 hover:-translate-y-1 hover:border-mist hover:shadow-[0_16px_48px_-20px_rgba(198,161,91,0.28)]"
                >
                  <div className="aspect-[16/10] overflow-hidden border-b border-line">
                    <img
                      src={item.cover}
                      alt={item.coverAlt ?? `${item.title}, cover illustration`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-5">
                    <div>
                      <h3 className="font-display text-lg text-bone">
                        {item.title}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                        {item.year} · {item.role}
                      </p>
                    </div>
                    {item.status ? (
                      <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mist">
                        {item.status}
                      </span>
                    ) : null}
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>

      {/* Research strip */}
      <Container className="pb-20">
        <Reveal>
          <SectionHeading
            title="Robust optimization, applied."
            href="/research"
            linkLabel="Research"
            motif="/illustrations/motif-research.svg"
          />
        </Reveal>
        <Reveal delay={0.1}>
          <Link
            href="/research"
            className="group mt-8 grid gap-6 rounded-2xl border border-line bg-surface/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-mist hover:shadow-[0_16px_48px_-20px_rgba(198,161,91,0.28)] md:grid-cols-[1fr_auto] md:items-center md:p-8"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
                {r.course} · {r.year}
              </p>
              <h3 className="mt-3 max-w-2xl font-display text-xl leading-snug text-bone md:text-2xl">
                {r.title}
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist">
                {r.summary}
              </p>
            </div>
            <ul className="flex gap-8 md:flex-col md:gap-4 md:border-l md:border-line md:pl-8">
              {r.stats.slice(0, 2).map((s) => (
                <li key={s.label}>
                  <p className="font-display text-3xl text-bone">
                    <CountUp value={s.value} />
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                    {s.label}
                  </p>
                </li>
              ))}
            </ul>
          </Link>
        </Reveal>
      </Container>

      {/* About teaser */}
      <Container className="pb-20">
        <div className="mx-auto max-w-2xl">
          <Reveal>
            <Link
              href="/about"
              className="group flex h-full flex-col justify-between gap-8 rounded-2xl border border-line bg-surface/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-mist hover:shadow-[0_16px_48px_-20px_rgba(198,161,91,0.28)] md:p-8"
            >
              <p className="max-w-md font-display text-xl leading-snug text-bone">
                Data and optimization analyst from Adana, based in Berlin.
                Bilkent, DenizBank, Hayat Finans, ZIB.
              </p>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist transition-colors group-hover:text-bone">
                Full bio and CV
              </span>
            </Link>
          </Reveal>
        </div>
      </Container>

      {/* Contact */}
      <Container className="pb-28">
        <Reveal>
          <div className="flex flex-col items-center rounded-2xl border border-line bg-surface/40 px-6 py-16 text-center md:py-20">
            <img
              src="/photos/profile-opentowork.jpg"
              alt="Arda with Open To Work badge"
              className="mb-8 h-24 w-24 rounded-full object-cover shadow-lg ring-1 ring-line sm:h-32 sm:w-32"
            />
            <h2 className="mx-auto max-w-xl font-display text-3xl leading-tight text-bone md:text-4xl">
              Have a project or a role in mind?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-mist">
              Open to data, optimization, and quantitative roles in Europe.
              Based in Berlin, EU Blue Card eligible, available to start
              immediately.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`mailto:${site.email}`}
                className="rounded-full bg-bone px-6 py-3 text-sm font-medium text-ink transition-opacity hover:opacity-90"
              >
                {site.email}
              </a>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-line px-6 py-3 text-sm font-medium text-bone transition-colors hover:border-mist"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
