import { ImageResponse } from "next/og";

/*
  Branded OG template. Text is ASCII-only ("Arda Noyan") because the
  default satori font subset does not cover Turkish diacritics; the
  full name is carried by the metadata title instead.
*/

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt =
  "Arda Noyan, industrial engineer: optimization, quantitative finance, and design";

const V = {
  opt: { x: 600, y: 150 },
  fin: { x: 480, y: 360 },
  art: { x: 720, y: 360 },
};
const C = { x: 600, y: 290 };

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0b0d12",
          backgroundImage:
            "radial-gradient(700px 400px at 50% -10%, rgba(198,161,91,0.14), transparent 70%)",
          color: "#ece7dd",
        }}
      >
        <svg width="360" height="300" viewBox="380 100 440 320">
          <path
            d={`M${V.opt.x} ${V.opt.y} L${V.art.x} ${V.art.y} L${V.fin.x} ${V.fin.y} Z`}
            fill="none"
            stroke="#262b36"
            strokeWidth={1.5}
          />
          <line x1={V.opt.x} y1={V.opt.y} x2={C.x} y2={C.y} stroke="#5fa8ae" strokeWidth={2.5} />
          <line x1={V.fin.x} y1={V.fin.y} x2={C.x} y2={C.y} stroke="#c6a15b" strokeWidth={2.5} />
          <line x1={V.art.x} y1={V.art.y} x2={C.x} y2={C.y} stroke="#c56b86" strokeWidth={2.5} />
          <circle cx={V.opt.x} cy={V.opt.y} r={7} fill="#5fa8ae" />
          <circle cx={V.fin.x} cy={V.fin.y} r={7} fill="#c6a15b" />
          <circle cx={V.art.x} cy={V.art.y} r={7} fill="#c56b86" />
          <circle cx={C.x} cy={C.y} r={9} fill="#ece7dd" />
        </svg>
        <div
          style={{
            display: "flex",
            fontSize: 64,
            fontWeight: 600,
            letterSpacing: "-1px",
            marginTop: 8,
          }}
        >
          Arda Noyan
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            color: "#9aa0ac",
            marginTop: 18,
            letterSpacing: "4px",
            textTransform: "uppercase",
          }}
        >
          Optimization · Finance · Design
        </div>
      </div>
    ),
    size,
  );
}
