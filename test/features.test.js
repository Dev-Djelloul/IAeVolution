import assert from "node:assert/strict";
import test from "node:test";

import { estimateCost, estimateTokens } from "../estimate.js";
import { buildAnswerMarkdown } from "../export-answer.js";
import { ASSISTANT_MODELS } from "../models.js";

test("l'estimation des tokens distingue alphabets et idéogrammes", () => {
  assert.equal(estimateTokens("   "), 0);
  assert.equal(estimateTokens("abcdefgh"), 2);
  assert.equal(estimateTokens("人工智能"), 4);
});

test("le coût suit les tarifs par million de tokens", () => {
  assert.equal(estimateCost(1000, 500, { input: 2, output: 10 }, 1000), 7);
  assert.ok(ASSISTANT_MODELS.every(({ price }) => price.input > 0 && price.output > 0));
});

test("l'export conserve la numérotation des sources et sépare le Web", () => {
  const markdown = buildAnswerMarkdown({
    question: "Question ?",
    answer: "Réponse [2].",
    model: "m",
    date: "2026-12-11",
    sources: [null, { name: "Source B", url: "https://example.org/b" }],
    webSources: [{ title: "Page", url: "https://example.org/w" }],
    labels: { sources: "Sources", web: "Web", model: "Modèle", caveat: "À vérifier." },
  });
  assert.match(markdown, /- \[2\] Source B — https:\/\/example\.org\/b/);
  assert.match(markdown, /## Web\n\n- Page — https:\/\/example\.org\/w/);
  assert.match(markdown, /À vérifier\./);
});
