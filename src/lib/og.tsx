import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/*
  Open Graph images (brief 10), drawn at build time with next/og.
  Wall pages: a title in Marcellus on plaster with the polytope mark.
  Rooms: the plate still on the night ground.

  next/og reads TTF, OTF and WOFF but not WOFF2, which is all next/font
  keeps, so Marcellus comes from @fontsource/marcellus (OFL-1.1).
*/

export const ogSize = { width: 1200, height: 630 };
export const ogType = "image/png";

/* colours from tokens.css (an image cannot read CSS variables) */
const PAPER = "#ecece9";
const INK = "#151617";
const INK_2 = "#55585c";
const RULE = "#c9c9c4";
const CHALK = "#a8432b";
const NIGHT = "#0b0c0d";
const NIGHT_2 = "#17191c";
const STONE = "#e8e6e1";
const DUST = "#a19f9a";

const font = (file: string) => readFile(join(process.cwd(), "node_modules/@fontsource/marcellus/files", file));
const marcellus = font("marcellus-latin-400-normal.woff");
const marcellusExt = font("marcellus-latin-ext-400-normal.woff");

async function fonts() {
  return [
    { name: "Marcellus", data: await marcellus, weight: 400 as const, style: "normal" as const },
    { name: "Marcellus", data: await marcellusExt, weight: 400 as const, style: "normal" as const },
  ];
}

function Mark({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.15" strokeLinejoin="round">
      <path d="M4 8.2 10.2 3.2 19.2 5.2 21 14.2 14 21 5 17.2Z" />
      <path d="M10.2 3.2 12.2 11.4 21 14.2M12.2 11.4 5 17.2M4 8.2 12.2 11.4M12.2 11.4 14 21" />
    </svg>
  );
}

/** A wall page: the title large, a second line under it, the mark and name on top. */
export async function wallImage(title: string, line: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px 72px",
          background: PAPER,
          color: INK,
          fontFamily: "Marcellus",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            paddingBottom: 28,
            borderBottom: `1px solid ${RULE}`,
            fontSize: 30,
          }}
        >
          <Mark size={40} color={INK} />
          <span>A. N. Karasoglu</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ fontSize: title.length > 34 ? 68 : 84, lineHeight: 1.04, maxWidth: 1000 }}>{title}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, color: INK_2 }}>
            <div style={{ width: 9, height: 9, border: `1.5px solid ${CHALK}`, transform: "rotate(45deg)" }} />
            <span>{line}</span>
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: await fonts() },
  );
}

/** A room: the plate still (a PNG in src/assets) on the night ground, the title beside it.
    The folder is fixed so the build traces that folder, not the whole project. */
export async function roomImage(title: string, line: string, still: string) {
  const png = await readFile(join(process.cwd(), "src/assets", still));
  const src = `data:image/png;base64,${png.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 80px 0 40px",
          backgroundColor: NIGHT,
          backgroundImage: `radial-gradient(circle at 34% 46%, ${NIGHT_2} 0%, ${NIGHT} 62%)`,
          color: STONE,
          fontFamily: "Marcellus",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain img */}
        <img src={src} width={600} height={510} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 22, marginLeft: 24 }}>
          <div style={{ fontSize: 84, lineHeight: 1 }}>{title}</div>
          <div style={{ fontSize: 28, lineHeight: 1.35, color: DUST, maxWidth: 440 }}>{line}</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: await fonts() },
  );
}
