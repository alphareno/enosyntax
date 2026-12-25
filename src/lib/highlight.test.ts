// @vitest-environment node
import { describe, expect, it } from "vitest";
import { algorithms } from "@/data/algorithms";
import { concepts } from "@/data/concepts";
import { languages } from "@/data/languages";
import { highlight } from "./highlight";

describe("highlight", () => {
  it("teks token sama persis dengan kode asli untuk semua snippet", async () => {
    for (const { slug, examples } of [...concepts, ...algorithms]) {
      for (const e of examples) {
        const text = (await highlight(e.code, e.language))
          .map((t) => (typeof t === "string" ? t : t[0]))
          .join("");
        expect(text, `${slug}/${e.language}`).toBe(e.code.replace(/\r\n/g, "\n"));
      }
    }
  });

  it("semua bahasa mendapat warna", async () => {
    const loops = concepts.find((c) => c.slug === "loops")!;
    for (const l of languages) {
      const code = loops.examples.find((e) => e.language === l.id)!.code;
      const kinds = new Set(
        (await highlight(code, l.id)).flatMap((t) => (typeof t === "string" ? [] : [t[1]])),
      );
      expect(kinds.size, l.id).toBeGreaterThanOrEqual(2);
    }
  });
});
