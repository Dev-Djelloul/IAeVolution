// Catalogue unique des modèles de l'assistant, partagé par le Worker et l'interface.
// Vérifier les identifiants avant chaque mise à jour : npm run models:check
export const MODELS_CHECKED_AT = "2026-12-11";

// OpenRouter accepte au plus trois modèles dans la liste de repli.
export const MAX_FALLBACK_MODELS = 3;

export const ASSISTANT_MODELS = [
  {
    id: "anthropic/claude-haiku-5.5",
    price: { input: 0.1, output: 0.5 },
    label: "Anthropic · Claude Haiku 5.5",
    provider: "Anthropic",
    description: "Petit modèle rapide et économique, pensé pour les demandes nombreuses et courantes.",
  },
  {
    id: "openai/gpt-6-luna",
    price: { input: 0.1, output: 0.5 },
    label: "OpenAI · GPT-6 Luna",
    provider: "OpenAI",
    description: "Modèle compact et économique de la famille GPT-6, adapté aux questions de compréhension générale.",
  },
  {
    id: "google/gemini-3.8-flash",
    price: { input: 0.825, output: 4.125 },
    label: "Google · Gemini 3.8 Flash",
    provider: "Google",
    description: "Modèle rapide et multimodal, adapté aux réponses synthétiques.",
  },
  {
    id: "mistralai/mistral-large-4-0",
    price: { input: 0.7, output: 2.1 },
    label: "Mistral · Mistral Large 4",
    provider: "Mistral",
    description: "Grand modèle multimodal d'un éditeur européen, adapté aux explications détaillées.",
  },
];

export const DEFAULT_MODELS = ASSISTANT_MODELS.slice(0, MAX_FALLBACK_MODELS).map((model) => model.id);
