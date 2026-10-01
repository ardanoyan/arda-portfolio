import type { Metadata } from "next";
import {
  Marcellus,
  Instrument_Sans,
  IBM_Plex_Mono,
  STIX_Two_Text,
} from "next/font/google";
import "@/styles/global.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { facts } from "@/content/facts";

const marcellus = Marcellus({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marcellus",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const stixTwoText = STIX_Two_Text({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-stix-two-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Arda Noyan Karasoglu",
    template: "%s, Arda Noyan Karasoglu",
  },
  description:
    "Industrial engineer. Optimization and decision science. Mixed-integer and robust programs, and the data pipelines that feed them.",
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: facts.name.value,
    jobTitle: "Industrial engineer",
    email: `mailto:${facts.email.value}`,
    knowsAbout: [
      "Mixed-integer optimization",
      "Robust optimization",
      "Operations research",
      "Decision science",
    ],
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Bilkent University",
    },
    sameAs: [facts.linkedin.value],
  };

  return (
    <html
      lang="en"
      className={`${marcellus.variable} ${instrumentSans.variable} ${ibmPlexMono.variable} ${stixTwoText.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <a href="#main" className="skip">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
