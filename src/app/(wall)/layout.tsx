import { ViewTransition } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

/* The wall: header and footer around the page. Rooms live outside this group,
   full screen, so nothing focusable hides underneath them. Entering or leaving
   a room cross-fades the wall (brief 8.11); the plate morphs on its own. */
export default function WallLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </div>
    </ViewTransition>
  );
}
