import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { buildFeed, parseWatchItems } from "../scripts/build-feed.mjs";
import { buildIndex, normalize, search } from "../site-search-core.js";

const options = { siteUrl: "https://example.test", title: "Veille", description: "Jalons" };

const index = buildIndex([
  { kind: "veille", title: "Rapport sur l'énergie", body: "Les centres de données consomment de l'électricité" },
  { kind: "glossaire", title: "Énergie", body: "Quantité de travail fournie" },
  { kind: "section", title: "L'IA a une géographie", body: "Les centres de données dans le monde" },
  { kind: "section", title: "人工智能", body: "介绍" },
]);

test("la recherche ignore la casse et les accents", () => {
  assert.equal(normalize("  ÉNERGIE, électrique !  "), "energie electrique");
  assert.equal(search(index, "ENERGIE")[0].title, "Énergie");
});

test("tous les mots doivent être présents et le titre passe avant le corps", () => {
  assert.deepEqual(search(index, "centres donnees").map((entry) => entry.kind), ["section", "veille"]);
  assert.deepEqual(search(index, "centres astronomie"), []);
  assert.deepEqual(search(index, "   "), []);
});

test("la recherche fonctionne sur des idéogrammes et respecte la limite", () => {
  assert.equal(search(index, "智能")[0].kind, "section");
  assert.equal(search(index, "e", 2).length, 2);
});

test("le flux reprend toutes les entrées de la veille, dans l'ordre de la page", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const items = parseWatchItems(html);
  assert.equal(items.length, html.match(/class="watch-item"/g).length, "une entrée ne correspond plus au gabarit attendu");
  const feed = buildFeed(html, options);
  assert.equal(feed.match(/<item>/g).length, items.length);
  assert.ok(feed.indexOf(items[0].title.replace(/'/g, "&apos;")) < feed.indexOf(items.at(-1).title.replace(/'/g, "&apos;")));
  assert.match(feed, /<rss version="2\.0"/);
  assert.doesNotMatch(feed, /<item>[\s\S]*<item>[\s\S]*<\/channel>[\s\S]*<item>/);
});

test("le flux échappe le XML et date les entrées imprécises", () => {
  const html = '<article class="watch-item" data-watch-category="x"><time datetime="2026-09">septembre 2026</time><span class="watch-cat">Modèles</span><h3>R&amp;D &lt;test&gt;</h3><p>Texte « cité » &amp; plus</p><a class="inline-source" href="https://example.org/a?x=1&amp;y=2" target="_blank">Source <span aria-hidden="true">↗</span></a></article>';
  const feed = buildFeed(html, options);
  assert.match(feed, /<title>R&amp;D &lt;test&gt;<\/title>/);
  assert.match(feed, /<link>https:\/\/example\.org\/a\?x=1&amp;y=2<\/link>/);
  assert.match(feed, /<pubDate>Tue, 01 Sep 2026 12:00:00 GMT<\/pubDate>/);
  assert.match(feed, /Source : Source\./);
});
