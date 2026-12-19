// Validasi struktur data. Murni fungsi: terima data, kembalikan array pesan error.

const REQUIRED_CONCEPT = ["slug", "title", "category", "description", "mentalModel"];
const REQUIRED_ALGO = [...REQUIRED_CONCEPT, "timeComplexity", "spaceComplexity"];
const DIFFICULTIES = ["beginner", "intermediate"];

const blank = (v) => typeof v !== "string" || v.trim() === "";

function checkItem(kind, item, requiredFields, languageIds, errors) {
  const id = `${kind} '${item?.slug ?? "?"}'`;
  for (const f of requiredFields) {
    if (blank(item[f])) errors.push(`${id}: field '${f}' kosong atau hilang`);
  }
  if (!DIFFICULTIES.includes(item.difficulty)) {
    errors.push(`${id}: difficulty '${item.difficulty}' tidak valid`);
  }
  if (!Array.isArray(item.commonMistakes) || item.commonMistakes.length === 0 || item.commonMistakes.some(blank)) {
    errors.push(`${id}: commonMistakes kosong atau berisi string kosong`);
  }
  const examples = Array.isArray(item.examples) ? item.examples : [];
  if (examples.length === 0) errors.push(`${id}: examples kosong`);
  const seen = new Set();
  for (const ex of examples) {
    if (!languageIds.includes(ex.language)) {
      errors.push(`${id}: bahasa '${ex.language}' tidak ada di languages`);
    }
    if (seen.has(ex.language)) errors.push(`${id}: bahasa '${ex.language}' duplikat`);
    seen.add(ex.language);
    if (blank(ex.code)) errors.push(`${id}: code kosong untuk bahasa '${ex.language}'`);
  }
  for (const lang of languageIds) {
    if (!seen.has(lang)) errors.push(`${id}: bahasa '${lang}' kurang`);
  }
}

export function checkData({ languages, concepts, algorithms, categories }) {
  const errors = [];
  const languageIds = languages.map((l) => l.id);
  if (new Set(languageIds).size !== languageIds.length) errors.push("languages: id duplikat");

  const categoryIds = categories.map((c) => c.id);
  if (new Set(categoryIds).size !== categoryIds.length) errors.push("categories: id duplikat");

  const conceptSlugs = concepts.map((c) => c.slug);
  const algoSlugs = algorithms.map((a) => a.slug);
  const all = [...conceptSlugs, ...algoSlugs];
  for (const slug of new Set(all.filter((s, i) => all.indexOf(s) !== i))) {
    errors.push(`slug duplikat: '${slug}'`);
  }

  for (const c of concepts) checkItem("concept", c, REQUIRED_CONCEPT, languageIds, errors);
  for (const a of algorithms) checkItem("algorithm", a, REQUIRED_ALGO, languageIds, errors);

  const items = [...concepts, ...algorithms];
  for (const item of items) {
    const cat = categories.find((c) => c.id === item.category);
    if (!cat) {
      errors.push(`'${item.slug}': category '${item.category}' tidak ada di categories`);
    } else if (!cat.concepts.includes(item.slug)) {
      errors.push(`'${item.slug}': tidak terdaftar di categories['${cat.id}'].concepts`);
    }
  }
  for (const cat of categories) {
    for (const slug of cat.concepts) {
      const item = items.find((i) => i.slug === slug);
      if (!item) errors.push(`categories['${cat.id}']: slug '${slug}' tidak ada di data`);
      else if (item.category !== cat.id) {
        errors.push(`categories['${cat.id}']: '${slug}' punya category '${item.category}'`);
      }
    }
  }

  for (const c of concepts) {
    for (const r of c.relatedConcepts ?? []) {
      if (!conceptSlugs.includes(r)) errors.push(`concept '${c.slug}': relatedConcepts '${r}' rusak`);
    }
  }
  for (const a of algorithms) {
    for (const r of a.relatedAlgorithms ?? []) {
      if (!algoSlugs.includes(r)) errors.push(`algorithm '${a.slug}': relatedAlgorithms '${r}' rusak`);
    }
  }
  return errors;
}
