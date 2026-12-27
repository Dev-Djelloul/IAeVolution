// Bouton « Copier le lien du flux RSS » : copie l'adresse absolue du flux, avec un message discret.
import { getLocalizedText } from "./translation.js";

const RESET_DELAY_MS = 3000;

export function initFeedCopy() {
  const button = document.querySelector(".feed-copy");
  const status = document.querySelector(".feed-status");
  if (!button || !status) return;

  const feedUrl = new URL("/veille.xml", window.location.origin).href;
  let resetTimer = 0;

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(feedUrl);
      status.textContent = getLocalizedText("Lien copié");
    } catch {
      // Pas d'API presse-papiers (contexte non sécurisé, navigateur ancien) : le lien « Voir le flux » reste disponible.
      status.textContent = getLocalizedText("Copie impossible : ouvre le flux puis copie son adresse");
    }
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      status.textContent = "";
    }, RESET_DELAY_MS);
  });
}
