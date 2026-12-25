import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { concepts } from "@/data/concepts";
import { algorithms } from "@/data/algorithms";
import { languages } from "@/data/languages";

export const alt = "EnoSyntax: compare syntax across languages";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  // Satori tidak mendukung webp, jadi ada salinan PNG khusus untuk gambar ini.
  const art = await readFile(join(process.cwd(), "src/assets/og-hero.png"), "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 64px",
          background: "linear-gradient(180deg, #fbfcfe, #e1ebff)",
          borderBottom: "20px solid #7c3aed",
          color: "#130b43",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 600 }}>
          <div style={{ fontSize: 36, color: "#6d28d9", fontWeight: 700 }}>EnoSyntax</div>
          <div style={{ fontSize: 68, fontWeight: 700, marginTop: 16, lineHeight: 1.15 }}>
            Learn it once. Write it in any language.
          </div>
          <div style={{ fontSize: 28, marginTop: 28, color: "#3f3a5a" }}>
            {`${concepts.length} concepts · ${algorithms.length} algorithms · ${languages.length} languages`}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${art}`} alt="" width={460} height={421} />
      </div>
    ),
    size,
  );
}
