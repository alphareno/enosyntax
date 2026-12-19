// Konfigurasi verifikasi per bahasa: image Docker, perintah check, dan wrapper
// (variants) untuk fragmen yang tidak berdiri sendiri. Variant dicoba berurutan,
// yang pertama lolos menentukan status. Hanya compile atau syntax check, tidak
// pernah menjalankan kode snippet.
import { partition } from "./split-chunks.mjs";

const v = (name, files, extra = {}) => ({ name, files, ...extra });
const join = (parts) => parts.filter((p) => p && p.trim()).join("\n\n");
const firstCode = (text) =>
  text.split("\n").map((l) => l.trim()).find((l) => l && !l.startsWith("//") && !l.startsWith("/*") && !l.startsWith("*")) ?? "";
const indent = (text, n = 4) => text.split("\n").map((l) => (l ? " ".repeat(n) + l : l)).join("\n");
const CONTROL = /^(?:if|for|while|switch|catch|try|else|do|return|new|throw|case|default|break|continue|assert|yield|goto|synchronized|delete|using)\b/;

// ---------- Java ----------
const javaType = /^(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|private|protected|static|final|abstract|sealed|non-sealed|strictfp)\s+)*(?:class|interface|enum|record|@interface)\b/;
const javaMethod = /^(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|private|protected|static|final|abstract|synchronized|default|native)\s+)*(?:<[^>]+>\s+)?[\w.<>\[\],?\s]+?\s+\w+\s*\([^;=]*\)\s*(?:throws\s+[\w.,\s]+)?\s*(?:\{|;)?\s*$/;
const javaField = /^(?:public|private|protected|static|final)\s+[^(]*[;=]/;
const javaImport = /^(?:import|package)\s/;
function javaClassOf(code) {
  const m = /public\s+(?:final\s+|abstract\s+)?(?:class|interface|enum|record)\s+(\w+)/.exec(code);
  return m ? m[1] : "Main";
}
const JAVA_IMPORTS = "import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nimport java.io.*;\nimport java.nio.file.*;\nimport java.math.*;";
function javaSplit(code, ov) {
  const { decls, stmts } = partition(code, (t) => {
    const f = firstCode(t);
    return javaImport.test(f) || javaType.test(f) || (!CONTROL.test(f) && (javaMethod.test(f) || javaField.test(f)));
  });
  const imports = [], types = [], members = [];
  for (const d of decls) {
    const f = firstCode(d);
    if (javaImport.test(f)) imports.push(d);
    else if (javaType.test(f)) types.push(d.replace(/^(\s*)public\s+/m, "$1"));
    else members.push(/\bstatic\b/.test(f) ? d : d.replace(/^(\s*)((?:public|private|protected)\s+)?(?=[^\n]*\S)/m, (m0, a, b) => `${a}${b ?? ""}static `));
  }
  const body = join([ov.stmt, ...stmts]);
  return join([
    JAVA_IMPORTS, imports.join("\n"), ...types,
    `public class Main {\n${indent(join([ov.decl, ...members]))}\n\n    public static void main(String[] args) throws Exception {\n${indent(body, 8)}\n    }\n}`,
  ]);
}

// ---------- C# ----------
const csUsing = /^using\s+(?:static\s+)?[\w.=\s]+;$/;
const csMethod = /^(?:\[[^\]]*\]\s*)*(?:(?:public|private|internal|protected|static|async|override|virtual|abstract|sealed|readonly|extern|unsafe)\s+)+[\w<>\[\]?,.()\s]+?\s+\w+\s*(?:<[^>]+>)?\s*\(/;
const csType = /^(?:\[[^\]]*\]\s*)*(?:(?:public|internal|private|protected|static|abstract|sealed|partial|readonly|unsafe|file)\s+)*(?:class|struct|record(?:\s+(?:class|struct))?|interface|enum|delegate|namespace)\b/;
const CS_USINGS = "using System;\nusing System.Collections.Generic;\nusing System.IO;\nusing System.Linq;\nusing System.Text;\nusing System.Threading.Tasks;\nusing System.Text.Json;\nusing System.Collections.Concurrent;\nusing System.Net.Http;\nusing System.Net.Http.Json;";
function csSplit(code, ov) {
  const { decls, stmts } = partition(join([ov.decl, code]), (t) => { const f = firstCode(t); return csUsing.test(f) || csType.test(f); });
  const usings = decls.filter((d) => csUsing.test(firstCode(d)));
  const types = decls.filter((d) => !csUsing.test(firstCode(d)));
  return join(["#nullable enable", CS_USINGS, usings.join("\n"), ov.stmt, ...stmts, ...types]);
}

function csClass(code, ov) {
  const { decls, stmts } = partition(code, (t) => { const f = firstCode(t); return csUsing.test(f) || csType.test(f) || csMethod.test(f); });
  const usings = decls.filter((d) => csUsing.test(firstCode(d)));
  const types = decls.filter((d) => csType.test(firstCode(d)));
  const methods = decls.filter((d) => !csUsing.test(firstCode(d)) && !csType.test(firstCode(d)));
  return join(["#nullable enable", CS_USINGS, usings.join("\n"), ov.decl, ...types,
    `public static class Snippet {\n${indent(join(methods))}\n\n    public static void Main() {\n${indent(join([ov.stmt, ...stmts]), 8)}\n    }\n}`]);
}

// ---------- Kotlin ----------
const ktDecl = /^(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|private|internal|protected|open|abstract|sealed|data|enum|annotation|inline|value|override|suspend|operator|infix|tailrec|const|lateinit|companion)\s+)*(?:fun|class|interface|object|typealias|import|package)\b/;
function ktSplit(code, ov) {
  const { decls, stmts } = partition(code, (t) => ktDecl.test(firstCode(t)));
  const hasMain = decls.some((d) => /\bfun\s+main\b/.test(d));
  const imports = decls.filter((d) => /^import\s/.test(firstCode(d)));
  const rest = decls.filter((d) => !/^import\s/.test(firstCode(d)));
  const main = hasMain || stmts.every((s) => !s.trim()) ? "" : `fun main() {\n${indent(join([ov.stmt, ...stmts]))}\n}`;
  return join([...imports, ov.decl, ...rest, main]);
}

// ---------- Rust ----------
const rsItem = /^(?:#\[|#!\[|(?:pub(?:\([^)]*\))?\s+)?(?:unsafe\s+|async\s+|extern\s+"C"\s+)*(?:fn|struct|enum|impl|trait|type|mod|use|static|macro_rules!|union|extern)\b|(?:pub\s+)?const\s+[A-Z_0-9]+\s*:)/;
function rsSplit(code, ov) {
  const { decls, stmts } = partition(code, (t) => rsItem.test(firstCode(t)));
  const hasMain = decls.some((d) => /\bfn\s+main\b/.test(d));
  const main = hasMain || stmts.every((s) => !s.trim()) ? "" : `fn main() {\n${indent(join([ov.stmt, ...stmts]))}\n}`;
  return join([ov.decl, ...decls, main]);
}

// ---------- Go ----------
const goDecl = /^(?:func\s+(?:\(|\w)|type\s|var\s|const\s|import\b|package\b)/;
const GO_PKGS = {
  fmt: "fmt", strings: "strings", strconv: "strconv", sort: "sort", errors: "errors", os: "os", bufio: "bufio",
  math: "math", time: "time", sync: "sync", bytes: "bytes", io: "io", unicode: "unicode", slices: "slices",
  maps: "maps", context: "context", reflect: "reflect", rand: "math/rand", utf8: "unicode/utf8", atomic: "sync/atomic",
};
function goImports(code) {
  if (/^\s*import\b/m.test(code)) return "";
  const used = Object.entries(GO_PKGS).filter(([k]) => new RegExp(`\\b${k}\\.[A-Za-z]`).test(code)).map(([, p]) => `"${p}"`);
  return used.length ? `import (\n\t${used.join("\n\t")}\n)` : "";
}
function goSplit(code, ov) {
  const { decls, stmts } = partition(code, (t) => goDecl.test(firstCode(t)));
  const hasMain = decls.some((d) => /\bfunc\s+main\s*\(/.test(d));
  const hasStmts = stmts.some((s) => s.trim());
  const main = hasMain ? "" : `func main() {\n${hasStmts || ov.stmt ? indent(join([ov.stmt, ...stmts]), 1).replace(/^ /gm, "\t") : ""}\n}`;
  return join(["package main", goImports(code), ov.decl, ...decls, main]);
}

// ---------- C / C++ ----------
const cPre = /^#/;
const cTypeDef = /^(?:typedef\b|struct\s+\w*\s*\{|union\s+\w*\s*\{|enum\s+(?:class\s+)?\w*\s*\{|class\b|template\b|namespace\b|using\b|extern\b|static\s+(?!.*=)|inline\b|constexpr\b)/;
const cFunc = /^[A-Za-z_][\w\s*&:<>,\[\]]*[\s*&][\w:~]+\s*\([^;]*\)\s*(?:const\s*|noexcept\s*|->\s*[\w:<>\s&*]+)?(?:\{.*)?$/;
const isDeclC = (t) => { const f = firstCode(t); return cPre.test(f) || (!CONTROL.test(f) && (cTypeDef.test(f) || cFunc.test(f))); };
const C_INCLUDES = [
  ["stdio.h", /\b(?:printf|scanf|fgets|fputs|fprintf|FILE|fopen|fclose|puts|perror|getchar|sprintf|snprintf|stdin|stdout|stderr|fread|fwrite|fscanf)\b/],
  ["stdlib.h", /\b(?:malloc|free|exit|atoi|qsort|calloc|realloc|rand|srand|abs|strtol|EXIT_\w+|NULL)\b/],
  ["string.h", /\b(?:strlen|strcmp|strcpy|memcpy|strcat|strncpy|memset|strdup|strncmp|strchr|strstr|memcmp|strerror)\b/],
  ["stdbool.h", /\b(?:bool|true|false)\b/], ["math.h", /\b(?:sqrt|pow|floor|ceil|fabs|sin|cos)\s*\(/],
  ["stdint.h", /\b(?:u?int\d+_t|size_t|SIZE_MAX)\b/], ["ctype.h", /\b(?:isdigit|isalpha|toupper|tolower|isspace|isalnum)\b/],
  ["errno.h", /\berrno\b/], ["limits.h", /\b(?:INT_MAX|INT_MIN|UINT_MAX|LONG_MAX)\b/], ["stddef.h", /\bsize_t\b/],
];
const CPP_INCLUDES = [
  ["iostream", /\b(?:cout|cin|cerr|endl)\b/], ["vector", /\bvector\b/], ["string", /\bstring\b/], ["map", /\bmap\s*</],
  ["unordered_map", /\bunordered_map\b/], ["unordered_set", /\bunordered_set\b/], ["set", /\bset\s*</],
  ["algorithm", /\b(?:sort|find|reverse|max_element|min_element|binary_search|transform|copy_if|any_of|all_of|find_if|count_if|remove_if|swap|max|min|lower_bound|unique)\s*[(<]/],
  ["numeric", /\b(?:accumulate|iota|partial_sum|reduce)\b/], ["sstream", /\b(?:stringstream|ostringstream|istringstream)\b/],
  ["fstream", /\b(?:ifstream|ofstream|fstream)\b/], ["memory", /\b(?:unique_ptr|shared_ptr|make_unique|make_shared|weak_ptr)\b/],
  ["functional", /\bfunction\s*</], ["optional", /\b(?:optional|nullopt)\b/], ["variant", /\b(?:variant|visit)\b/],
  ["cmath", /\b(?:sqrt|pow|floor|ceil|fabs)\s*\(/], ["cstdlib", /\b(?:exit|atoi|rand|abs)\s*\(/],
  ["stdexcept", /\b(?:runtime_error|invalid_argument|out_of_range|logic_error|exception)\b/], ["tuple", /\b(?:tuple|tie|make_tuple)\b/],
  ["iomanip", /\b(?:setw|setprecision|fixed)\b/], ["array", /\barray\s*</], ["utility", /\b(?:pair|move|make_pair)\b/],
  ["climits", /\b(?:INT_MAX|INT_MIN)\b/], ["cstdint", /\bu?int\d+_t\b/], ["format", /\bformat\s*\(/], ["ranges", /\branges::/],
  ["concepts", /\b(?:concept|requires)\b/], ["iterator", /\b(?:back_inserter|begin|end)\s*\(/], ["cassert", /\bassert\s*\(/],
  ["deque", /\bdeque\b/], ["list", /\blist\s*</], ["queue", /\bqueue\s*</], ["stack", /\bstack\s*</], ["thread", /\bthread\b/],
  ["mutex", /\b(?:mutex|lock_guard)\b/], ["cstring", /\b(?:strlen|strcmp|memcpy|memset)\b/], ["cstdio", /\b(?:printf|fprintf|FILE)\b/],
];
function cSplit(code, ov, cpp) {
  const table = cpp ? CPP_INCLUDES : C_INCLUDES;
  const incs = table.filter(([, re]) => re.test(`${code}\n${ov.decl ?? ""}`)).map(([h]) => `#include <${h}>`);
  const { decls, stmts } = partition(code, isDeclC);
  const hasMain = decls.some((d) => /\bmain\s*\(/.test(d));
  const hasStmts = stmts.some((s) => s.trim());
  const using = cpp && !/std::/.test(code) && !/using\s+namespace/.test(code) ? "using namespace std;" : "";
  const main = hasMain || !hasStmts ? "" : `int main() {\n${indent(join([ov.stmt, ...stmts]))}\n    return 0;\n}`;
  const pre = decls.filter((d) => cPre.test(firstCode(d)));
  const rest = decls.filter((d) => !cPre.test(firstCode(d)));
  return join([incs.join("\n"), pre.join("\n"), using, ov.decl, ...rest, main]);
}

// ---------- Solidity ----------
const solTop = /^(?:pragma|import|abstract\s+contract|contract|interface|library|struct|enum|error|type)\b/;
const solMember = /^(?:function|modifier|event|constructor|receive|fallback|mapping|using|(?:u?int\d*|address(?:\s+payable)?|bool|string|bytes\d*|[A-Z]\w*)(?:\[\d*\])?\s+(?:public|private|internal|constant|immutable)\b)/;
const SOL_HEAD = "// SPDX-License-Identifier: MIT\npragma solidity ^0.8.20;";
function solSplit(code, ov) {
  const { decls, stmts } = partition(join([ov.decl, code]), (t) => { const f = firstCode(t); return solTop.test(f) || solMember.test(f); });
  const top = decls.filter((d) => solTop.test(firstCode(d)));
  const members = decls.filter((d) => !solTop.test(firstCode(d)));
  const hasStmts = stmts.some((s) => s.trim());
  const fn = hasStmts ? `    function snippetBody() public {\n${indent(join([ov.stmt, ...stmts]), 8)}\n    }` : "";
  const head = top.some((d) => /^pragma\b/.test(firstCode(d))) ? "" : SOL_HEAD;
  return join([head, ...top, `contract Snippet {\n${indent(join([...members, fn]))}\n}`]);
}

export const LANGS = {
  javascript: {
    image: "node:24-slim", level: "syntax", version: "node --version",
    check: 'node --check main.* ',
    variants: (code) => [v("as-is", { "main.js": code }), v("module", { "main.mjs": code })],
  },
  typescript: {
    image: "node:24-slim", level: "compile", version: "node /nm/typescript/bin/tsc --version",
    mountNodeModules: true,
    check: "node /nm/typescript/bin/tsc --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --lib es2022,dom --types node --typeRoots /nm/@types --skipLibCheck main.ts",
    variants: (code, ov) => [v("as-is", { "main.ts": `${ov.decl ? ov.decl + "\n" : ""}${code}\n\nexport {};\n` })],
  },
  python: {
    image: "python:3.13-slim", level: "syntax", version: "python --version",
    check: "python -m py_compile main.py",
    variants: (code) => [v("as-is", { "main.py": code })],
  },
  java: {
    image: "eclipse-temurin:21-jdk", level: "compile", version: "javac -version 2>&1",
    check: "javac -proc:none -Xlint:none -d /tmp/out-$$ *.java",
    variants: (code, ov) => [
      v("as-is", { [`${javaClassOf(code)}.java`]: `${JAVA_IMPORTS}\n\n${code}\n` }),
      v("wrapped:split", { "Main.java": javaSplit(code, ov) }),
      v("wrapped:members", { "Main.java": `${JAVA_IMPORTS}\n\npublic class Main {\n${indent(code)}\n}\n` }),
    ],
  },
  go: {
    image: "golang:1.24", level: "compile", version: "go version",
    prepare: "cp /drv/gocheck.go /tmp/ && cd /tmp && go build -o /tmp/gocheck gocheck.go",
    driverFiles: ["gocheck.go"],
    check: "/tmp/gocheck main.go",
    variants: (code, ov) => [
      ...(/^package\s/m.test(code) ? [v("as-is", { "main.go": code })] : []),
      v("wrapped:split", { "main.go": goSplit(code, ov) }),
    ],
  },
  rust: {
    image: "rust:1-slim", level: "compile", version: "rustc --version",
    check: "if [ -f lib.rs ]; then rustc --edition 2021 --crate-type lib --emit=metadata -A warnings -o /tmp/o-$$ lib.rs; else rustc --edition 2021 --emit=metadata -A warnings -o /tmp/o-$$ main.rs; fi",
    variants: (code, ov) => [
      ...(/\bfn\s+main\b/.test(code) ? [v("as-is", { "main.rs": code })] : []),
      v("wrapped:split", { "main.rs": rsSplit(code, ov) }),
      v("wrapped:main", { "main.rs": `fn main() {\n${indent(join([ov.stmt, code]))}\n}\n` }),
      v("wrapped:main-result", { "main.rs": `use std::error::Error;\n\nfn main() -> Result<(), Box<dyn Error>> {\n${indent(join([ov.stmt, code]))}\n    Ok(())\n}\n` }),
      v("wrapped:lib", { "lib.rs": code }),
    ],
  },
  ruby: {
    image: "ruby:3.4-slim", level: "syntax", version: "ruby --version",
    check: "ruby -c main.rb",
    variants: (code) => [v("as-is", { "main.rb": code })],
  },
  php: {
    image: "php:8.4-cli", level: "syntax", version: "php --version | head -1",
    check: "php -l main.php",
    variants: (code) => [v("as-is", { "main.php": /^\s*<\?php/.test(code) ? code : `<?php\n${code}\n` })],
  },
  c: {
    image: "gcc:14", level: "compile", version: "gcc --version | head -1",
    check: "gcc -std=gnu17 -fsyntax-only main.c",
    variants: (code, ov) => [
      ...(/\bmain\s*\(/.test(code) ? [v("as-is", { "main.c": code })] : []),
      v("wrapped:split", { "main.c": cSplit(code, ov, false) }),
    ],
  },
  cpp: {
    image: "gcc:14", level: "compile", version: "g++ --version | head -1",
    check: "g++ -std=c++20 -fsyntax-only main.cpp",
    variants: (code, ov) => [
      ...(/\bmain\s*\(/.test(code) ? [v("as-is", { "main.cpp": code })] : []),
      v("wrapped:split", { "main.cpp": cSplit(code, ov, true) }),
    ],
  },
  csharp: {
    image: "mcr.microsoft.com/dotnet/sdk:9.0", level: "compile", version: "dotnet --version",
    setup: 'CSC=$(ls /usr/share/dotnet/sdk/*/Roslyn/bincore/csc.dll | head -1); REFS=$(ls /usr/share/dotnet/packs/Microsoft.NETCore.App.Ref/*/ref/net9.0/*.dll | sed "s/^/-r:/")',
    check: 'T=exe; [ -f .lib ] && T=library; dotnet $CSC -nologo -nowarn:CS8321,CS0219,CS0168,CS0162,CS0105,CS8981 -t:$T -out:/tmp/o-$$.dll $REFS main.cs',
    variants: (code, ov) => [
      v("wrapped:split", { "main.cs": csSplit(code, ov) }),
      v("wrapped:class", { "main.cs": csClass(code, ov) }),
      v("wrapped:members", { "main.cs": `#nullable enable\n${CS_USINGS}\n${ov.decl ?? ""}\npublic static class Snippet {\n${indent(code)}\n}\n`, ".lib": "" }),
      v("wrapped:main", { "main.cs": `${CS_USINGS}\n${ov.decl ?? ""}\npublic static class Snippet {\n    public static void Main() {\n${indent(join([ov.stmt, code]), 8)}\n    }\n}\n` }),
    ],
  },
  kotlin: {
    image: "enosyntax-verify-kotlin:2.1.21", dockerfile: "scripts/docker/kotlin.Dockerfile", level: "compile", version: "kotlinc -version 2>&1",
    check: "kotlinc main.kt -d /tmp/o-$$ -nowarn",
    variants: (code, ov) => [
      ...(/\bfun\s+main\b/.test(code) ? [v("as-is", { "main.kt": code })] : []),
      v("wrapped:toplevel", { "main.kt": join([ov.decl, code]) }),
      v("wrapped:split", { "main.kt": ktSplit(code, ov) }),
      v("wrapped:main", { "main.kt": `fun main() {\n${indent(join([ov.stmt, code]))}\n}\n` }),
    ],
  },
  swift: {
    image: "swift:6.0", level: "compile", version: "swiftc --version 2>&1 | head -1",
    check: "swiftc -typecheck main.swift",
    variants: (code, ov) => [v("as-is", { "main.swift": join(["import Foundation", ov.decl, code]) })],
  },
  solidity: {
    image: "ethereum/solc:0.8.28-alpine", level: "compile", version: "solc --version | tail -1", noShell: false,
    check: "solc --bin -o /tmp/o-$$ main.sol",
    variants: (code, ov) => [
      ...(/\b(?:contract|library|interface)\s+\w+/.test(code)
        ? [v("as-is", { "main.sol": /^\s*pragma\b/m.test(code) ? code : `${SOL_HEAD}\n\n${code}\n` })] : []),
      v("wrapped:split", { "main.sol": solSplit(code, ov) }),
    ],
  },
  bash: {
    image: "bash:5.2", level: "syntax", version: "bash --version | head -1",
    check: "bash -n main.sh",
    variants: (code) => [v("as-is", { "main.sh": code })],
  },
};
