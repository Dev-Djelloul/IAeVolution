// Vérifie que les modèles proposés existent encore dans le catalogue public d'OpenRouter.
import { ASSISTANT_MODELS } from "../models.js";

const response = await fetch("https://openrouter.ai/api/v1/models", { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`Catalogue OpenRouter indisponible (${response.status})`);
const catalog = new Map((await response.json()).data.map((model) => [model.id, model]));

let failed = false;
for (const { id, price: listed } of ASSISTANT_MODELS) {
  const model = catalog.get(id);
  if (!model) {
    console.error(`ABSENT     ${id}`);
    failed = true;
  } else if (model.expiration_date) {
    console.error(`EXPIRE LE  ${id} : ${model.expiration_date}`);
    failed = true;
  } else if (Math.abs(Number(model.pricing.prompt) * 1e6 - listed.input) > 0.01 || Math.abs(Number(model.pricing.completion) * 1e6 - listed.output) > 0.01) {
    console.error(`TARIF      ${id} : mettre à jour price dans models.js`);
    failed = true;
  } else {
    const price = (value) => (Number(value) * 1e6).toFixed(2);
    console.log(`OK         ${id} ($${price(model.pricing.prompt)} / $${price(model.pricing.completion)} par million de tokens)`);
  }
}
process.exitCode = failed ? 1 : 0;
