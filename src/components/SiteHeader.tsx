"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Container } from "@/components/Container";
import { ConvergenceMark } from "@/components/ConvergenceMark";
import { cn } from "@/lib/cn";
import { nav, site } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-ink/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          aria-label={`${site.name}, home`}
        >
          <ConvergenceMark size={26} animate={false} title="" />
          <span className="whitespace-nowrap font-display text-[15px] leading-none tracking-tight text-bone">
            Arda Noyan
          </span>
        </Link>

        <nav aria-label="Primary">
          <ul className="flex items-center gap-1 sm:gap-2">
            {nav.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-2 py-1.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors sm:px-3",
                      active ? "text-bone" : "text-mist hover:text-bone",
                    )}
                  >
                    {item.label}
                    {active ? (
                      /* Brass dot that glides between routes */
                      <motion.span
                        layoutId="nav-dot"
                        aria-hidden="true"
                        className="absolute -bottom-[3px] left-1/2 size-[3px] -translate-x-1/2 rounded-full bg-accent"
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 32 }
                        }
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
