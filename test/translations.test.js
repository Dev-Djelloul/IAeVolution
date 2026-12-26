import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const directory = new URL("../translations/", import.meta.url);

test("chaque langue a son catalogue généré, avec les mêmes textes sources", async () => {
  const files = (await readdir(directory)).filter((name) => name.endsWith(".json")).sort();
  assert.equal(files.length, 11);
  const catalogs = await Promise.all(files.map(async (name) => JSON.parse(await readFile(new URL(name, directory), "utf8"))));
  const [first] = catalogs;
  assert.ok(Object.keys(first).length > 1000);
  for (const [index, catalog] of catalogs.entries()) {
    assert.deepEqual(Object.keys(catalog).sort(), Object.keys(first).sort(), files[index]);
  }
});

test("les traductions rédigées à la main couvrent les mêmes langues que les catalogues", async () => {
  const files = (await readdir(directory)).filter((name) => name.endsWith(".json")).map((name) => name.replace(".json", "")).sort();
  const updates = JSON.parse(await readFile(new URL("../translation-updates.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(updates).sort(), files);
});
