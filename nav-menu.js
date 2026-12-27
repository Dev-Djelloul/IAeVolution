// En-tête : panneaux de rubriques (survol, clic, clavier), menu compact sous 1024 px, rubrique courante.
const DESKTOP = "(min-width: 1024px)";
const PHONE = "(max-width: 599.98px)";
const CLOSE_DELAY_MS = 180;
// Sections absentes du menu, rattachées à la rubrique d'une section voisine.
const SECTION_ALIASES = { "assistant-history": "assistant", "parcours-visuel": "parcours-visuels" };

export function initNavMenu() {
  const header = document.querySelector(".site-header");
  const toggle = header?.querySelector(".nav-toggle");
  const nav = header?.querySelector(".main-nav");
  if (!toggle || !nav) return;

  const desktop = window.matchMedia(DESKTOP);
  const phone = window.matchMedia(PHONE);
  const groups = [...nav.querySelectorAll(".nav-group")];
  const triggerOf = (group) => group.querySelector(".nav-trigger");
  // Sur tablette, tout est déplié : les intitulés ne sont plus des boutons.
  const isHeadingOnly = () => !desktop.matches && !phone.matches;
  let closeTimer = 0;
  let openedByHover = null;

  const placePanel = (group) => {
    const panel = group.querySelector(".nav-panel");
    panel.style.removeProperty("--panel-left");
    if (!desktop.matches) return;
    const headerBox = header.getBoundingClientRect();
    const triggerBox = triggerOf(group).getBoundingClientRect();
    const width = panel.offsetWidth;
    const rtl = getComputedStyle(header).direction === "rtl";
    const wanted = rtl ? triggerBox.right - width : triggerBox.left;
    const left = Math.max(12, Math.min(wanted, window.innerWidth - width - 12));
    panel.style.setProperty("--panel-left", `${left - headerBox.left}px`);
  };

  const setGroup = (group, open) => {
    group.classList.toggle("is-open", open);
    if (!isHeadingOnly()) triggerOf(group).setAttribute("aria-expanded", String(open));
    if (open) placePanel(group);
  };
  const closeGroups = (except) => {
    window.clearTimeout(closeTimer);
    openedByHover = null;
    groups.filter((group) => group !== except).forEach((group) => setGroup(group, false));
  };

  const isMenuOpen = () => header.classList.contains("menu-open");
  const setMenu = (open, { focusToggle = false } = {}) => {
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (open && phone.matches) {
      // La rubrique de la section lue est déjà dépliée.
      const current = groups.find((group) => group.classList.contains("is-current")) ?? groups[0];
      setGroup(current, true);
    }
    if (!open) closeGroups();
    if (!open && focusToggle) toggle.focus();
  };

  const syncMode = () => {
    header.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    closeGroups();
    groups.forEach((group) => {
      const trigger = triggerOf(group);
      if (isHeadingOnly()) {
        trigger.removeAttribute("aria-expanded");
        trigger.setAttribute("aria-disabled", "true");
        trigger.tabIndex = -1;
      } else {
        trigger.setAttribute("aria-expanded", "false");
        trigger.removeAttribute("aria-disabled");
        trigger.removeAttribute("tabindex");
      }
    });
  };

  groups.forEach((group) => {
    const trigger = triggerOf(group);

    group.addEventListener("pointerenter", (event) => {
      if (!desktop.matches || event.pointerType !== "mouse") return;
      window.clearTimeout(closeTimer);
      if (group.classList.contains("is-open")) return;
      closeGroups(group);
      setGroup(group, true);
      openedByHover = group;
    });
    group.addEventListener("pointerleave", (event) => {
      if (!desktop.matches || event.pointerType !== "mouse") return;
      closeTimer = window.setTimeout(() => closeGroups(), CLOSE_DELAY_MS);
    });
    trigger.addEventListener("click", () => {
      if (isHeadingOnly()) return;
      // Un clic sur une rubrique ouverte par le survol la garde ouverte au lieu de la refermer.
      const open = openedByHover === group || !group.classList.contains("is-open");
      closeGroups(group);
      setGroup(group, open);
    });
    trigger.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" || isHeadingOnly()) return;
      event.preventDefault();
      closeGroups(group);
      setGroup(group, true);
      group.querySelector(".nav-panel a")?.focus();
    });
    group.addEventListener("focusout", (event) => {
      if (desktop.matches && event.relatedTarget && !group.contains(event.relatedTarget)) setGroup(group, false);
    });
  });

  toggle.addEventListener("click", () => setMenu(!isMenuOpen()));
  header.addEventListener("click", (event) => {
    if (!event.target.closest("a, [data-search-open]")) return;
    setMenu(false);
    // Le focus resterait sur le lien et laisserait le panneau sous les yeux.
    if (event.target.closest(".nav-panel a")) document.activeElement?.blur();
  });
  document.addEventListener("click", (event) => {
    if (header.contains(event.target)) return;
    if (isMenuOpen()) setMenu(false);
    else closeGroups();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openGroup = groups.find((group) => group.classList.contains("is-open"));
    if (isMenuOpen()) setMenu(false, { focusToggle: true });
    else if (openGroup) {
      closeGroups();
      if (openGroup.contains(document.activeElement)) triggerOf(openGroup).focus();
    }
  });
  desktop.addEventListener("change", syncMode);
  phone.addEventListener("change", syncMode);
  syncMode();
  trackCurrentSection(header, groups);
}

// Souligne la rubrique de la section en cours de lecture.
function trackCurrentSection(header, groups) {
  // Une page qui annonce déjà sa rubrique (Réseaux mondiaux) la garde.
  if (header.querySelector('[aria-current="page"]')) return;
  const groupById = new Map();
  groups.forEach((group) => {
    group.querySelectorAll(".nav-panel a[href^='#']").forEach((link) => groupById.set(link.getAttribute("href").slice(1), group));
  });
  const sections = [...document.querySelectorAll("main section[id]")]
    .map((section) => ({ section, group: groupById.get(SECTION_ALIASES[section.id] ?? section.id) }))
    .filter((entry) => entry.group);
  if (!sections.length) return;

  let frame = 0;
  const update = () => {
    frame = 0;
    const line = header.offsetHeight + window.innerHeight * 0.25;
    // La section lue est celle dont le haut est le plus bas au-dessus du repère ; une section masquée ne compte pas.
    let current;
    let closest = -Infinity;
    for (const entry of sections) {
      const box = entry.section.getBoundingClientRect();
      if (box.height > 0 && box.top <= line && box.top > closest) {
        closest = box.top;
        current = entry.group;
      }
    }
    groups.forEach((group) => group.classList.toggle("is-current", group === current));
  };
  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}
