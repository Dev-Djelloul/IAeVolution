// Réunit les pages Web d'une réponse : annotations renvoyées par l'API, puis liens écrits dans le texte.
const MAX_WEB_SOURCES = 8;

export function collectWebSources(answer = "", annotations = []) {
  const found = new Map();
  const add = (url, title) => {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return;
    }
    if (parsed.protocol !== "https:" || found.has(parsed.href)) return;
    found.set(parsed.href, { url: parsed.href, title: title?.trim() || parsed.hostname });
  };
  for (const annotation of annotations ?? []) {
    const citation = annotation?.url_citation ?? annotation?.web_search_citation;
    if (citation?.url) add(citation.url, citation.title);
  }
  for (const [, title, url] of answer.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s()]*(?:\([^\s()]*\))?[^\s()]*)\)/g)) add(url, title);
  return [...found.values()].slice(0, MAX_WEB_SOURCES);
}
