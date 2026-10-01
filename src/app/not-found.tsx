import Link from "next/link";
import { Container } from "@/components/Container";
import { ConvergenceMark } from "@/components/ConvergenceMark";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center gap-8 py-24 text-center">
      <ConvergenceMark
        size={140}
        variant="diverge"
        title="Three lines reach for a center and miss"
      />
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          404
        </p>
        <h1 className="mt-4 font-display text-4xl tracking-tight text-bone md:text-5xl">
          Nothing converges here.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-mist">
          The page you were after does not exist, or has not been built yet.
        </p>
      </div>
      <Link
        href="/"
        className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-bone transition-colors hover:border-mist"
      >
        Back home
      </Link>
    </Container>
  );
}
