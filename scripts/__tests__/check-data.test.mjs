import { test } from "node:test";
import assert from "node:assert/strict";
import "../lib/ts-loader.mjs";
import { checkData } from "../lib/check-data.mjs";

const real = await import("../../src/data/index.ts");
const clone = () =>
  structuredClone({
    languages: real.languages,
    concepts: real.concepts,
    algorithms: real.algorithms,
    categories: real.categories,
  });

test("data asli lulus", () => {
  assert.deepEqual(checkData(clone()), []);
  assert.equal(real.languages.length, 15);
});

const bad = [
  ["bahasa kurang", (d) => d.concepts[0].examples.pop(), /kurang/],
  ["bahasa duplikat", (d) => d.concepts[0].examples.push({ ...d.concepts[0].examples[0] }), /duplikat/],
  ["bahasa tak dikenal", (d) => { d.concepts[0].examples[0].language = "cobol"; }, /tidak ada di languages/],
  ["id bahasa duplikat", (d) => d.languages.push({ ...d.languages[0] }), /languages: id duplikat/],
  ["related concept rusak", (d) => { d.concepts[0].relatedConcepts = ["nggak-ada"]; }, /relatedConcepts 'nggak-ada'/],
  ["related algorithm rusak", (d) => { d.algorithms[0].relatedAlgorithms = ["nggak-ada"]; }, /relatedAlgorithms 'nggak-ada'/],
  ["category tidak ada", (d) => { d.concepts[0].category = "ngawur"; }, /category 'ngawur'/],
  ["category salah (tidak cocok daftar)", (d) => { d.concepts[0].category = "oop"; }, /tidak terdaftar|punya category/],
  ["slug duplikat", (d) => { d.algorithms[0].slug = d.concepts[0].slug; }, /slug duplikat/],
  ["title kosong", (d) => { d.concepts[0].title = " "; }, /field 'title'/],
  ["code kosong", (d) => { d.concepts[0].examples[0].code = ""; }, /code kosong/],
  ["timeComplexity kosong", (d) => { d.algorithms[0].timeComplexity = ""; }, /timeComplexity/],
  ["commonMistakes kosong", (d) => { d.concepts[0].commonMistakes = []; }, /commonMistakes/],
  ["slug di categories tidak ada", (d) => d.categories[0].concepts.push("hantu"), /'hantu' tidak ada/],
];

for (const [name, mutate, pattern] of bad) {
  test(`menolak: ${name}`, () => {
    const d = clone();
    mutate(d);
    const errors = checkData(d);
    assert.ok(errors.length > 0, "harusnya ada error");
    assert.ok(errors.some((e) => pattern.test(e)), `tidak cocok ${pattern}: ${errors.join(" | ")}`);
  });
}
