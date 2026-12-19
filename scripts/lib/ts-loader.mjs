// Hook sinkron supaya Node bisa import src/data/*.ts apa adanya.
// Node 24 hanya strip type; import tanpa ekstensi dan import tipe biasa
// ("import { Concept } from ...") tetap gagal, jadi kita transpile dengan typescript.
import { registerHooks } from "node:module";
import { readFileSync, existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const isFile = (p) => existsSync(p) && statSync(p).isFile();

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && context.parentURL) {
      const file = fileURLToPath(new URL(specifier, context.parentURL));
      for (const cand of [file, `${file}.ts`, `${file}/index.ts`]) {
        if (cand.endsWith(".ts") && isFile(cand)) {
          return { url: pathToFileURL(cand).href, shortCircuit: true };
        }
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".ts")) {
      const fileName = fileURLToPath(url);
      const { outputText } = ts.transpileModule(readFileSync(fileName, "utf-8"), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
        fileName,
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
