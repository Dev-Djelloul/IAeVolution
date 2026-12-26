// Menu mobile : un bouton ouvre la liste des liens (fermeture par Échap, clic extérieur ou choix d'un lien).
export function initNavMenu() {
  const header = document.querySelector(".site-header");
  const toggle = header?.querySelector(".nav-toggle");
  const nav = header?.querySelector(".main-nav");
  if (!toggle || !nav) return;

  const isOpen = () => header.classList.contains("menu-open");
  const setOpen = (open, { focusToggle = false } = {}) => {
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (!open && focusToggle) toggle.focus();
  };

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a, [data-search-open]")) setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (isOpen() && !header.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) setOpen(false, { focusToggle: true });
  });
  window.matchMedia("(max-width: 1200px)").addEventListener("change", () => setOpen(false));
}
