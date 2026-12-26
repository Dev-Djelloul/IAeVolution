import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { buildFeed } from "./scripts/build-feed.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));

const feedOptions = {
  siteUrl: "https://iaevolution.digitalblueskye.com",
  title: "IAeVolution — Veille",
  description: "Jalons datés de l'intelligence artificielle, chacun relié à sa source.",
};

// Le flux RSS est produit à partir des entrées de la veille de index.html : une seule source de vérité.
function veilleFeed() {
  const render = () => buildFeed(readFileSync(resolve(root, "index.html"), "utf8"), feedOptions);
  return {
    name: "iaevolution-veille-feed",
    configureServer(server) {
      server.middlewares.use("/veille.xml", (request, response) => {
        response.setHeader("content-type", "application/rss+xml; charset=utf-8");
        response.end(render());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "veille.xml", source: render() });
    },
  };
}

export default defineConfig({
  plugins: [veilleFeed()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        networks: resolve(root, "reseaux-mondiaux.html"),
      },
    },
  },
});
