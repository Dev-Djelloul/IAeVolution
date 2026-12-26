import sources from "./sources.json";
import { buildIndex, search } from "./site-search-core.js";
import { formatLocalizedText, getLocalizedText } from "./translation.js";

const clean = (text = "") => text.replace(/\s+/g, " ").trim();
const WIDE_CHARACTER = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;

// L'index est reconstruit à chaque ouverture : il suit la langue affichée et les filtres en cours.
function collectEntries() {
  const entries = [];

  document.querySelectorAll("main section[id]").forEach((section) => {
    const heading = section.querySelector("h2");
    if (!heading || heading.closest("section") !== section) return;
    entries.push({
      kind: "section",
      title: clean(heading.textContent),
      body: clean(section.querySelector("p:not(.eyebrow)")?.textContent),
      el: section,
    });
  });

  document.querySelectorAll(".journey-panel").forEach((panel) => {
    entries.push({
      kind: "parcours",
      title: clean(panel.querySelector("h3")?.textContent),
      body: clean(panel.querySelector(".journey-head p:not(.eyebrow):not(.journey-counter)")?.textContent),
      el: panel,
      reveal: () => document.querySelector(`[data-journey-tab="${panel.id}"]`)?.click(),
    });
  });

  document.querySelectorAll(".glossary-item").forEach((item) => {
    const definition = item.querySelector("dd")?.cloneNode(true);
    definition?.querySelectorAll("a").forEach((link) => link.remove());
    entries.push({
      kind: "glossaire",
      title: clean(item.querySelector("dt")?.textContent),
      body: clean(definition?.textContent),
      el: item,
      reveal: () => {
        const input = document.querySelector("#glossary-input");
        if (input?.value) {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }
      },
    });
  });

  document.querySelectorAll(".watch-item").forEach((item) => {
    entries.push({
      kind: "veille",
      title: clean(item.querySelector("h3")?.textContent),
      body: clean(item.querySelector("p")?.textContent),
      el: item,
      reveal: () => {
        if (item.hidden) document.querySelector('[data-watch-filter="all"]')?.click();
      },
    });
  });

  for (const source of sources) {
    entries.push({
      kind: "source",
      title: source.name,
      body: clean([source.description, source.publisherType, source.topics.join(" ")].join(" ")),
      el: document.querySelector("#sources"),
      reveal: () => {
        const input = document.querySelector("#source-search-input");
        if (!input) return;
        input.value = source.name;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      },
    });
  }

  entries.push({
    kind: "page",
    title: getLocalizedText("Réseaux mondiaux"),
    body: getLocalizedText("Les câbles sous-marins, les corridors de données et la latence."),
    href: "reseaux-mondiaux.html",
  });
  return entries;
}

function isTyping(target) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

export function initSiteSearch() {
  const dialog = document.querySelector("#site-search");
  const openers = [...document.querySelectorAll("[data-search-open]")];
  if (!dialog) return;
  if (typeof dialog.showModal !== "function") {
    openers.forEach((button) => { button.hidden = true; });
    return;
  }

  const input = dialog.querySelector("#site-search-input");
  const list = dialog.querySelector(".site-search-results");
  const status = dialog.querySelector(".site-search-status");
  let index = [];
  let results = [];
  let opener = null;

  const render = () => {
    const query = input.value;
    results = [];
    list.replaceChildren();
    const tooShort = clean(query).length < (WIDE_CHARACTER.test(query) ? 1 : 2);
    if (tooShort) {
      status.textContent = getLocalizedText("Tapez pour chercher dans les sections, le glossaire, la veille et les sources.");
      return;
    }
    results = search(index, query);
    if (!results.length) {
      status.textContent = getLocalizedText("Aucun résultat pour cette recherche.");
      return;
    }
    status.textContent = formatLocalizedText(results.length === 1 ? "{count} résultat" : "{count} résultats", { count: results.length });
    const labels = { section: "Section", parcours: "Parcours", glossaire: "Glossaire", veille: "Veille", source: "Source", page: "Page" };
    results.forEach((entry, position) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "search-result";
      const kind = document.createElement("span");
      kind.className = "search-result-kind";
      kind.textContent = getLocalizedText(labels[entry.kind]);
      const title = document.createElement("strong");
      title.textContent = entry.title;
      const text = document.createElement("span");
      text.className = "search-result-text";
      text.textContent = entry.body.length > 140 ? `${entry.body.slice(0, 139)}…` : entry.body;
      button.append(kind, title, text);
      button.addEventListener("click", () => go(results[position]));
      item.append(button);
      list.append(item);
    });
  };

  const go = (entry) => {
    dialog.close();
    if (entry.href) {
      window.location.href = entry.href;
      return;
    }
    entry.reveal?.();
    const target = entry.el;
    // Un instant de répit : les filtres de la veille, du glossaire et des sources se mettent à jour.
    window.setTimeout(() => {
      target.scrollIntoView({ block: entry.kind === "section" ? "start" : "center" });
      if (entry.kind === "section") window.history.replaceState(null, "", `#${target.id}`);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      target.classList.add("search-target");
      window.setTimeout(() => target.classList.remove("search-target"), 2200);
    }, 80);
  };

  const open = () => {
    if (dialog.open) return;
    opener = document.activeElement;
    index = buildIndex(collectEntries());
    input.value = "";
    render();
    dialog.showModal();
    input.focus();
  };

  openers.forEach((button) => button.addEventListener("click", open));
  dialog.querySelector("[data-search-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
  });
  input.addEventListener("input", render);
  dialog.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (results[0]) go(results[0]);
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const buttons = [...list.querySelectorAll("button")];
    if (!buttons.length) return;
    event.preventDefault();
    const current = buttons.indexOf(document.activeElement);
    const next = event.key === "ArrowDown" ? current + 1 : current - 1;
    if (next < 0) input.focus();
    else buttons[Math.min(next, buttons.length - 1)].focus();
  });
  document.addEventListener("keydown", (event) => {
    const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
    const slash = event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event.target);
    if (shortcut || slash) {
      event.preventDefault();
      open();
    }
  });
}
