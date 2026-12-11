// Estimations locales : aucun texte n'est envoyé.
const WIDE_CHARACTERS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;

// Ordre de grandeur : environ quatre caractères par token, un par idéogramme.
export function estimateTokens(text = "") {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const wide = trimmed.match(WIDE_CHARACTERS)?.length ?? 0;
  return wide + Math.ceil(([...trimmed].length - wide) / 4);
}

// Les prix du catalogue sont exprimés en dollars par million de tokens.
export function estimateCost(inputTokens, outputTokens, price, requests = 1) {
  return ((inputTokens * price.input + outputTokens * price.output) / 1e6) * requests;
}
