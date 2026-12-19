// Pecah fragmen kode bahasa berkurung kurawal jadi chunk tingkat atas.
// Dipakai untuk membungkus snippet (deklarasi ke atas, statement ke dalam main).

const CONTINUE_END = /(?:[,.=+\-*/&|?:(\\]|->|=>)$/;
const CONTINUE_START = /^(?:\{|else\b|catch\b|finally\b|\.|\?\.|\?:|&&|\|\||\)|where\b)/;

// Hapus komentar dan isi string supaya hitung kurung tidak tertipu.
function scrub(line, state) {
  let out = "";
  let i = 0;
  while (i < line.length) {
    const two = line.slice(i, i + 2);
    const three = line.slice(i, i + 3);
    if (state.block) {
      if (two === "*/") { state.block = false; i += 2; } else i++;
      continue;
    }
    if (state.triple) {
      if (three === '"""') { state.triple = false; i += 3; } else i++;
      continue;
    }
    if (state.raw) {
      if (line[i] === "`") state.raw = false;
      i++;
      continue;
    }
    if (two === "//") break;
    if (two === "/*") { state.block = true; i += 2; continue; }
    if (three === '"""') { state.triple = true; i += 3; continue; }
    if (line[i] === "`") { state.raw = true; i++; continue; }
    if (line[i] === '"') {
      i++;
      while (i < line.length && line[i] !== '"') i += line[i] === "\\" ? 2 : 1;
      i++;
      out += '""';
      continue;
    }
    if (line[i] === "'") {
      const m = /^'(?:\\.[^']*|[^\\'])'/.exec(line.slice(i));
      if (m) { i += m[0].length; out += "''"; continue; }
    }
    out += line[i];
    i++;
  }
  return out;
}

export function splitChunks(code) {
  const lines = code.replace(/\r\n/g, "\n").split("\n");
  const state = { block: false, triple: false, raw: false };
  const info = lines.map((raw) => {
    const code = scrub(raw, state).trim();
    let delta = 0;
    for (const ch of code) {
      if ("{([".includes(ch)) delta++;
      else if ("})]".includes(ch)) delta--;
    }
    return { raw, code, delta };
  });

  const chunks = [];
  let lead = [];
  let cur = [];
  let depth = 0;
  const nextCode = (from) => {
    for (let j = from; j < info.length; j++) if (info[j].code) return info[j].code;
    return "";
  };

  info.forEach((l, i) => {
    if (cur.length === 0) {
      if (!l.code || /^(?:#\[|#!\[|@\w+(?:\([^)]*\))?$)/.test(l.code)) {
        lead.push(l.raw);
        return;
      }
    }
    cur.push(l.raw);
    depth += l.delta;
    if (!l.code) return; // komentar di tengah chunk
    if (depth > 0) return;
    if (CONTINUE_END.test(l.code)) return;
    if (CONTINUE_START.test(nextCode(i + 1))) return;
    chunks.push({ lead: lead.join("\n"), text: cur.join("\n") });
    lead = [];
    cur = [];
    depth = 0;
  });
  if (cur.length) chunks.push({ lead: lead.join("\n"), text: cur.join("\n") });
  else if (lead.some((s) => s.trim())) chunks.push({ lead: lead.join("\n"), text: "" });
  return chunks;
}

// Bagi jadi deklarasi dan statement lewat predikat per bahasa.
export function partition(code, isDecl) {
  const decls = [];
  const stmts = [];
  for (const c of splitChunks(code)) {
    const full = c.lead ? `${c.lead}\n${c.text}` : c.text;
    if (!c.text.trim()) { stmts.push(full); continue; }
    (isDecl(c.text) ? decls : stmts).push(full);
  }
  return { decls, stmts };
}
