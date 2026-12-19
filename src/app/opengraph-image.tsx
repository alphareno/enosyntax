import { ImageResponse } from "next/og";
import { concepts } from "@/data/concepts";
import { algorithms } from "@/data/algorithms";
import { languages } from "@/data/languages";

export const alt = "EnoSyntax: compare syntax across languages";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
          color: "#fff",
        }}
      >
        <div style={{ fontSize: 40, opacity: 0.85 }}>EnoSyntax</div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 16 }}>
          Compare syntax.
        </div>
        <div style={{ fontSize: 84, fontWeight: 700 }}>Master fundamentals.</div>
        <div style={{ fontSize: 34, marginTop: 40, opacity: 0.9 }}>
          {`${concepts.length} concepts · ${algorithms.length} algorithms · ${languages.length} languages`}
        </div>
      </div>
    ),
    size,
  );
}
