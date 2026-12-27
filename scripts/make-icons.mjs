// Régénère les icônes PNG et ICO à partir de public/favicon.svg : node scripts/make-icons.mjs
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const svg = await readFile("public/favicon.svg", "utf8");
// iOS et l'écran d'accueil arrondissent eux-mêmes les coins : fond plein pour l'icône Apple.
const square = svg.replace('rx="22" ', "");
// Icône « maskable » (Android, Chrome) : fond plein et dessin réduit pour rester dans la zone de sécurité.
const maskable = square
  .replace('<g transform="translate(-2 -2)">', '<g transform="translate(48 48) scale(0.9) translate(-50 -50)">');
const png = (source, size) => sharp(Buffer.from(source), { density: 600 }).resize(size, size).png().toBuffer();

await writeFile("public/favicon-48.png", await png(svg, 48));
await writeFile("public/favicon-96.png", await png(svg, 96));
await writeFile("public/icon-maskable-192.png", await png(maskable, 192));
await writeFile("public/icon-maskable-512.png", await png(maskable, 512));
await writeFile("public/apple-touch-icon.png", await png(square, 180));
await writeFile("public/icon-192.png", await png(svg, 192));
await writeFile("public/icon-512.png", await png(svg, 512));

// Fichier ICO : un en-tête, un répertoire, puis les images PNG telles quelles.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => png(svg, size)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, index) => {
  const entry = 6 + 16 * index;
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(images[index].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += images[index].length;
});
await writeFile("public/favicon.ico", Buffer.concat([header, ...images]));
console.log("Icônes régénérées.");
