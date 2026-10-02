"use client";

/* A group's grid. Below 760px it becomes a sideways drawer; only while it
   actually overflows does it take focus and name itself as a region, so
   desktop keyboard users get no dead tab stop (brief 7.3a). */

import { useEffect, useRef, useState } from "react";

export function StudyDrawer({
  label,
  className,
  children,
}: Readonly<{ label: string; className: string; children: React.ReactNode }>) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    /* fires once on observe, then on every size change */
    const ro = new ResizeObserver(() => setOverflows(el.scrollWidth > el.clientWidth + 2));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      tabIndex={overflows ? 0 : undefined}
      role={overflows ? "region" : undefined}
      aria-label={overflows ? label : undefined}
    >
      {children}
    </div>
  );
}
