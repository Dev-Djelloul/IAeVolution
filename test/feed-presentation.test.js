import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { buildFeed } from "../scripts/build-feed.mjs";

const options = { siteUrl: "https://example.test", title: "Veille", description: "Jalons" };

test("le flux déclare la feuille de style XSL, et elle existe", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const feed = buildFeed(html, options);
  assert.match(feed, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<\?xml-stylesheet type="text\/xsl" href="\/veille\.xsl"\?>\n<rss /);
  const stylesheet = await readFile(new URL("../public/veille.xsl", import.meta.url), "utf8");
  assert.match(stylesheet, /<xsl:stylesheet version="1\.0"/);
  assert.match(stylesheet, /<xsl:for-each select="rss\/channel\/item">/);
});

test("la page affiche le bouton de copie et le lien vers le flux", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(html.match(/class="feed-copy"/g).length, 1);
  assert.match(html, /<a class="inline-source" href="\/veille\.xml">Voir le flux/);
  assert.match(html, /class="feed-status" role="status" aria-live="polite"/);
});

test("le flux déclare le logo, avec des images qui existent", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const feed = buildFeed(html, options);
  const icons = [...feed.matchAll(/<(?:url|webfeeds:icon)>https:\/\/example\.test\/([^?<]+)/g)].map(([, file]) => file);
  assert.deepEqual(icons, ["favicon-96.png", "icon-192.png"]);
  for (const file of icons) await readFile(new URL(`../public/${file}`, import.meta.url));
});
