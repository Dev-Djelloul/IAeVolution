import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url));
const exists = async (url) => (await stat(new URL(`../public${url.split("?")[0]}`, import.meta.url))).isFile();
const pngSize = (data) => `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`;

test("le manifeste de l'application déclare des icônes aux bonnes dimensions", async () => {
  const manifest = JSON.parse(await read("public/site.webmanifest"));
  assert.equal(manifest.id, "/");
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable" && icon.sizes === "512x512"));
  for (const icon of manifest.icons) {
    assert.equal(pngSize(await read(`public${icon.src.split("?")[0]}`)), icon.sizes, icon.src);
  }
});

test("les deux pages déclarent des favicons qui existent, dont un de plus de 48 px pour Google", async () => {
  for (const page of ["index.html", "reseaux-mondiaux.html"]) {
    const html = String(await read(page));
    const links = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon|manifest)" href="([^"]+)"/g)].map(([, href]) => href);
    for (const href of links) assert.ok(await exists(href), `${page} : ${href} introuvable`);
    assert.ok(links.some((href) => href.startsWith("/favicon-96.png")), page);
  }
});
