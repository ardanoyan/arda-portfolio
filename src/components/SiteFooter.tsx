import Link from "next/link";
import { Container } from "@/components/Container";
import { ConvergenceMark } from "@/components/ConvergenceMark";
import { nav, site } from "@/lib/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <ConvergenceMark size={24} animate={false} title="" />
            <span className="font-display text-base tracking-tight text-bone">
              {site.name}
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-mist">{site.tagline}</p>
        </div>

        <nav aria-label="Footer">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
            Site
          </p>
          <ul className="mt-4 space-y-2.5">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-mist transition-colors hover:text-bone"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
            Contact
          </p>
          <ul className="mt-4 space-y-2.5">
            <li>
              <a
                href={`mailto:${site.email}`}
                className="text-sm text-mist transition-colors hover:text-bone"
              >
                {site.email}
              </a>
            </li>
            <li>
              <a
                href={site.linkedin}
                className="text-sm text-mist transition-colors hover:text-bone"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href="/Karasoglu_Arda_CV.pdf"
                className="text-sm text-mist transition-colors hover:text-bone"
              >
                CV (PDF)
              </a>
            </li>
          </ul>
        </div>
      </Container>

      <Container className="flex flex-col gap-2 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
          {year} {site.name}. {site.location}.
        </p>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
          Built with Next.js
        </p>
      </Container>
    </footer>
  );
}
