import "./lib/ts-loader.mjs";
import { checkData } from "./lib/check-data.mjs";

const { languages, concepts, algorithms, categories } = await import("../src/data/index.ts");
const errors = checkData({ languages, concepts, algorithms, categories });
const snippets = [...concepts, ...algorithms].reduce((n, i) => n + i.examples.length, 0);

console.log(`${languages.length} bahasa, ${concepts.length} concept, ${algorithms.length} algorithm, ${snippets} snippet`);
if (errors.length > 0) {
  console.error(`Validasi gagal, ${errors.length} error:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("Semua cek integritas data lulus.");
