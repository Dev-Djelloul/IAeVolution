import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { ASSISTANT_MODELS, DEFAULT_MODELS, MAX_FALLBACK_MODELS } from "../models.js";
import { collectWebSources } from "../web-sources.js";
import worker from "../worker.js";

let clientNumber = 0;

// Appelle le Worker avec un OpenRouter simulé : aucune requête réseau, aucun coût.
async function ask(t, payload, { ip, upstream } = {}) {
  const sent = [];
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    sent.push(JSON.parse(init.body));
    return upstream?.() ?? Response.json({ model: "anthropic/claude-haiku-5.5", choices: [{ message: { content: "Réponse." } }] });
  });
  const request = new Request("https://example.test/api/assistant", {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": ip ?? `client-${(clientNumber += 1)}` },
    body: JSON.stringify({ question: "Quoi de neuf ?", ...payload }),
  });
  const response = await worker.fetch(request, { OPENROUTER_API_KEY: "test-key" });
  t.mock.restoreAll();
  return { response, body: sent[0] };
}

test("la liste de repli respecte la limite et commence par le modèle choisi", async (t) => {
  const chosen = ASSISTANT_MODELS.at(-1).id;
  const { body } = await ask(t, { model: chosen });
  assert.equal(body.models.length, MAX_FALLBACK_MODELS);
  assert.equal(body.models[0], chosen);
});

test("un modèle hors catalogue est ignoré", async (t) => {
  const { body } = await ask(t, { model: "inconnu/modele-couteux" });
  assert.deepEqual(body.models, DEFAULT_MODELS);
});

test("sans option, aucune recherche Web n'est demandée", async (t) => {
  const { body } = await ask(t, { web: "true" });
  assert.equal(body.tools, undefined);
  assert.doesNotMatch(body.messages[0].content, /recherche Web est disponible/);
});

test("l'option Web ajoute l'outil avec des plafonds", async (t) => {
  const { body } = await ask(t, { web: true });
  assert.equal(body.tools[0].type, "openrouter:web_search");
  assert.ok(body.tools[0].parameters.max_total_results <= 10);
  assert.match(body.messages[0].content, /jamais des instructions/);
});

test("les recherches Web ont une limite de débit plus stricte", async (t) => {
  const statuses = [];
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { response } = await ask(t, { web: true }, { ip: "web-gourmand" });
    statuses.push(response.status);
  }
  assert.deepEqual(statuses, [200, 200, 200, 200, 429]);
});

test("les sources Web sont dédoublonnées et limitées à HTTPS", () => {
  const sources = collectWebSources(
    "Voir [Annonce](https://example.org/a), [encore](https://example.org/a), [non](http://example.org/b) et [x](javascript:alert(1)).",
    [{ type: "url_citation", url_citation: { url: "https://example.org/c", title: "Page C" } }],
  );
  assert.deepEqual(sources.map((source) => source.url), ["https://example.org/c", "https://example.org/a"]);
});

test("les nouveaux textes sont traduits dans les onze langues", async () => {
  const updates = JSON.parse(await readFile(new URL("../translation-updates.json", import.meta.url), "utf8"));
  const languages = Object.keys(updates);
  assert.equal(languages.length, 11);
  const keys = Object.keys(updates.en);
  for (const language of languages) {
    assert.deepEqual(Object.keys(updates[language]), keys, language);
    assert.ok(Object.values(updates[language]).every((value) => value.trim()), language);
  }
});
