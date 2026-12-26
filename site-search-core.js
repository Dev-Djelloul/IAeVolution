// Recherche locale dans le contenu du site : insensible à la casse et aux accents,
// tous les mots saisis doivent être présents.
export function normalize(text = "") {
  return text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

// À score égal, les sections passent avant les termes du glossaire, de la veille ou des sources.
const KIND_WEIGHT = { section: 5, page: 4, glossaire: 3, parcours: 2, veille: 1, source: 0 };

export function buildIndex(entries) {
  return entries.map((entry, order) => ({
    ...entry,
    order,
    titleKey: normalize(entry.title),
    bodyKey: normalize(entry.body ?? ""),
  }));
}

export function search(index, query, limit = 12) {
  const tokens = normalize(query).split(" ").filter(Boolean);
  if (!tokens.length) return [];
  const phrase = tokens.join(" ");
  const ranked = [];
  for (const entry of index) {
    const titleWords = entry.titleKey.split(" ");
    let score = 0;
    for (const token of tokens) {
      if (titleWords.some((word) => word.startsWith(token))) score += 6;
      else if (entry.titleKey.includes(token)) score += 4;
      else if (entry.bodyKey.includes(token)) score += 1;
      else {
        score = -1;
        break;
      }
    }
    if (score < 0) continue;
    if (tokens.length > 1 && entry.titleKey.includes(phrase)) score += 5;
    ranked.push({ entry, score: score * 10 + (KIND_WEIGHT[entry.kind] ?? 0) });
  }
  return ranked
    .sort((a, b) => b.score - a.score || a.entry.order - b.entry.order)
    .slice(0, limit)
    .map(({ entry }) => entry);
}
