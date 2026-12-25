import { describe, expect, it } from "vitest";
import { algorithms } from "@/data/algorithms";
import { concepts } from "@/data/concepts";
import { EMPTY_STATE } from "./content/state";
import { topicGlyph, topicHref } from "./topic-meta";
import { nextTopic, topicGroups } from "./topics";

const slugs = (groups: ReturnType<typeof topicGroups>) =>
  groups.flatMap((g) => g.items.map((i) => i.slug));

describe("topics", () => {
  it("setiap topik muncul tepat sekali di grup jenisnya", () => {
    expect(slugs(topicGroups(EMPTY_STATE, "concept")).sort()).toEqual(
      concepts.map((c) => c.slug).sort(),
    );
    expect(slugs(topicGroups(EMPTY_STATE, "algorithm")).sort()).toEqual(
      algorithms.map((a) => a.slug).sort(),
    );
  });

  it("topik tersembunyi tidak tampil dan dilewati oleh nextTopic", () => {
    const [first, second, third] = slugs(topicGroups(EMPTY_STATE, "concept"));
    const groups = topicGroups({ hidden: [`concept:${second}`], featured: [] }, "concept");
    expect(slugs(groups)).not.toContain(second);
    expect(nextTopic(groups, first)?.slug).toBe(third);
  });

  it("topik terakhir tidak punya lanjutan", () => {
    const groups = topicGroups(EMPTY_STATE, "algorithm");
    expect(nextTopic(groups, slugs(groups).at(-1)!)).toBeUndefined();
  });

  it("setiap topik punya simbol unik", () => {
    const glyphs = [...concepts, ...algorithms].map((t) => topicGlyph(t.slug));
    expect(new Set(glyphs).size).toBe(glyphs.length);
  });

  it("href membawa bahasa bila diminta", () => {
    expect(topicHref("concept", "loops", "go")).toBe("/concepts/loops?lang=go");
    expect(topicHref("algorithm", "two-sum")).toBe("/algorithms/two-sum");
  });
});
