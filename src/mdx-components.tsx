import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { FactP, G, Section, Todo } from "@/components/case/mdx";

/* Required by @next/mdx in the App Router. Site links stay client-side;
   outside links open in a new tab. */
const components: MDXComponents = {
  a: ({ href = "", children, ...rest }) =>
    href.startsWith("/") ? (
      <Link href={href} {...rest}>
        {children}
      </Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    ),
  Section,
  G,
  FactP,
  Todo,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
