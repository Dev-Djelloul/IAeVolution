import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const headerOf = (html) => html.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id));

test("chaque lien du menu mène à une section qui existe, sur les deux pages", async () => {
  const [index, networks] = await Promise.all([read("index.html"), read("reseaux-mondiaux.html")]);
  const pages = { "index.html": idsOf(index), "reseaux-mondiaux.html": idsOf(networks) };
  for (const [page, html] of Object.entries({ "index.html": index, "reseaux-mondiaux.html": networks })) {
    const links = [...headerOf(html).matchAll(/href="([^"]*#[^"]+)"/g)].map(([, href]) => href);
    assert.ok(links.length >= 20, `menu incomplet sur ${page}`);
    for (const href of links) {
      const [target, anchor] = href.split("#");
      assert.ok(pages[target || page].has(anchor), `${page} : ${href} ne mène nulle part`);
    }
  }
});

test("les deux pages proposent les mêmes rubriques et chaque bouton pilote un panneau", async () => {
  const headers = (await Promise.all([read("index.html"), read("reseaux-mondiaux.html")])).map(headerOf);
  const controlled = headers.map((html) => [...html.matchAll(/class="nav-trigger"[^>]*aria-controls="([^"]+)"/g)].map(([, id]) => id));
  assert.deepEqual(controlled[0], ["nav-understand", "nav-explore", "nav-tools", "nav-news"]);
  assert.deepEqual(controlled[1], controlled[0]);
  for (const html of headers) {
    for (const id of controlled[0]) assert.ok(idsOf(html).has(id), `panneau ${id} absent`);
  }
});

test("les libellés du menu sont traduits dans les onze langues", async () => {
  const html = headerOf(await read("index.html"));
  const updates = JSON.parse(await read("translation-updates.json"));
  const labels = [...html.matchAll(/class="(?:nav-trigger|nav-item-title|nav-item-text|nav-aside-title|nav-sublink)"[^>]*>([^<]+)</g)]
    .map(([, text]) => text.replace(/&amp;/g, "&"));
  const inline = await read("translation.js");
  for (const lang of Object.keys(updates)) {
    const catalog = JSON.parse(await read(`translations/${lang}.json`));
    const missing = labels.filter((label) => !updates[lang][label] && !catalog[label] && !inline.includes(`${JSON.stringify(label)}:`));
    assert.deepEqual(missing, [], `traductions manquantes (${lang})`);
  }
});
