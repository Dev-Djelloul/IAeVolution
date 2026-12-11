import { estimateCost, estimateTokens } from "./estimate.js";
import { ASSISTANT_MODELS, MODELS_CHECKED_AT } from "./models.js";

function initTokenLab() {
  const form = document.querySelector("#token-lab");
  if (!form) return;
  const text = form.querySelector("#lab-text");
  const rows = form.querySelector("[data-lab-rows]");
  const count = form.querySelector("[data-lab-tokens]");
  const cells = ASSISTANT_MODELS.map((model) => {
    const row = document.createElement("tr");
    const name = document.createElement("th");
    name.scope = "row";
    name.textContent = model.label;
    const cost = document.createElement("td");
    row.append(name, cost);
    rows.append(row);
    return [model, cost];
  });

  const update = () => {
    const language = document.documentElement.lang || "fr";
    const money = new Intl.NumberFormat(language, { style: "currency", currency: "USD", maximumSignificantDigits: 2 });
    const input = estimateTokens(text.value);
    const output = Number(form.querySelector("#lab-length").value);
    const requests = Number(form.querySelector("#lab-requests").value);
    count.textContent = new Intl.NumberFormat(language).format(input);
    for (const [model, cell] of cells) {
      cell.textContent = input ? money.format(estimateCost(input, output, model.price, requests)) : "—";
    }
    document.querySelector("#atelier [data-lab-date]").textContent = new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(new Date(MODELS_CHECKED_AT));
  };

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (event) => event.preventDefault());
  document.addEventListener("iaevolution:languagechange", update);
  update();
}

function initQuiz() {
  const quiz = document.querySelector("#quiz");
  if (!quiz) return;
  const questions = [...quiz.querySelectorAll(".quiz-question")];
  const score = quiz.querySelector("[data-quiz-score]");
  const updateScore = () => {
    score.textContent = `${questions.filter((question) => question.dataset.result === "right").length} / ${questions.length}`;
  };
  for (const question of questions) {
    const buttons = [...question.querySelectorAll(".quiz-option")];
    buttons.forEach((button) => button.addEventListener("click", () => {
      // Une seule réponse par question, jusqu'à « Recommencer ».
      if (question.dataset.result) return;
      const right = button.hasAttribute("data-correct");
      question.dataset.result = right ? "right" : "wrong";
      for (const other of buttons) {
        other.setAttribute("aria-disabled", "true");
        other.setAttribute("aria-pressed", String(other === button));
        other.classList.toggle("is-correct", other.hasAttribute("data-correct"));
      }
      question.querySelector("[data-quiz-right]").hidden = !right;
      question.querySelector("[data-quiz-wrong]").hidden = right;
      question.querySelector(".quiz-explanation").hidden = false;
      updateScore();
    }));
  }
  quiz.querySelector("[data-quiz-reset]").addEventListener("click", () => {
    for (const question of questions) {
      delete question.dataset.result;
      question.querySelector(".quiz-explanation").hidden = true;
      for (const button of question.querySelectorAll(".quiz-option")) {
        button.removeAttribute("aria-disabled");
        button.removeAttribute("aria-pressed");
        button.classList.remove("is-correct");
      }
    }
    updateScore();
  });
  updateScore();
}

export function initFeatures() {
  initTokenLab();
  initQuiz();
}
