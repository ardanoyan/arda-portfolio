import { Container } from "@/components/Container";
import { MaskedText } from "@/components/MaskedText";
import { Reveal } from "@/components/Reveal";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  lead?: string;
  /* Optional decorative section motif from /public/illustrations */
  motif?: string;
};

export function PageHeader({ eyebrow, title, lead, motif }: PageHeaderProps) {
  return (
    <Container as="header" className="relative pt-20 pb-10 md:pt-28">
      {motif ? (
        <Reveal
          delay={0.25}
          y={0}
          className="pointer-events-none absolute right-0 top-10 hidden md:block"
        >
          <img
            src={motif}
            alt=""
            aria-hidden="true"
            className="h-40 w-40 opacity-70 lg:h-52 lg:w-52"
            loading="lazy"
          />
        </Reveal>
      ) : null}
      {eyebrow ? (
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            {eyebrow}
          </p>
        </Reveal>
      ) : null}
      <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.4rem,5vw+0.6rem,3.9rem)] leading-[1.05] tracking-tight text-bone">
        <MaskedText segments={[{ text: title }]} delay={0.12} />
      </h1>
      {lead ? (
        <Reveal delay={0.25}>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
            {lead}
          </p>
        </Reveal>
      ) : null}
    </Container>
  );
}
