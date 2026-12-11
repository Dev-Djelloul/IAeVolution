// Met en forme une réponse et ses sources en Markdown, pour la copier ou la conserver.
export function buildAnswerMarkdown({ question, answer, model, date, sources = [], webSources = [], labels }) {
  const lines = [`# ${question}`, "", answer.trim(), ""];
  // La numérotation suit les renvois [n] de la réponse.
  const corpus = sources.flatMap((source, index) => (source?.url ? [`[${index + 1}] ${source.name} — ${source.url}`] : []));
  if (corpus.length) lines.push(`## ${labels.sources}`, "", ...corpus.map((line) => `- ${line}`), "");
  if (webSources.length) lines.push(`## ${labels.web}`, "", ...webSources.map(({ title, url }) => `- ${title} — ${url}`), "");
  lines.push("---", `${labels.model} : ${model} · ${date}`, labels.caveat, "");
  return lines.join("\n");
}
