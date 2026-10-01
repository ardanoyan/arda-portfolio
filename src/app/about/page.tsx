import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import {
  certifications,
  education,
  experience,
  languages,
  skills,
  workAuthorization,
} from "@/content/experience";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Industrial engineer working across optimization, quantitative finance, and design. Bio, experience, skills, and contact.",
};

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line py-12 md:grid md:grid-cols-[200px_1fr] md:gap-10">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
        {label}
      </h2>
      <div className="mt-6 md:mt-0">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Industrial engineer, across three fields."
        lead="Optimization and data, quantitative finance, and design. I build models by day and websites, paintings, and sculptures the rest of the time."
        motif="/illustrations/motif-about.svg"
      />

      <Container>
        <div className="grid gap-10 pb-6 md:grid-cols-[1fr_auto] md:items-start">
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-mist">
            <p>
              I am an industrial engineer (B.Sc., ABET-accredited) doing
              mixed-integer optimization research at the Zuse Institute Berlin,
              with two years of banking analytics behind it: SQL reporting
              across 50+ branches at DenizBank, and a machine learning income
              prediction pipeline built for a digital bank.
            </p>
            <p>
              Alongside the engineering, I design and build. That means premium
              websites for clients, and painting and sculpture in the studio.
              From Adana, based in Berlin.
            </p>
          </div>
          <figure className="justify-self-start md:justify-self-end">
            <Image
              src="/photos/profile-opentowork.jpg"
              alt="Arda Noyan Karaşoğlu, open to work"
              width={400}
              height={400}
              className="size-40 rounded-2xl border border-line md:size-48"
              sizes="(min-width: 768px) 192px, 160px"
              priority
            />
            <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              Open to work
            </figcaption>
          </figure>
        </div>

        <Section label="Experience">
          <ol className="relative space-y-10 border-l border-line pl-6">
            {experience.map((job) => (
              <li
                key={`${job.org}-${job.period}`}
                className="relative grid gap-2 before:absolute before:-left-[27.5px] before:top-[7px] before:size-[7px] before:rounded-full before:border before:border-accent before:bg-ink sm:grid-cols-[1fr_auto] sm:items-baseline"
              >
                <div>
                  <h3 className="font-display text-lg text-bone">
                    {job.role}
                  </h3>
                  <p className="text-sm text-mist">
                    {job.org}
                    {job.dept ? `, ${job.dept}` : ""}
                  </p>
                </div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint sm:text-right">
                  {job.period} · {job.location}
                </p>
                <ul className="mt-1 space-y-1.5 sm:col-span-2">
                  {job.points.map((point, i) => (
                    <li
                      key={i}
                      className="text-sm leading-relaxed text-mist"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Section>

        <Section label="Skills">
          <div className="grid gap-8 sm:grid-cols-2">
            {skills.map((group) => (
              <div key={group.group}>
                <h3 className="text-sm font-medium text-bone">{group.group}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line px-3 py-1 text-xs text-mist"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section label="Languages and work authorization">
          <ul className="space-y-3">
            {languages.map((lang) => (
              <li key={lang.name} className="flex flex-wrap gap-x-3 text-sm">
                <span className="w-24 shrink-0 text-bone">{lang.name}</span>
                <span className="text-mist">{lang.level}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-xl border border-line bg-surface/40 px-4 py-3 text-sm leading-relaxed text-mist">
            {workAuthorization}
          </p>
        </Section>

        <Section label="Education">
          <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-start">
            <ul className="space-y-5">
              {education.map((ed) => (
                <li key={ed.degree}>
                  <h3 className="font-display text-lg text-bone">{ed.degree}</h3>
                  <p className="text-sm text-mist">
                    {ed.school}
                    {ed.period ? `, ${ed.period}` : ""}
                  </p>
                  {ed.note ? (
                    <p className="text-sm text-mist">{ed.note}</p>
                  ) : null}
                </li>
              ))}
            </ul>
            <div className="flex w-full max-w-[260px] flex-col gap-4">
              <figure>
                <Image
                  src="/photos/graduation-close.jpg"
                  alt="Receiving diploma from professor at Bilkent University"
                  width={1600}
                  height={1066}
                  className="rounded-xl border border-line"
                  sizes="(min-width: 640px) 260px, 60vw"
                />
              </figure>
              <figure>
                <Image
                  src="/photos/graduation-stage.jpg"
                  alt="Arda on stage at the Bilkent University graduation ceremony"
                  width={1066}
                  height={1600}
                  className="rounded-xl border border-line"
                  sizes="(min-width: 640px) 260px, 60vw"
                />
                <figcaption className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  Bilkent University, 18 June 2026
                </figcaption>
              </figure>
            </div>
          </div>
        </Section>

        <Section label="Certifications">
          <ul className="space-y-2.5">
            {certifications.map((cert) => (
              <li key={cert} className="text-sm leading-relaxed text-mist">
                {cert}
              </li>
            ))}
          </ul>
        </Section>

        <Section label="Contact">
          <div className="space-y-3 text-sm">
            <p className="text-mist">
              Email:{" "}
              <a
                href={`mailto:${site.email}`}
                className="text-bone underline-offset-4 hover:underline"
              >
                {site.email}
              </a>
            </p>
            <p className="text-mist">
              LinkedIn:{" "}
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-bone underline-offset-4 hover:underline"
              >
                /in/ardanoyankarasoglu
              </a>
            </p>
            <p className="text-mist">
              CV:{" "}
              <a
                href="/Karasoglu_Arda_CV.pdf"
                className="text-bone underline-offset-4 hover:underline"
              >
                download as PDF
              </a>
            </p>
          </div>
        </Section>
      </Container>
    </>
  );
}
