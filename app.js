import { initFitTitles } from "./fit-titles.js";
import { initJourneys } from "./journeys.js";
import sourceCatalog from "./sources.json";
import { getSuggestedAnswer } from "./assistant-locales.js";
import { ASSISTANT_MODELS } from "./models.js";
import { collectWebSources } from "./web-sources.js";
import { buildAnswerMarkdown } from "./export-answer.js";
import { initFeatures } from "./features.js";
import { initNavMenu } from "./nav-menu.js";
import { initSiteSearch } from "./site-search.js";
import { initFeedCopy } from "./feed-copy.js";
import {
  formatLocalizedText,
  getLocalizedText,
  initializeTranslation,
  translateText,
  translateToFrench,
} from "./translation.js";

const topics = [
  {
    id: "generative-ai",
    category: "Comprendre",
    filter: "comprendre",
    number: "01",
    title: "L'IA générative",
    description: "Comment des modèles créent du texte, des images ou du code — et ce qu'ils ne savent pas faire.",
    tags: ["Modèles", "Repères"],
    icon: "✳",
    color: "violet",
    target: "dossier-ia-generative",
  },
  {
    id: "ai-agents",
    category: "Explorer",
    filter: "explorer",
    number: "02",
    title: "Les agents IA",
    description: "Des systèmes qui enchaînent des actions et des outils pour accomplir une tâche.",
    tags: ["Usages", "En exploration"],
    icon: "⌘",
    color: "blue",
    target: "dossier-agents-ia",
  },
  {
    id: "open-models",
    category: "Explorer",
    filter: "explorer",
    number: "03",
    title: "Les modèles ouverts",
    description: "Poids ouverts, modèles propriétaires : comprendre les différences et leurs conséquences.",
    tags: ["Écosystème", "Modèles"],
    icon: "◈",
    color: "mint",
    target: "dossier-modeles-ouverts",
  },
  {
    id: "responsible-ai",
    category: "Anticiper",
    filter: "anticiper",
    number: "04",
    title: "IA responsable",
    description: "Fiabilité, biais, vie privée : les questions à poser avant de déployer une IA.",
    tags: ["Éthique", "Société"],
    icon: "◎",
    color: "amber",
    target: "dossier-ia-responsable",
  },
  {
    id: "ai-at-work",
    category: "Comprendre",
    filter: "comprendre",
    number: "05",
    title: "L'IA au quotidien",
    description: "Des cas d'usage concrets pour travailler, apprendre et créer avec discernement.",
    tags: ["Pratique", "Débuter"],
    icon: "↗",
    color: "rose",
    target: "dossier-ia-quotidien",
  },
  {
    id: "ai-outlook",
    category: "Anticiper",
    filter: "anticiper",
    number: "06",
    title: "La suite de l'IA",
    description: "Repérer les signaux émergents et distinguer les tendances durables du bruit.",
    tags: ["Tendances", "Prospective"],
    icon: "⌁",
    color: "cyan",
    target: "dossier-prospective",
  },
  {
    id: "data-centres",
    category: "Comprendre",
    filter: "comprendre",
    number: "07",
    title: "Centres de données & IA",
    description: "Les lieux, les coûts, l'histoire et les machines qui rendent l'IA possible.",
    tags: ["Géographie", "Infrastructure"],
    icon: "▦",
    color: "cyan",
    target: "dossier-data-centres",
  },
];

const assistantKnowledge = [
  {
    title: "La demande électrique mondiale",
    answer: "L'AIE estime la consommation électrique des centres de données à environ 415 TWh en 2024, soit près de 1,5 % de l'électricité mondiale. Dans son scénario de base, elle projette environ 945 TWh en 2030. Cette projection porte sur l'ensemble des centres de données, pas uniquement sur les charges d'IA.",
    keywords: ["electricite", "energie", "consommation", "centre", "donnee", "twh", "2030", "2024", "aie", "iea", "mondiale", "projection"],
    source: { name: "AIE · Energy and AI", url: "https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai" },
  },
  {
    title: "Pourquoi la Virginie du Nord concentre des centres de données",
    answer: "L'étude de la commission législative de Virginie cite plusieurs facteurs : un réseau fibre solide, un accès à une énergie fiable, des terrains disponibles, la proximité des grands clients nationaux et des incitations fiscales. Selon le périmètre de l'étude, la région représente 13 % de la capacité opérationnelle mondiale recensée.",
    keywords: ["virginie", "nord", "northern", "geographie", "fibre", "terrain", "energie", "clients", "marche", "capacite", "13", "pourcent"],
    source: { name: "JLARC · Data Centers in Virginia", url: "https://rga.lis.virginia.gov/Published/2025/RD206" },
  },
  {
    title: "Les principaux marchés européens",
    answer: "Le rapport 2025 de l'association européenne EUDCA désigne les marchés FLAP-D — Francfort, Londres, Amsterdam, Paris et Dublin — parmi les grands hubs européens. Il décrit aussi une extension vers des régions nordiques et méridionales. Il s'agit d'une vue sectorielle, pas d'un inventaire exhaustif des sites.",
    keywords: ["europe", "europeen", "flap", "francfort", "londres", "amsterdam", "paris", "dublin", "nordique", "sud", "regions", "hub", "marche"],
    source: { name: "EUDCA · State of European Data Centres 2025", url: "https://www.eudca.org/state-of-european-data-centres-2025" },
  },
  {
    title: "La stratégie de Singapour",
    answer: "La feuille de route Green Data Centre de 2024 prévoit au moins 300 MW de capacité supplémentaire à court terme, avec une capacité potentiellement accrue si davantage d'énergie verte est mobilisée. Les projets sont associés à des exigences de durabilité : ce chiffre n'est pas une capacité déjà construite.",
    keywords: ["singapour", "singapore", "asie", "300", "mw", "capacite", "verte", "durable", "roadmap", "feuille", "route"],
    source: { name: "IMDA · Green Data Centre Roadmap", url: "https://www.imda.gov.sg/resources/press-releases-factsheets-and-speeches/factsheets/2024/charting-green-growth-for-data-centres-in-sg" },
  },
  {
    title: "Les étapes de la chaîne de valeur",
    answer: "Le dossier distingue cinq couches interdépendantes : ressources physiques, semi-conducteurs, centres de données et cloud, données et modèles, puis produits et usages. C'est un schéma de lecture, pas une mesure du partage des revenus. L'OCDE étudie les enjeux de concurrence autour de ces infrastructures.",
    keywords: ["chaine", "valeur", "economique", "economie", "semi", "conducteur", "puce", "cloud", "modele", "revenu", "acteurs", "concurrence", "ocde", "industrie"],
    source: { name: "OCDE · Competition in AI Infrastructure", url: "https://www.oecd.org/en/publications/competition-in-artificial-intelligence-infrastructure_623d1874-en/full-report.html" },
  },
  {
    title: "Entraînement et inférence",
    answer: "L'entraînement ajuste les paramètres d'un modèle à partir d'exemples. L'inférence désigne son exécution pour traiter une requête et produire une sortie ; pour un modèle de langage, celle-ci est souvent générée token par token. Les deux phases utilisent du calcul, mais répondent à des besoins d'usage différents.",
    keywords: ["entrainement", "entrainer", "apprentissage", "inference", "repondre", "reponse", "difference", "modele", "token", "requete", "generation"],
    source: { name: "Google AI · tokens et tokenisation", url: "https://ai.google.dev/gemini-api/docs/tokens" },
  },
  {
    title: "Le PUE d'un centre de données",
    answer: "Le PUE est le rapport entre l'énergie totale consommée par le site et celle utilisée par les équipements informatiques. Plus il est proche de 1, plus la part d'énergie supplémentaire du site est faible. Il ne mesure pas à lui seul les émissions de carbone, l'eau consommée ou l'efficacité d'un modèle.",
    keywords: ["pue", "efficacite", "energie", "refroidissement", "centre", "donnee", "carbone", "eau", "mesurer", "mesure"],
    source: { name: "Uptime Institute · Global PUEs", url: "https://journal.uptimeinstitute.com/global-pues-are-they-going-anywhere/" },
  },
  {
    title: "Le rôle du Transformer",
    answer: "L'article « Attention Is All You Need » (2017) propose une architecture appelée Transformer, fondée sur des mécanismes d'attention plutôt que sur la récurrence ou les convolutions. Les auteurs soulignent notamment sa parallélisabilité pour les tâches de traduction étudiées.",
    keywords: ["transformer", "attention", "architecture", "2017", "neurips", "reseau", "parallele"],
    source: { name: "NeurIPS · Attention Is All You Need", url: "https://proceedings.neurips.cc/paper/7181-attention-is-all-you-need" },
  },
  {
    title: "Ce que désigne l'IA générative",
    answer: "L'IA générative désigne des systèmes capables de produire du contenu — par exemple du texte, des images, de l'audio ou du code — à partir de régularités apprises dans des données. Le résultat est une génération du modèle, pas une garantie que chaque élément soit exact ou vérifié.",
    keywords: ["generative", "generatif", "generer", "creation", "creer", "produire", "contenu", "texte", "image", "audio", "video", "definition", "fonctionne"],
    source: { name: "NIST · Generative AI Profile", url: "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf" },
  },
  {
    title: "Tokens et traitement du texte",
    answer: "Les modèles de langage ne traitent pas directement les phrases comme des mots entiers : un texte est découpé en tokens, qui peuvent correspondre à un mot, une partie de mot ou un caractère. La tokenisation influence la façon dont le modèle reçoit et génère le texte, ainsi que le comptage de son entrée et de sa sortie.",
    keywords: ["token", "tokens", "tokenisation", "tokenization", "mot", "mots", "texte", "decoupage", "langage", "compter", "limite", "contexte"],
    source: { name: "Google AI · tokens et tokenisation", url: "https://ai.google.dev/gemini-api/docs/tokens" },
  },
  {
    title: "Pourquoi un modèle peut produire une information fausse",
    answer: "Un modèle génératif peut produire une réponse plausible mais inexacte, parfois appelée hallucination ou confabulation. La fluidité d'une réponse ne prouve donc pas sa véracité : pour un fait important, il faut vérifier les affirmations et leurs sources.",
    keywords: ["hallucination", "hallucinations", "confabulation", "erreur", "faux", "fausse", "inexact", "fiabilite", "verite", "verifier", "verification", "plausible", "inventer", "invente", "reponse"],
    source: { name: "NIST · Generative AI Profile", url: "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf" },
  },
  {
    title: "Évaluer les risques d'un système d'IA générative",
    answer: "Le profil du NIST recommande d'intégrer la gestion des risques tout au long du cycle de vie : définir le contexte d'usage, mesurer et documenter les résultats, tester les limites, puis suivre le système après son déploiement. Une seule note ou démonstration ne suffit pas à établir qu'un système est fiable dans tous les contextes.",
    keywords: ["evaluation", "evaluer", "risque", "risques", "tester", "test", "mesurer", "deploiement", "suivi", "responsable", "nist", "fiabilite"],
    source: { name: "NIST · AI Risk Management Framework: Generative AI Profile", url: "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf" },
  },
];

const grid = document.querySelector("#topic-grid");
const searchForm = document.querySelector(".search-form");
const searchInput = document.querySelector("#search-input");
const resultsLabel = document.querySelector("#results-label");
const emptyState = document.querySelector("#empty-state");
const filterButtons = [...document.querySelectorAll(".filter-chip")];
let activeFilter = "all";

function renderTopics(queryValue = searchInput.value) {
  const locale = document.documentElement.lang || "fr";
  const query = queryValue.trim().toLocaleLowerCase(locale);
  const visibleTopics = topics.filter((topic) => {
    const matchesFilter = activeFilter === "all" || topic.filter === activeFilter;
    const searchableText = [
      topic.title,
      topic.description,
      topic.category,
      ...topic.tags,
      getLocalizedText(topic.title, locale),
      getLocalizedText(topic.description, locale),
      getLocalizedText(topic.category, locale),
      ...topic.tags.map((tag) => getLocalizedText(tag, locale)),
    ].join(" ").toLocaleLowerCase(locale);
    return matchesFilter && searchableText.includes(query);
  });

  grid.innerHTML = visibleTopics.map((topic) => `
    <a class="topic-card topic-card-${topic.color}" data-topic-id="${topic.id}" href="#${topic.target}" aria-label="Ouvrir le dossier : ${topic.title}">
      <div class="card-topline">
        <span class="card-number">${topic.number} <span>/ ${String(topics.length).padStart(2, "0")}</span></span>
        <span class="card-icon icon-${topic.color}" aria-hidden="true">${topic.icon}</span>
      </div>
      <p class="card-category">${topic.category}</p>
      <h3>${topic.title}</h3>
      <p class="card-description">${topic.description}</p>
      <div class="card-bottom">
        <div class="tag-list">${topic.tags.map((tag) => `<span class="topic-tag">${tag}</span>`).join("")}</div>
        <span class="card-link" aria-hidden="true">↗</span>
      </div>
    </a>
  `).join("");

  const count = String(visibleTopics.length).padStart(2, "0");
  const countLabel = getLocalizedText(visibleTopics.length > 1 ? "sujets" : "sujet", locale);
  resultsLabel.textContent = `${count} ${countLabel}`;
  emptyState.hidden = visibleTopics.length > 0;
  grid.hidden = visibleTopics.length === 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const isSelected = item === button;
      item.classList.toggle("is-selected", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
    });
    renderTopics();
  });
});

const assistantForm = document.querySelector("#assistant-form");
const assistantQuery = document.querySelector("#assistant-query");
const assistantResults = document.querySelector("#assistant-results");
const assistantVoiceStart = document.querySelector("#assistant-voice-start");
const assistantVoiceStop = document.querySelector("#assistant-voice-stop");
const assistantVoiceStopSpeaking = document.querySelector("#assistant-voice-stop-speaking");
const assistantVoiceInstallLocal = document.querySelector("#assistant-voice-install-local");
const assistantVoiceStatus = document.querySelector("#assistant-voice-status");
const suggestedQuestions = [...document.querySelectorAll("[data-assistant-prompt]")];
const backToTop = document.querySelector("#back-to-top");
const sourceRegister = document.querySelector("#source-register");
const sourceSearchInput = document.querySelector("#source-search-input");
const sourceCount = document.querySelector("#source-count");
const sourceReviewStatus = document.querySelector("#sources-review-status");
const sourceEmpty = document.querySelector("#source-empty");
const sourceFilterButtons = [...document.querySelectorAll("[data-source-filter]")];
let activeSourceFilter = "all";

const visualExperience = document.querySelector("#visual-experience");
const sceneChoices = [...document.querySelectorAll("[data-scene-choice]")];
const sceneTitle = document.querySelector("#scene-title");
const sceneDescription = document.querySelector("#scene-description");
const sceneLink = document.querySelector("#scene-link");
const sceneContextTitle = document.querySelector("#scene-context-title");
const sceneContextDetail = document.querySelector("#scene-context-detail");
const sceneStatLabel = document.querySelector("#scene-stat-label");
const sceneIndex = document.querySelector("#scene-index");
const sceneCanvas = document.querySelector(".scene-canvas");
const datacenterScene = document.querySelector("#datacenter-scene");
const datacenterStage = document.querySelector(".datacenter-stage");
const datacenterWorld = document.querySelector("#datacenter-world");
const dataCenterZones = [...document.querySelectorAll(".datacenter-hotspot[data-zone]")];
const cameraTurnButtons = [...document.querySelectorAll("[data-camera-turn]")];
const cameraResetButton = document.querySelector("[data-camera-reset]");
const toggleSceneViewButton = document.querySelector("#toggle-scene-view");
const robotZones = [...document.querySelectorAll(".robot-hotspot[data-robot-zone]")];
const actPlayer = document.querySelector(".act-player");
const tourStartButton = document.querySelector("[data-tour-start]");
const tourVoiceButton = document.querySelector("[data-tour-voice]");
const tourPauseButton = document.querySelector("[data-tour-pause]");
const tourPreviousButton = document.querySelector("[data-tour-previous]");
const tourNextButton = document.querySelector("[data-tour-next]");
const tourStopButton = document.querySelector("[data-tour-stop]");
const tourStatus = document.querySelector("[data-tour-status]");
const tourDossierLink = document.querySelector("[data-tour-dossier]");
const tourSteps = [...document.querySelectorAll("[data-tour-step]")];
const tourStepKicker = document.querySelector("#act-step-kicker");
const tourStepTitle = document.querySelector("#act-step-title");
const tourStepSummary = document.querySelector("#act-step-summary");
const tourFactValue = document.querySelector("#act-fact-value");
const tourFactNote = document.querySelector("#act-fact-note");
const tourNarrationText = document.querySelector("#act-narration-text");
const tourSource = document.querySelector("#act-source");
const sceneExplorer = document.querySelector(".scene-explorer");
const heroSection = document.querySelector(".hero");
const dataCenterZoneDetails = {
  compute: {
    title: "Le calcul",
    description: "Les serveurs hébergent les accélérateurs, la mémoire et le stockage utilisés par les services d'IA.",
    contextTitle: "SERVEURS",
    contextDetail: "Calcul · mémoire · stockage",
    stat: "LE COEUR DU CALCUL",
    sourceName: "OCDE · Infrastructure IA",
    sourceUrl: "https://www.oecd.org/en/publications/competition-in-artificial-intelligence-infrastructure_623d1874-en/full-report.html",
  },
  energy: {
    title: "L'alimentation électrique",
    description: "Le site dépend d'une puissance disponible, de systèmes de conversion et de solutions de secours adaptées.",
    contextTitle: "ÉNERGIE",
    contextDetail: "Réseau · conversion · secours",
    stat: "ALIMENTER LE CALCUL",
    sourceName: "AIE · Energy and AI",
    sourceUrl: "https://www.iea.org/reports/energy-and-ai",
  },
  cooling: {
    title: "Le refroidissement",
    description: "Évacuer la chaleur des équipements demande des choix techniques qui dépendent aussi du climat et des ressources locales.",
    contextTitle: "REFROIDISSEMENT",
    contextDetail: "Chaleur · air · eau",
    stat: "MAÎTRISER LA CHALEUR",
    sourceName: "AIE · Energy and AI",
    sourceUrl: "https://www.iea.org/reports/energy-and-ai",
  },
  network: {
    title: "Le réseau & le stockage",
    description: "Les réseaux et le stockage relient les machines, les données et les services aux utilisateurs.",
    contextTitle: "INTERCONNEXION",
    contextDetail: "Réseaux · données · échanges",
    stat: "RELIER LES SYSTÈMES",
    sourceName: "OCDE · Infrastructure IA",
    sourceUrl: "https://www.oecd.org/en/publications/competition-in-artificial-intelligence-infrastructure_623d1874-en/full-report.html",
  },
};
const robotZoneDetails = {
  perception: {
    title: "Percevoir le monde",
    description: "Caméras, lidar et autres capteurs transforment un environnement incomplet en mesures. Les algorithmes en tirent une représentation, toujours soumise à l'incertitude.",
    contextTitle: "PERCEPTION",
    contextDetail: "Capteurs · mesures · incertitude",
    stat: "OBSERVER AVANT D'AGIR",
    sourceName: "NIST · Perception des robots",
    sourceUrl: "https://www.nist.gov/programs-projects/perception-performance-robotic-systems",
  },
  control: {
    title: "Décider et contrôler",
    description: "Le système combine ses observations avec un objectif et des contraintes pour choisir une action. Une partie du contrôle peut rester déterministe : toute robotique n'est pas pilotée par un modèle génératif.",
    contextTitle: "DÉCISION & CONTRÔLE",
    contextDetail: "Objectif · planification · commande",
    stat: "TRADUIRE UN OBJECTIF",
    sourceName: "NIST · Robotique",
    sourceUrl: "https://www.nist.gov/programs-projects/robotics",
  },
  action: {
    title: "Agir dans le monde",
    description: "Les moteurs et actionneurs convertissent des commandes en mouvement : saisir, déplacer ou se réorienter. Le résultat dépend aussi des limites mécaniques et de la calibration.",
    contextTitle: "ACTION",
    contextDetail: "Commandes · moteurs · mouvement",
    stat: "TRANSFORMER LE SIGNAL",
    sourceName: "NIST · Robotique",
    sourceUrl: "https://www.nist.gov/programs-projects/robotics",
  },
  safety: {
    title: "Partager l'espace en sécurité",
    description: "La vitesse, les forces, les distances d'arrêt et la présence de personnes comptent dans le déploiement. La sécurité repose sur la conception et l'évaluation de tout le système, pas sur l'IA seule.",
    contextTitle: "SÉCURITÉ",
    contextDetail: "Personnes · limites · validation",
    stat: "SÉCURISER L'USAGE",
    sourceName: "OSHA · Sécurité robotique",
    sourceUrl: "https://www.osha.gov/robotics",
  },
};
const scenes = {
  infrastructure: {
    title: dataCenterZoneDetails.compute.title,
    description: dataCenterZoneDetails.compute.description,
    contextTitle: "INFRASTRUCTURES",
    contextDetail: "Énergie · calcul · réseau",
    stat: dataCenterZoneDetails.compute.stat,
    link: "#dossier-data-centres",
    sourceName: dataCenterZoneDetails.compute.sourceName,
    sourceUrl: dataCenterZoneDetails.compute.sourceUrl,
  },
  robotique: {
    ...robotZoneDetails.perception,
    link: "#explorer",
  },
  reseaux: {
    title: "Les réseaux",
    description: "Des modèles, des données et des machines reliés à l'échelle du monde.",
    contextTitle: "SYSTÈMES CONNECTÉS",
    contextDetail: "Données · modèles · usages",
    stat: "UN ÉCOSYSTÈME RELIÉ",
    link: "#explorer",
    sourceName: "OCDE · Infrastructure IA",
    sourceUrl: "https://www.oecd.org/en/publications/competition-in-artificial-intelligence-infrastructure_623d1874-en/full-report.html",
  },
};
const sceneOrder = Object.keys(scenes);
let cameraYaw = -36;

const guidedTourSteps = [
  {
    beat: "energy",
    zone: "energy",
    name: "Électricité",
    title: "Tout commence par le courant",
    summary: "Avant de produire une réponse, une IA a besoin de machines alimentées en électricité.",
    factValue: "≈ 415 TWh",
    factNote: "d'électricité consommés par les centres de données dans le monde en 2024 — pas par l'IA seule.",
    narration: "Une réponse d'intelligence artificielle paraît immatérielle. Pourtant, avant l'écran, il faut d'abord alimenter des machines. En 2024, les centres de données dans le monde ont consommé environ 415 térawattheures. Ce chiffre englobe tous les centres de données, pas seulement ceux dédiés à l'intelligence artificielle.",
    sourceName: "AIE · Energy and AI",
    sourceUrl: "https://www.iea.org/reports/energy-and-ai",
  },
  {
    beat: "compute",
    zone: "compute",
    name: "Machines",
    title: "Des puces calculent dans des serveurs",
    summary: "Les serveurs rassemblent des puces spécialisées, de la mémoire et du stockage pour exécuter les modèles.",
    factValue: "Puces · mémoire · stockage",
    factNote: "Les composants travaillent ensemble ; aucun ne suffit à lui seul à faire fonctionner un service d'IA.",
    narration: "L'électricité arrive dans un centre de données. À l'intérieur, des serveurs regroupent les composants informatiques. Des puces spécialisées effectuent les calculs ; la mémoire et le stockage gardent les données nécessaires au service.",
    sourceName: "OCDE · Infrastructure IA",
    sourceUrl: "https://www.oecd.org/en/publications/competition-in-artificial-intelligence-infrastructure_623d1874-en/full-report.html",
  },
  {
    beat: "heat",
    zone: "cooling",
    name: "Chaleur",
    title: "Le calcul produit aussi de la chaleur",
    summary: "Alimenter, refroidir et relier les machines fait partie du fonctionnement d'un centre de données.",
    factValue: "Énergie → calcul → chaleur",
    factNote: "L'emplacement, le climat et les choix de refroidissement influencent les besoins du site.",
    narration: "Quand les puces calculent, elles consomment de l'électricité et dégagent de la chaleur. Le centre doit donc aussi évacuer cette chaleur et relier ses machines aux réseaux. L'énergie, le refroidissement et la connectivité font partie de l'infrastructure de l'IA.",
    sourceName: "AIE · Energy and AI",
    sourceUrl: "https://www.iea.org/reports/energy-and-ai",
  },
];
let tourIndex = 0;
let tourState = "ready";
let tourVoiceEnabled = true;
let tourUtterance = null;
let tourTimer = null;
let tourDeadline = 0;
let tourRemainingMs = 0;
let tourWaitingForAdvance = false;
let tourStatusTemplate = "";
let tourStatusValues = {};
let tourStatusRenderedText = "";
const tourMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeSceneDetails = null;

function renderSceneDetails(details) {
  activeSceneDetails = details;
  sceneTitle.textContent = details.title;
  sceneDescription.textContent = details.description;
  sceneContextTitle.textContent = details.contextTitle;
  sceneContextDetail.textContent = details.contextDetail;
  sceneStatLabel.textContent = details.stat;
  sceneSource.textContent = formatLocalizedText("Source : {name} ↗", { name: details.sourceName });
  sceneSource.href = details.sourceUrl;
}

function setCameraYaw(nextYaw) {
  cameraYaw = ((nextYaw + 180) % 360 + 360) % 360 - 180;
  datacenterWorld.style.setProperty("--camera-yaw", `${cameraYaw}deg`);
}

const sceneSource = document.querySelector("#scene-source");

function selectDataCenterZone(button) {
  const details = dataCenterZoneDetails[button.dataset.zone];
  if (!details) return;
  dataCenterZones.forEach((zone) => {
    const isSelected = zone === button;
    zone.classList.toggle("is-active", isSelected);
    zone.setAttribute("aria-pressed", String(isSelected));
  });
  datacenterWorld.dataset.zone = button.dataset.zone;
  renderSceneDetails(details);
}

function selectRobotZone(button) {
  const details = robotZoneDetails[button.dataset.robotZone];
  if (!details) return;
  robotZones.forEach((zone) => {
    const isSelected = zone === button;
    zone.classList.toggle("is-active", isSelected);
    zone.setAttribute("aria-pressed", String(isSelected));
  });
  visualExperience.dataset.robotZone = button.dataset.robotZone;
  renderSceneDetails(details);
}

dataCenterZones.forEach((button) => {
  button.addEventListener("click", () => selectDataCenterZone(button));
});

robotZones.forEach((button) => {
  button.addEventListener("click", () => selectRobotZone(button));
});

cameraTurnButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setCameraYaw(cameraYaw + Number(button.dataset.cameraTurn) * 22);
  });
});

cameraResetButton.addEventListener("click", () => setCameraYaw(-36));

toggleSceneViewButton.addEventListener("click", () => {
  const showIllustration = sceneCanvas.dataset.illustrated !== "true";
  datacenterStage.hidden = showIllustration;
  datacenterStage.inert = showIllustration;
  datacenterStage.setAttribute("aria-hidden", String(showIllustration));
  sceneCanvas.dataset.illustrated = String(showIllustration);
  toggleSceneViewButton.textContent = showIllustration ? "Vue 3D" : "Vue illustrée";
  toggleSceneViewButton.setAttribute("aria-label", showIllustration ? "Revenir à la vue 3D" : "Basculer vers la vue illustrée");
});

function clearTourTimer() {
  if (tourTimer !== null) {
    window.clearTimeout(tourTimer);
    tourTimer = null;
  }
}

const speechLocales = {
  fr: "fr-FR",
  en: "en-US",
  es: "es-ES",
  nl: "nl-NL",
  de: "de-DE",
  "zh-CN": "zh-CN",
  pt: "pt-PT",
  ar: "ar-SA",
  hi: "hi-IN",
  ja: "ja-JP",
  ru: "ru-RU",
  it: "it-IT",
};

const speechVoicePreferenceKey = "iaevolution:speech-voice";
let speechVoicesPromise;
let speechVoiceRefreshRequest = 0;

function getSpeechLanguagePrefix(locale) {
  const requestedLocale = speechLocales[locale] || locale || speechLocales.fr;
  return requestedLocale.toLocaleLowerCase().split("-")[0];
}

function getSpeechVoiceId(voice) {
  return `${voice.voiceURI}\u0000${voice.lang}\u0000${voice.name}`;
}

async function getAvailableSpeechVoices() {
  const synthesis = window.speechSynthesis;
  if (!synthesis) return [];
  const voices = synthesis.getVoices();
  if (voices.length > 0) return voices;
  if (!speechVoicesPromise) {
    speechVoicesPromise = new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        synthesis.removeEventListener("voiceschanged", handleVoicesChanged);
        resolve(synthesis.getVoices());
      };
      const handleVoicesChanged = () => finish();
      const timeout = window.setTimeout(finish, 1500);
      synthesis.addEventListener("voiceschanged", handleVoicesChanged, { once: true });
    }).finally(() => {
      speechVoicesPromise = undefined;
    });
  }
  return speechVoicesPromise;
}

async function updateSpeechVoiceSelectors() {
  const selectors = [...document.querySelectorAll("[data-speech-voice]")];
  if (selectors.length === 0) return;
  const refreshRequest = ++speechVoiceRefreshRequest;
  const locale = document.documentElement.lang || "fr";
  const languagePrefix = getSpeechLanguagePrefix(locale);
  const voices = await getAvailableSpeechVoices();
  if (refreshRequest !== speechVoiceRefreshRequest) return;

  const localVoices = voices
    .filter((voice) => voice.localService && voice.lang.toLocaleLowerCase().startsWith(languagePrefix))
    .sort((left, right) => left.name.localeCompare(right.name))
    .filter((voice, index, available) => available.findIndex((candidate) => (
      candidate.name === voice.name && candidate.lang === voice.lang
    )) === index);
  const savedVoiceId = localStorage.getItem(speechVoicePreferenceKey) || "";
  const selectedVoiceId = localVoices.some((voice) => getSpeechVoiceId(voice) === savedVoiceId)
    ? savedVoiceId
    : "";

  selectors.forEach((selector) => {
    selector.replaceChildren();
    const automaticOption = document.createElement("option");
    automaticOption.value = "";
    automaticOption.textContent = getLocalizedText("Automatique (recommandé)");
    selector.append(automaticOption);

    localVoices.forEach((voice) => {
      const option = document.createElement("option");
      option.value = getSpeechVoiceId(voice);
      option.textContent = `${voice.name} (${voice.lang})`;
      selector.append(option);
    });
    selector.value = selectedVoiceId;
    selector.disabled = localVoices.length === 0;
  });
}

document.querySelectorAll("[data-speech-voice]").forEach((selector) => {
  selector.addEventListener("change", () => {
    if (selector.value) localStorage.setItem(speechVoicePreferenceKey, selector.value);
    else localStorage.removeItem(speechVoicePreferenceKey);
    document.querySelectorAll("[data-speech-voice]").forEach((otherSelector) => {
      otherSelector.value = selector.value;
    });
  });
});

window.speechSynthesis?.addEventListener("voiceschanged", updateSpeechVoiceSelectors);
document.addEventListener("iaevolution:languagechange", updateSpeechVoiceSelectors);
updateSpeechVoiceSelectors();

async function getPreferredSpeechVoice(locale) {
  if (!window.speechSynthesis) return undefined;
  const requestedLocale = speechLocales[locale] || locale || speechLocales.fr;
  const languagePrefix = getSpeechLanguagePrefix(locale);
  const availableVoices = await getAvailableSpeechVoices();
  const candidates = availableVoices.filter((voice) => voice.localService
    && voice.lang.toLocaleLowerCase().startsWith(languagePrefix));
  const selectedVoiceId = localStorage.getItem(speechVoicePreferenceKey);
  const selectedVoice = candidates.find((voice) => getSpeechVoiceId(voice) === selectedVoiceId);
  if (selectedVoice) return selectedVoice;
  const qualityMarkers = ["natural", "neural", "premium", "enhanced", "high quality"];
  const compactMarkers = ["compact", "basic", "legacy"];

  return candidates.sort((left, right) => {
    const score = (voice) => {
      const details = `${voice.name} ${voice.voiceURI}`.toLocaleLowerCase();
      const qualityScore = qualityMarkers.reduce((total, marker) => total + (details.includes(marker) ? 2 : 0), 0);
      const compactPenalty = compactMarkers.reduce((total, marker) => total + (details.includes(marker) ? 2 : 0), 0);
      const exactLocaleBonus = voice.lang.toLocaleLowerCase() === requestedLocale.toLocaleLowerCase() ? 1 : 0;
      return qualityScore + exactLocaleBonus + Number(voice.default) - compactPenalty;
    };
    return score(right) - score(left);
  })[0];
}

let journeySpeechToken = 0;

function cancelJourneySpeech() {
  journeySpeechToken += 1;
  window.speechSynthesis?.cancel();
}

async function speakJourney(text, onEnd) {
  const token = ++journeySpeechToken;
  window.speechSynthesis?.cancel();
  const done = (spoken) => {
    if (token === journeySpeechToken) onEnd(spoken);
  };
  if (!window.speechSynthesis || !("SpeechSynthesisUtterance" in window)) return done(false);
  const locale = document.documentElement.lang || "fr";
  try {
  const sources = await Promise.all(text.map((part) => translateToFrench(part)));
  const parts = await Promise.all(sources.map((part) => translateText(part, locale)));
  const translated = parts.some((part, index) => part !== sources[index]);
  const narration = parts.map((part) => part.replace(/[.!?…]*$/, "")).join(". ") + ".";
  const narrationLocale = translated || locale === "fr" ? locale : "fr";
  const voice = await getPreferredSpeechVoice(narrationLocale);
  if (token !== journeySpeechToken) return undefined;
  if (!voice) return done(false);
  const utterance = new SpeechSynthesisUtterance(translated || locale === "fr" ? narration : sources.join(". ") + ".");
  utterance.lang = narrationLocale;
  utterance.voice = voice;
  utterance.onend = () => done(true);
  utterance.onerror = () => done(false);
  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    done(false);
  }
  } catch {
    done(false);
  }
  return undefined;
}

function cancelTourSpeech() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  tourUtterance = null;
}

function renderTourStepText(step) {
  tourStepKicker.textContent = formatLocalizedText(
    "ÉTAPE {current} / {total} · {name}",
    { current: tourIndex + 1, total: guidedTourSteps.length, name: step.name },
  );
  tourStepTitle.textContent = step.title;
  tourStepSummary.textContent = step.summary;
  tourFactValue.textContent = step.factValue;
  tourFactNote.textContent = step.factNote;
  tourNarrationText.textContent = formatLocalizedText("« {narration} »", { narration: step.narration });
  tourSource.textContent = formatLocalizedText("Source : {name} ↗", { name: step.sourceName });
  tourSource.href = step.sourceUrl;
}

function setTourStatus(template, values = {}) {
  tourStatusTemplate = template;
  tourStatusValues = values;
  tourStatus.textContent = formatLocalizedText(template, values);
  tourStatusRenderedText = tourStatus.textContent;
}

function setTourState(nextState) {
  tourState = nextState;
  actPlayer.dataset.tourState = nextState;
  visualExperience.dataset.tourState = nextState;
  tourStartButton.hidden = nextState === "playing" || nextState === "paused";
  tourPauseButton.hidden = nextState !== "playing" && nextState !== "paused";
  tourPreviousButton.hidden = nextState !== "playing" && nextState !== "paused";
  tourNextButton.hidden = nextState !== "playing" && nextState !== "paused";
  tourStopButton.hidden = nextState !== "playing" && nextState !== "paused";
  tourDossierLink.hidden = nextState !== "complete";
  tourPauseButton.textContent = nextState === "paused" ? "Reprendre" : "Pause";
  tourStartButton.childNodes[0].textContent = nextState === "complete" ? "Revoir l’acte " : "Lancer la visite ";
  tourStartButton.querySelector("span").textContent = nextState === "complete" ? "↻" : "▶";
  if (nextState === "complete") {
    clearTourTimer();
    cancelTourSpeech();
  }
}

function setTourStep(index, { speak = tourState === "playing" } = {}) {
  tourIndex = Math.max(0, Math.min(index, guidedTourSteps.length - 1));
  tourWaitingForAdvance = false;
  const step = guidedTourSteps[tourIndex];
  renderTourStepText(step);
  visualExperience.dataset.storyBeat = step.beat;
  datacenterWorld.dataset.zone = step.zone;
  tourSteps.forEach((button, buttonIndex) => {
    if (buttonIndex === tourIndex) {
      button.classList.add("is-current");
      button.setAttribute("aria-current", "step");
    } else {
      button.classList.remove("is-current");
      button.removeAttribute("aria-current");
    }
  });
  tourPreviousButton.disabled = tourIndex === 0;
  tourNextButton.disabled = false;
  tourNextButton.setAttribute("aria-label", tourIndex === guidedTourSteps.length - 1 ? "Terminer l'acte" : "Passer à l'étape suivante");
  if (tourState === "paused") {
    clearTourTimer();
    cancelTourSpeech();
  } else if (speak) {
    speakTourStep();
  }
}

function scheduleTourAdvance(delay) {
  clearTourTimer();
  tourWaitingForAdvance = true;
  tourRemainingMs = delay;
  tourDeadline = Date.now() + delay;
  if (tourMotionPreference.matches || tourState !== "playing") return;
  tourTimer = window.setTimeout(() => {
    tourTimer = null;
    advanceTour();
  }, delay);
}

function finishTourStepWithoutVoice() {
  const estimatedReadTime = Math.max(9000, guidedTourSteps[tourIndex].narration.split(/\s+/).length * 390);
  if (tourMotionPreference.matches) {
    tourStatus.textContent = "Narration indisponible · utilisez les flèches pour avancer à votre rythme.";
    return;
  }
  scheduleTourAdvance(estimatedReadTime);
}

async function speakTourStep() {
  clearTourTimer();
  cancelTourSpeech();
  tourWaitingForAdvance = false;
  const step = guidedTourSteps[tourIndex];
  if (!tourVoiceEnabled || !window.speechSynthesis || !("SpeechSynthesisUtterance" in window)) {
    finishTourStepWithoutVoice();
    return;
  }

  const locale = document.documentElement.lang || "fr";
  let narration = step.narration;
  let narrationLocale = locale;
  narration = await translateText(step.narration, locale);
  if (narration === step.narration) narrationLocale = "fr";
  if (!tourVoiceEnabled || tourState !== "playing" || guidedTourSteps[tourIndex] !== step) return;
  const utterance = new SpeechSynthesisUtterance(narration);
  utterance.lang = narrationLocale;
  utterance.rate = 1;
  const languageVoice = await getPreferredSpeechVoice(narrationLocale);
  if (!tourVoiceEnabled || tourState !== "playing" || guidedTourSteps[tourIndex] !== step) return;
  if (!languageVoice) {
    tourStatus.textContent = "Aucune voix locale compatible · la visite continue avec le texte à l'écran.";
    finishTourStepWithoutVoice();
    return;
  }
  utterance.voice = languageVoice;
  tourUtterance = utterance;
  utterance.onend = () => {
    if (tourUtterance !== utterance || tourState !== "playing") return;
    tourUtterance = null;
    tourWaitingForAdvance = true;
    if (tourMotionPreference.matches) {
      tourStatus.textContent = "Étape terminée · avancez quand vous le souhaitez.";
      return;
    }
    scheduleTourAdvance(3500);
  };
  utterance.onerror = () => {
    if (tourUtterance !== utterance || tourState !== "playing") return;
    tourUtterance = null;
    tourStatus.textContent = "Voix indisponible · la visite continue avec le texte à l'écran.";
    finishTourStepWithoutVoice();
  };
  tourStatus.textContent = "Écoutez la narration · vous pouvez mettre la visite en pause.";
  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    tourUtterance = null;
    tourStatus.textContent = "Voix indisponible · la visite continue avec le texte à l'écran.";
    finishTourStepWithoutVoice();
  }
}

function advanceTour() {
  if (tourState === "paused") {
    if (tourIndex === guidedTourSteps.length - 1) {
      setTourState("complete");
      tourStatus.textContent = "Fin de l'acte 1 · vous pouvez revoir le parcours ou explorer le dossier détaillé.";
      return;
    }
    setTourStep(tourIndex + 1, { speak: false });
    setTourStatus(
      "En pause · étape {current} sélectionnée. Reprenez ou avancez à votre rythme.",
      { current: tourIndex + 1 },
    );
    return;
  }
  if (tourState !== "playing") return;
  if (tourIndex === guidedTourSteps.length - 1) {
    clearTourTimer();
    cancelTourSpeech();
    setTourState("complete");
    tourStatus.textContent = "Fin de l'acte 1 · vous pouvez revoir le parcours ou explorer le dossier détaillé.";
    return;
  }
  setTourStep(tourIndex + 1);
}

tourSteps.forEach((button) => {
  button.addEventListener("click", () => {
    if (tourState === "complete") setTourState("ready");
    setTourStep(Number(button.dataset.tourStep));
    if (tourState !== "playing" && tourState !== "paused") {
      setTourStatus(
        "Étape {current} sélectionnée · lancez la visite pour écouter la narration.",
        { current: tourIndex + 1 },
      );
    }
  });
});

tourStartButton.addEventListener("click", () => {
  if (tourState === "paused") {
    tourPauseButton.click();
    return;
  }
  if (tourState === "complete") setTourStep(0, { speak: false });
  setTourState("playing");
  tourStatus.textContent = "La visite commence · la narration peut être mise en pause.";
  speakTourStep();
});

tourVoiceButton.addEventListener("click", () => {
  tourVoiceEnabled = !tourVoiceEnabled;
  tourVoiceButton.setAttribute("aria-pressed", String(tourVoiceEnabled));
  tourVoiceButton.classList.toggle("is-enabled", tourVoiceEnabled);
  tourVoiceButton.textContent = tourVoiceEnabled ? "Voix activée" : "Voix désactivée";
  if (tourState === "ready" || tourState === "complete") {
    tourStatus.textContent = tourVoiceEnabled
      ? "Voix activée · la narration démarre lorsque vous lancez la visite."
      : "Voix désactivée · le texte affiché guide la visite.";
  }
  if (tourState === "playing") {
    if (tourVoiceEnabled) {
      speakTourStep();
    } else {
      cancelTourSpeech();
      tourStatus.textContent = "Voix désactivée · le texte reste affiché et la visite continue.";
      finishTourStepWithoutVoice();
    }
  } else if (tourState === "paused") {
    if (tourVoiceEnabled) {
      tourWaitingForAdvance = false;
    } else {
      cancelTourSpeech();
      tourWaitingForAdvance = true;
      tourRemainingMs = 9000;
    }
  }
});

tourPauseButton.addEventListener("click", () => {
  if (tourState === "playing") {
    tourRemainingMs = Math.max(0, tourDeadline - Date.now());
    clearTourTimer();
    if (tourUtterance && window.speechSynthesis) window.speechSynthesis.pause();
    setTourState("paused");
    tourStatus.textContent = "Visite en pause · reprenez ou avancez manuellement.";
  } else if (tourState === "paused") {
    setTourState("playing");
    if (tourUtterance && window.speechSynthesis) {
      window.speechSynthesis.resume();
      tourStatus.textContent = "La narration reprend.";
    } else if (tourWaitingForAdvance) {
      if (!tourMotionPreference.matches) scheduleTourAdvance(tourRemainingMs || 1000);
      tourStatus.textContent = tourMotionPreference.matches
        ? "La narration est terminée · avancez avec la flèche quand vous le souhaitez."
        : "La visite reprend · utilisez pause à tout moment.";
    } else {
      speakTourStep();
    }
  }
});

tourPreviousButton.addEventListener("click", () => {
  if (tourIndex === 0) return;
  if (tourState === "complete") setTourState("ready");
  setTourStep(tourIndex - 1);
});

tourNextButton.addEventListener("click", advanceTour);

tourStopButton.addEventListener("click", () => {
  clearTourTimer();
  cancelTourSpeech();
  setTourState("ready");
  tourStatus.textContent = "Visite arrêtée · relancez-la quand vous le souhaitez.";
});

sceneExplorer.addEventListener("toggle", () => {
  const isOpen = sceneExplorer.open;
  heroSection.dataset.exploration = isOpen ? "open" : "closed";
  datacenterStage.inert = !isOpen;
  datacenterStage.setAttribute("aria-hidden", String(!isOpen));
  dataCenterZones.forEach((button) => {
    button.tabIndex = isOpen ? 0 : -1;
  });
  cameraTurnButtons.forEach((button) => {
    button.tabIndex = isOpen ? 0 : -1;
  });
  cameraResetButton.tabIndex = isOpen ? 0 : -1;
  toggleSceneViewButton.tabIndex = isOpen ? 0 : -1;
});

tourMotionPreference.addEventListener("change", () => {
  if (tourState !== "playing") return;
  if (tourMotionPreference.matches) {
    tourRemainingMs = Math.max(0, tourDeadline - Date.now());
    clearTourTimer();
    tourStatus.textContent = "Réduction des animations activée · la narration continue, avancez entre les étapes avec les flèches.";
  } else if (tourWaitingForAdvance) {
    scheduleTourAdvance(tourRemainingMs || 1000);
  }
});

let dragStart = null;
datacenterStage.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  dragStart = { x: event.clientX, yaw: cameraYaw, pointerId: event.pointerId };
  datacenterStage.setPointerCapture(event.pointerId);
});

datacenterStage.addEventListener("pointermove", (event) => {
  if (!dragStart || dragStart.pointerId !== event.pointerId) return;
  setCameraYaw(dragStart.yaw + (event.clientX - dragStart.x) * 0.55);
});

function finishSceneDrag(event) {
  if (dragStart?.pointerId === event.pointerId) dragStart = null;
}
datacenterStage.addEventListener("pointerup", finishSceneDrag);
datacenterStage.addEventListener("pointercancel", finishSceneDrag);

datacenterStage.addEventListener("keydown", (event) => {
  if (event.target.closest("button")) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    setCameraYaw(cameraYaw + (event.key === "ArrowLeft" ? -22 : 22));
  } else if (event.key === "Home") {
    event.preventDefault();
    setCameraYaw(-36);
  }
});

sceneChoices.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedScene = button.dataset.sceneChoice;
    const scene = scenes[selectedScene];
    if (!scene) return;

    visualExperience.dataset.activeScene = selectedScene;
    const showDataCenter = selectedScene === "infrastructure";
    const showRobot = selectedScene === "robotique";
    const showIllustration = sceneCanvas.dataset.illustrated === "true";
    datacenterScene.hidden = !showDataCenter;
    datacenterScene.inert = !showDataCenter;
    datacenterScene.setAttribute("aria-hidden", String(!showDataCenter));
    datacenterStage.hidden = !showDataCenter || showIllustration;
    datacenterStage.inert = !showDataCenter || showIllustration;
    datacenterStage.setAttribute("aria-hidden", String(!showDataCenter || showIllustration));
    sceneSource.hidden = !showDataCenter && !showRobot;
    sceneChoices.forEach((choice) => {
      const isSelected = choice === button;
      choice.classList.toggle("is-active", isSelected);
      choice.setAttribute("aria-pressed", String(isSelected));
    });
    if (showDataCenter) {
      selectDataCenterZone(dataCenterZones.find((zone) => zone.dataset.zone === "compute"));
    } else if (showRobot) {
      selectRobotZone(robotZones.find((zone) => zone.dataset.robotZone === "perception"));
    } else {
      renderSceneDetails(scene);
    }
    sceneLink.href = scene.link;
    sceneIndex.textContent = `${String(sceneOrder.indexOf(selectedScene) + 1).padStart(2, "0")} / ${String(sceneOrder.length).padStart(2, "0")}`;
  });
});

const assistantStopWords = new Set([
  "avec", "dans", "des", "elle", "elles", "est", "et", "la", "le", "les",
  "leur", "leurs", "mais", "mon", "ou", "pour", "pourquoi", "que", "quel",
  "quelle", "quels", "quelles", "qui", "sont", "sur", "un", "une", "entre",
  "combien", "comment", "du", "au", "aux", "en", "ce", "ces", "fait",
]);
const assistantGenericTerms = new Set(["centre", "donnee", "modele"]);

function normalizeText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
}

let sourceSearchFrenchQuery = "";

function renderSourceCatalog(queryValue = sourceSearchFrenchQuery) {
  const query = normalizeText(queryValue.trim());
  const unreviewedCount = sourceCatalog.filter((source) => !source.lastReviewedAt).length;
  sourceReviewStatus.textContent = formatLocalizedText(
    "{count} fiches sans revue datée",
    { count: String(unreviewedCount).padStart(2, "0") },
  );
  const visibleSources = sourceCatalog.filter((source) => {
    const matchesFilter = activeSourceFilter === "all" || source.family === activeSourceFilter;
    const searchableText = normalizeText([
      source.name,
      source.domain,
      source.publisherType,
      source.description,
      source.reviewCadence,
      source.linkLabel,
      source.topics.join(" "),
    ].join(" "));
    return matchesFilter && searchableText.includes(query);
  });

  sourceRegister.replaceChildren();
  visibleSources.forEach((source) => {
    const card = document.createElement("article");
    card.className = "source-card";

    const metadata = document.createElement("div");
    metadata.className = "source-card-meta";
    const domain = document.createElement("span");
    domain.textContent = source.domain;
    const publisherType = document.createElement("span");
    publisherType.textContent = source.publisherType;
    metadata.append(domain, publisherType);

    const title = document.createElement("h3");
    title.textContent = source.name;

    const description = document.createElement("p");
    description.textContent = source.description;

    const topics = document.createElement("ul");
    topics.className = "source-topics";
    topics.setAttribute("aria-label", "Thèmes couverts");
    source.topics.forEach((topic) => {
      const topicTag = document.createElement("li");
      topicTag.textContent = topic;
      topics.append(topicTag);
    });

    const footer = document.createElement("div");
    footer.className = "source-card-footer";
    const schedule = document.createElement("span");
    schedule.textContent = formatLocalizedText(
      "Relecture proposée : {cadence}",
      { cadence: source.reviewCadence },
    );
    const lastReviewed = document.createElement("span");
    if (source.lastReviewedAt) {
      const reviewedDate = new Date(`${source.lastReviewedAt}T00:00:00`);
      lastReviewed.textContent = formatLocalizedText(
        "Dernière revue éditoriale : {date}",
        { date: reviewedDate.toLocaleDateString(document.documentElement.lang) },
      );
    } else {
      lastReviewed.textContent = "Dernière revue éditoriale : non renseignée";
    }
    lastReviewed.className = source.lastReviewedAt ? "source-review-date" : "source-review-date is-unreviewed";

    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.append(document.createTextNode(source.linkLabel));
    const externalIcon = document.createElement("span");
    externalIcon.setAttribute("aria-hidden", "true");
    externalIcon.textContent = "↗";
    link.append(externalIcon);

    footer.append(schedule, lastReviewed, link);
    card.append(metadata, title, description, topics, footer);
    sourceRegister.append(card);
  });

  const count = String(visibleSources.length).padStart(2, "0");
  sourceCount.textContent = formatLocalizedText(
    visibleSources.length > 1 || visibleSources.length === 0 ? "{count} sources" : "{count} source",
    { count },
  );
  sourceEmpty.hidden = visibleSources.length > 0;
  sourceRegister.hidden = visibleSources.length === 0;
}

function createCitationLink(source) {
  const link = document.createElement("a");
  link.href = source.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = `${getLocalizedText("Lire la source : ").trimEnd()} ${source.name} ↗`;
  return link;
}

let currentAssistantQuestion = "";

function renderAssistantResults(question) {
  const queryTerms = [...new Set(
    normalizeText(question)
      .split(/[^a-z0-9]+/)
      .filter((term) => term.length >= 3
        && !assistantStopWords.has(term)
        && !assistantGenericTerms.has(term.replace(/s$/, ""))),
  )];

  assistantResults.replaceChildren();
  const heading = document.createElement("p");
  heading.className = "assistant-results-heading";
  heading.textContent = "REPÈRES RETROUVÉS DANS LE CORPUS";
  assistantResults.append(heading);

  const matches = assistantKnowledge
    .map((item) => {
      const matchedTerms = queryTerms.filter((term) => item.keywords.some((keyword) => {
        const normalizedKeyword = normalizeText(keyword);
        return normalizedKeyword === term
          || (term.length >= 4 && normalizedKeyword.startsWith(term))
          || (normalizedKeyword.length >= 4 && term.startsWith(normalizedKeyword));
      }));
      return { item, score: matchedTerms.length };
    })
    .filter((match) => match.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 3);

  if (matches.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "assistant-empty";
    emptyMessage.textContent = getLocalizedText("Je n'ai pas trouvé de réponse dans les sources actuellement indexées. Essaie une question sur l'énergie, les régions, le cloud, le PUE, l'IA générative, les tokens ou la fiabilité des modèles.");
    assistantResults.append(emptyMessage);
    return matches;
  }

  const answerList = document.createElement("div");
  answerList.className = "assistant-answer-list";

  matches.forEach(({ item }) => {
    const card = document.createElement("article");
    card.className = "assistant-answer";

    const localizedAnswer = getSuggestedAnswer(item.title, document.documentElement.lang || "fr");
    const title = document.createElement("h3");
    title.textContent = localizedAnswer?.title ?? getLocalizedText(item.title);

    const answer = document.createElement("p");
    answer.textContent = localizedAnswer?.answer ?? getLocalizedText(item.answer);

    const citation = document.createElement("div");
    citation.className = "assistant-citation";
    citation.append(createCitationLink(item.source));

    card.append(title, answer, citation);
    answerList.append(card);
  });

  assistantResults.append(answerList);
  return matches;
}

let assistantRequest = 0;
let voiceRecognition;
let activeAssistantUtterance;
let intentionalVoiceStop = false;

function setAssistantVoiceStatus(message) {
  assistantVoiceStatus.textContent = message;
}

let assistantSpeechRequest = 0;

function cleanSpokenText(text) {
  return text.replace(/\[([^\]]+)\]\(https:[^\s)]*\)/g, "$1").replace(/\[\d+\]/g, "").replace(/[*#_`]/g, "").slice(0, 3000);
}

function estimateReadingSeconds(text) {
  const words = cleanSpokenText(text).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round((words / 165) * 60));
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes ? `${minutes} min ${String(rest).padStart(2, "0")} s` : `${rest} s`;
}

async function speakAssistantResults(matches, overrideText = "", progress = null) {
  if (!window.speechSynthesis || !("SpeechSynthesisUtterance" in window)) {
    setAssistantVoiceStatus(getLocalizedText("La lecture vocale n'est pas disponible sur ce navigateur."));
    return;
  }

  const speechRequest = ++assistantSpeechRequest;
  activeAssistantUtterance = null;
  assistantVoiceStopSpeaking.hidden = true;
  window.speechSynthesis.cancel();
  const spokenText = overrideText
    ? cleanSpokenText(overrideText)
    : matches.length === 0
    ? assistantResults.querySelector(".assistant-empty")?.textContent ?? ""
    : matches
      .slice(0, 2)
      .map(({ item }) => {
        const locale = document.documentElement.lang || "fr";
        const localizedAnswer = getSuggestedAnswer(item.title, locale);
        const sourceLabel = getLocalizedText("Lire la source : ").trimEnd();
        return `${localizedAnswer?.title ?? getLocalizedText(item.title)}. ${localizedAnswer?.answer ?? getLocalizedText(item.answer)} ${sourceLabel} ${item.source.name}.`;
      })
      .join(" ")
      .slice(0, 2200);
  const utterance = new SpeechSynthesisUtterance(spokenText);
  const language = document.documentElement.lang || "fr";
  utterance.lang = speechLocales[language] || "fr-FR";
  const voice = await getPreferredSpeechVoice(language);
  if (speechRequest !== assistantSpeechRequest) return;
  if (!voice) {
    setAssistantVoiceStatus(getLocalizedText("Aucune voix locale compatible avec cette langue n'est disponible sur l'appareil."));
    return;
  }
  utterance.voice = voice;
  activeAssistantUtterance = utterance;
  let fallbackTimer = null;
  let boundarySeen = false;
  const stopProgress = (finished) => {
    clearInterval(fallbackTimer);
    if (finished) progress?.update(1);
  };
  if (progress) {
    progress.update(0);
    utterance.onboundary = (event) => {
      boundarySeen = true;
      progress.update(Math.min(1, event.charIndex / spokenText.length));
    };
    const startedAt = Date.now();
    const total = estimateReadingSeconds(spokenText) * 1000;
    fallbackTimer = setInterval(() => {
      if (!boundarySeen) progress.update(Math.min(0.97, (Date.now() - startedAt) / total));
    }, 300);
  }
  utterance.onend = () => {
    stopProgress(true);
    if (activeAssistantUtterance !== utterance) return;
    activeAssistantUtterance = null;
    assistantVoiceStopSpeaking.hidden = true;
    setAssistantVoiceStatus(getLocalizedText("Lecture vocale terminée."));
  };
  utterance.onerror = () => {
    stopProgress(false);
    if (activeAssistantUtterance !== utterance) return;
    activeAssistantUtterance = null;
    assistantVoiceStopSpeaking.hidden = true;
    setAssistantVoiceStatus(getLocalizedText("La lecture vocale a échoué."));
  };
  assistantVoiceStopSpeaking.hidden = false;
  setAssistantVoiceStatus(getLocalizedText("Lecture de la réponse à voix haute."));
  window.speechSynthesis.speak(utterance);
}

document.querySelector("#assistant-model")?.append(...ASSISTANT_MODELS.map(({ id, label }) => new Option(label, id)));

function describeModel(modelId) {
  const known = ASSISTANT_MODELS.find((entry) => modelId.startsWith(entry.id));
  const provider = known?.provider ?? modelId.split("/")[0];
  return {
    provider,
    profile: known?.description ?? getLocalizedText("Modèle de langage généraliste sélectionné automatiquement parmi les modèles disponibles."),
  };
}

const HISTORY_KEY = "iaevolution-question-history";
const MAX_QUESTION_HISTORY = 10;
const historyPanel = document.querySelector("#assistant-history");
const historyList = document.querySelector("#assistant-history-list");

function readQuestionHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((entry) => typeof entry === "string").slice(0, MAX_QUESTION_HISTORY) : [];
  } catch {
    return [];
  }
}

function writeQuestionHistory(entries) {
  try {
    if (entries.length) localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
    else localStorage.removeItem(HISTORY_KEY);
  } catch {
    // stockage indisponible : l'historique est simplement ignoré
  }
}

function renderQuestionHistory() {
  if (!historyPanel || !historyList) return;
  const entries = readQuestionHistory();
  historyPanel.hidden = entries.length === 0;
  historyList.replaceChildren();
  entries.forEach((entry) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "assistant-history-item";
    button.textContent = entry;
    button.title = entry;
    button.addEventListener("click", async () => {
      assistantQuery.value = entry;
      assistantQuery.focus();
      await processAssistantQuestion(entry);
    });
    item.append(button);
    historyList.append(item);
  });
}

function recordQuestion(question) {
  const clean = question.trim().slice(0, 240);
  if (!clean) return;
  const entries = [clean, ...readQuestionHistory().filter((entry) => entry !== clean)].slice(0, MAX_QUESTION_HISTORY);
  writeQuestionHistory(entries);
  renderQuestionHistory();
}

document.querySelector("#assistant-history-clear")?.addEventListener("click", () => {
  writeQuestionHistory([]);
  renderQuestionHistory();
  assistantQuery.focus();
});

renderQuestionHistory();

const MAX_HISTORY_MESSAGES = 6;
let conversationHistory = [];

function updateConversationIndicator() {
  const button = document.querySelector("#assistant-new-chat");
  if (!button) return;
  button.hidden = conversationHistory.length === 0;
  const count = document.querySelector("#assistant-chat-count");
  if (count) count.textContent = `${getLocalizedText("Mémoire")} ${Math.ceil(conversationHistory.length / 2)}/${MAX_HISTORY_MESSAGES / 2}`;
}

function rememberExchange(question, answer) {
  conversationHistory.push({ role: "user", content: question }, { role: "assistant", content: answer });
  conversationHistory = conversationHistory.slice(-MAX_HISTORY_MESSAGES);
  updateConversationIndicator();
}

function readAssistantChoice(name, fallback) {
  return document.querySelector(`input[name="${name}"]:checked`)?.value ?? fallback;
}

function parseUsage(raw) {
  if (!raw) return null;
  return {
    promptTokens: raw.prompt_tokens ?? raw.promptTokens,
    completionTokens: raw.completion_tokens ?? raw.completionTokens,
    cost: typeof raw.cost === "number" ? raw.cost : null,
  };
}

async function fetchAiAnswer(question, matches, onDelta = () => {}) {
  const response = await fetch("/api/assistant", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      question,
      language: document.documentElement.lang || "fr",
      level: readAssistantChoice("level", "accessible"),
      length: readAssistantChoice("length", "concise"),
      model: document.querySelector("#assistant-model").value,
      stream: true,
      web: document.querySelector("#assistant-web")?.checked === true,
      history: conversationHistory,
      context: matches.map(({ item }) => ({ title: item.title, answer: item.answer, source: item.source.name })),
    }),
  });
  if (!response.ok) throw new Error(`assistant-${response.status}`);
  if (!response.body || !(response.headers.get("content-type") ?? "").includes("text/event-stream")) return response.json();

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let answer = "";
  let model = "";
  let usage = null;
  const annotations = [];

  const handleLine = (line) => {
    if (!line.startsWith("data:")) return;
    const data = line.slice(5).trim();
    if (!data || data === "[DONE]") return;
    let chunk;
    try {
      chunk = JSON.parse(data);
    } catch {
      return;
    }
    if (chunk.error) throw new Error("assistant-stream");
    model = chunk.model ?? model;
    annotations.push(...(chunk.choices?.[0]?.delta?.annotations ?? chunk.choices?.[0]?.message?.annotations ?? []));
    const delta = chunk.choices?.[0]?.delta?.content;
    if (delta) {
      answer += delta;
      onDelta(answer);
    }
    if (chunk.usage) usage = parseUsage(chunk.usage);
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    lines.forEach(handleLine);
  }
  buffer.split("\n").forEach(handleLine);

  if (!answer.trim()) throw new Error("assistant-empty");
  return { answer: answer.trim(), model: model || "openrouter/auto", usage, annotations };
}

let citationSources = [];
const previewCache = new Map();

function sourceHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function loadSourcePreview(url) {
  if (!previewCache.has(url)) {
    previewCache.set(url, fetch(`/api/preview?url=${encodeURIComponent(url)}`).then((response) => (response.ok ? response.json() : {})).catch(() => ({})));
  }
  return previewCache.get(url);
}

function buildSourceCard(number, source) {
  const card = document.createElement("span");
  card.className = "assistant-source-card";
  card.setAttribute("role", "tooltip");

  const media = document.createElement("span");
  media.className = "assistant-source-media";
  media.hidden = true;
  const image = document.createElement("img");
  image.alt = "";
  image.loading = "lazy";
  image.referrerPolicy = "no-referrer";
  image.addEventListener("error", () => { media.hidden = true; });
  media.append(image);

  const head = document.createElement("span");
  head.className = "assistant-source-head";
  const logo = document.createElement("img");
  logo.className = "assistant-source-logo";
  logo.alt = "";
  logo.width = 20;
  logo.height = 20;
  logo.referrerPolicy = "no-referrer";
  logo.hidden = true;
  logo.addEventListener("error", () => { logo.hidden = true; });
  logo.addEventListener("load", () => { logo.hidden = false; });
  const site = document.createElement("span");
  site.className = "assistant-source-site";
  site.textContent = sourceHost(source.url);
  const badge = document.createElement("span");
  badge.className = "assistant-source-number";
  badge.textContent = `[${number}]`;
  head.append(logo, site, badge);

  const title = document.createElement("strong");
  title.className = "assistant-source-title";
  title.textContent = source.name;
  const description = document.createElement("span");
  description.className = "assistant-source-description";

  const link = document.createElement("a");
  link.className = "assistant-source-link";
  link.href = source.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = `${getLocalizedText("Ouvrir la source")} ↗`;
  const address = document.createElement("span");
  address.className = "assistant-source-url";
  address.textContent = source.url;

  card.append(media, head, title, description, address, link);

  let loaded = false;
  card.loadPreview = () => {
    if (loaded) return;
    loaded = true;
    logo.src = `https://${sourceHost(source.url)}/favicon.ico`;
    loadSourcePreview(source.url).then((data) => {
      if (data.icon) logo.src = data.icon;
      if (data.description) description.textContent = data.description;
      if (data.image) {
        image.src = data.image;
        media.hidden = false;
      }
    });
  };
  return card;
}

function placeSourceCard(wrap, card) {
  const rect = wrap.getBoundingClientRect();
  const width = Math.min(340, window.innerWidth - 24);
  card.style.width = `${width}px`;
  const left = Math.max(12, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 12));
  card.style.left = `${left}px`;
  const above = rect.top > window.innerHeight / 2;
  card.style.top = above ? "auto" : `${rect.bottom + 4}px`;
  card.style.bottom = above ? `${window.innerHeight - rect.top + 4}px` : "auto";
  card.classList.toggle("is-above", above);
}

function buildCitation(number) {
  const source = citationSources[number - 1];
  if (!source?.url) {
    const plain = document.createElement("sup");
    plain.className = "assistant-cite";
    plain.textContent = number;
    return plain;
  }
  const wrap = document.createElement("span");
  wrap.className = "assistant-cite-wrap";
  const anchor = document.createElement("a");
  anchor.className = "assistant-cite";
  anchor.href = source.url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.textContent = number;
  anchor.setAttribute("aria-label", `${getLocalizedText("Source")} ${number} : ${source.name}`);
  const card = buildSourceCard(number, source);
  const show = () => {
    card.loadPreview();
    placeSourceCard(wrap, card);
    wrap.classList.add("is-open");
  };
  const hide = () => wrap.classList.remove("is-open");
  wrap.addEventListener("mouseenter", show);
  wrap.addEventListener("mouseleave", hide);
  wrap.addEventListener("focusin", show);
  wrap.addEventListener("focusout", hide);
  wrap.addEventListener("keydown", (event) => { if (event.key === "Escape") hide(); });
  wrap.append(anchor, card);
  return wrap;
}

function buildSourceList(sources) {
  const list = document.createElement("ol");
  list.className = "assistant-source-list";
  sources.forEach((source, index) => {
    if (!source?.url) return;
    const li = document.createElement("li");
    li.value = index + 1;
    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = source.name;
    const host = document.createElement("span");
    host.textContent = ` · ${sourceHost(source.url)} ↗`;
    li.append(link, host);
    list.append(li);
  });
  return list;
}

function createWebLink(url, text) {
  const link = document.createElement("a");
  link.className = "assistant-web-link";
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = text;
  return link;
}

function appendInlineMarkdown(parent, text) {
  const pattern = /\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*([^*\s][^*]*)\*|\[(\d{1,2})\](?!\()|\[([^\]]+)\]\((https:\/\/[^\s()]*(?:\([^\s()]*\))?[^\s()]*)\)/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parent.append(text.slice(last, match.index));
    let node;
    if (match[1] ?? match[2]) {
      node = document.createElement("strong");
      node.textContent = match[1] ?? match[2];
    } else if (match[3]) {
      node = document.createElement("code");
      node.textContent = match[3];
    } else if (match[4]) {
      node = document.createElement("em");
      node.textContent = match[4];
    } else if (match[5]) {
      node = buildCitation(Number(match[5]));
    } else {
      node = createWebLink(match[7], match[6]);
    }
    parent.append(node);
    last = pattern.lastIndex;
  }
  if (last < text.length) parent.append(text.slice(last));
}

function renderMarkdownInto(container, markdown) {
  let list = null;
  let listType = "";
  let paragraph = null;
  const flush = () => { list = null; listType = ""; paragraph = null; };
  markdown.replace(/\r/g, "").split("\n").forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line || /^([-*_])\1{2,}$/.test(line)) return flush();
    const heading = line.match(/^#{1,6}\s+(.*?)\s*#*$/);
    if (heading) {
      flush();
      const element = document.createElement("h4");
      element.className = "assistant-ai-heading";
      appendInlineMarkdown(element, heading[1]);
      container.append(element);
      return;
    }
    const item = line.match(/^(?:([-*•–])|(\d+)[.)])\s+(.*)$/);
    if (item) {
      const type = item[2] ? "ol" : "ul";
      if (!list || listType !== type) {
        list = document.createElement(type);
        list.className = "assistant-ai-list";
        if (type === "ol") list.start = Number(item[2]);
        listType = type;
        paragraph = null;
        container.append(list);
      }
      const li = document.createElement("li");
      appendInlineMarkdown(li, item[3]);
      list.append(li);
      return;
    }
    list = null;
    listType = "";
    if (!paragraph) {
      paragraph = document.createElement("p");
      container.append(paragraph);
    } else {
      paragraph.append(" ");
    }
    appendInlineMarkdown(paragraph, line);
  });
}

function buildAnswerExport(result, webSources) {
  const markdown = () => buildAnswerMarkdown({
    question: result.question,
    answer: result.answer,
    model: result.model,
    date: new Date().toISOString().slice(0, 10),
    sources: result.sources,
    webSources,
    labels: {
      sources: getLocalizedText("Sources"),
      web: getLocalizedText("Pages Web consultées (non vérifiées par IAeVolution)"),
      model: getLocalizedText("Modèle utilisé"),
      caveat: getLocalizedText("Réponse produite par un modèle d'IA via OpenRouter : elle peut contenir des erreurs. Vérifiez les informations importantes dans les sources."),
    },
  });
  const bar = document.createElement("div");
  bar.className = "assistant-export";
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  const button = (label, action) => {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "assistant-voice-button";
    element.textContent = getLocalizedText(label);
    element.addEventListener("click", action);
    return element;
  };
  const copy = button("Copier avec les sources", async () => {
    try {
      await navigator.clipboard.writeText(markdown());
      status.textContent = getLocalizedText("Réponse copiée.");
    } catch {
      status.textContent = getLocalizedText("La copie a échoué : utilisez le téléchargement.");
    }
  });
  const download = button("Télécharger (.md)", () => {
    const url = URL.createObjectURL(new Blob([markdown()], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "iaevolution-reponse.md";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  bar.append(copy, download, status);
  return bar;
}

function renderAiAnswer(result) {
  citationSources = result.sources ?? citationSources;
  const card = document.createElement("article");
  card.className = "assistant-answer assistant-ai-answer";

  const label = document.createElement("p");
  label.className = "assistant-results-heading";
  label.textContent = getLocalizedText("RÉPONSE GÉNÉRÉE PAR IA");

  const body = document.createElement("div");
  body.className = "assistant-ai-text";
  renderMarkdownInto(body, result.answer);

  const { provider, profile } = describeModel(result.model);
  const meta = document.createElement("dl");
  meta.className = "assistant-model-card";
  [
    [getLocalizedText("Modèle utilisé"), result.model],
    [getLocalizedText("Éditeur"), provider],
    [getLocalizedText("Profil"), getLocalizedText(profile)],
    ...(result.usage?.cost != null
      ? [[getLocalizedText("Coût estimé"), `${result.usage.cost < 0.0001 ? "< 0,0001" : result.usage.cost.toFixed(4).replace(".", ",")} $ · ${(result.usage.promptTokens ?? 0) + (result.usage.completionTokens ?? 0)} tokens`]]
      : result.usage
        ? [[getLocalizedText("Consommation"), `${(result.usage.promptTokens ?? 0) + (result.usage.completionTokens ?? 0)} tokens`]]
        : []),
  ].forEach(([term, value]) => {
    const wrapper = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = term;
    dd.textContent = value;
    wrapper.append(dt, dd);
    meta.append(wrapper);
  });

  const caveat = document.createElement("p");
  caveat.className = "assistant-ai-caveat";
  caveat.textContent = getLocalizedText("Réponse produite par un modèle d'IA via OpenRouter : elle peut contenir des erreurs. Vérifiez les informations importantes dans les sources.");

  const header = document.createElement("div");
  header.className = "assistant-answer-header";
  const badge = document.createElement("span");
  badge.className = "assistant-model-badge";
  badge.textContent = `${provider} · ${result.model}`;
  header.append(label, badge);

  const player = document.createElement("div");
  player.className = "assistant-player";
  if ("speechSynthesis" in window) {
    const listen = document.createElement("button");
    listen.type = "button";
    listen.className = "assistant-voice-button assistant-listen";
    listen.textContent = getLocalizedText("Écouter la réponse");
    const bar = document.createElement("div");
    bar.className = "assistant-progress";
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", getLocalizedText("Progression de la lecture"));
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", "0");
    const fill = document.createElement("span");
    bar.append(fill);
    const duration = document.createElement("span");
    duration.className = "assistant-duration";
    const total = estimateReadingSeconds(result.answer);
    duration.textContent = `${getLocalizedText("Temps de lecture estimé")} : ${formatDuration(total)}`;
    const progress = {
      update(ratio) {
        fill.style.width = `${Math.round(ratio * 100)}%`;
        bar.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
        duration.textContent = ratio >= 1
          ? getLocalizedText("Lecture terminée")
          : ratio > 0
            ? `${getLocalizedText("Temps restant")} : ${formatDuration(Math.max(1, Math.round(total * (1 - ratio))))}`
            : `${getLocalizedText("Temps de lecture estimé")} : ${formatDuration(total)}`;
      },
    };
    card.readProgress = progress;
    listen.addEventListener("click", () => speakAssistantResults([], result.answer, progress));
    const track = document.createElement("div");
    track.className = "assistant-player-track";
    track.append(bar, duration);
    player.append(listen, track);
  }

  card.append(header);
  if (player.childElementCount) card.append(player);
  card.append(body);
  if (result.sources?.some((source) => source?.url)) {
    const sourcesBlock = document.createElement("section");
    sourcesBlock.className = "assistant-sources";
    const sourcesTitle = document.createElement("p");
    sourcesTitle.className = "assistant-sources-title";
    sourcesTitle.textContent = getLocalizedText("Sources");
    sourcesBlock.append(sourcesTitle, buildSourceList(result.sources));
    card.append(sourcesBlock);
  }
  const webSources = collectWebSources(result.answer, result.annotations);
  if (webSources.length) {
    const webBlock = document.createElement("section");
    webBlock.className = "assistant-sources assistant-web-sources";
    const webTitle = document.createElement("p");
    webTitle.className = "assistant-sources-title";
    webTitle.textContent = getLocalizedText("Pages Web consultées (non vérifiées par IAeVolution)");
    const list = document.createElement("ul");
    list.className = "assistant-source-list";
    webSources.forEach(({ url, title }) => {
      const item = document.createElement("li");
      const host = document.createElement("span");
      host.textContent = ` · ${sourceHost(url)} ↗`;
      item.append(createWebLink(url, title), host);
      list.append(item);
    });
    webBlock.append(webTitle, list);
    card.append(webBlock);
  }
  card.append(buildAnswerExport(result, webSources), meta, caveat);
  return card;
}

async function processAssistantQuestion(question, speakAnswer = false) {
  const request = ++assistantRequest;
  currentAssistantQuestion = await translateToFrench(question);
  if (request !== assistantRequest) return;
  const matches = renderAssistantResults(currentAssistantQuestion);

  const status = document.createElement("p");
  status.className = "assistant-ai-status";
  status.setAttribute("role", "status");
  status.textContent = getLocalizedText("Réflexion de l'assistant en cours…");
  assistantResults.prepend(status);

  citationSources = matches.map(({ item }) => item.source);
  recordQuestion(question);
  let aiAnswer = "";
  let streamCard = null;
  let streamBody = null;
  const showStream = (text) => {
    if (request !== assistantRequest) return;
    if (!streamCard) {
      streamCard = document.createElement("article");
      streamCard.className = "assistant-answer assistant-ai-answer is-streaming";
      const heading = document.createElement("p");
      heading.className = "assistant-results-heading";
      heading.textContent = getLocalizedText("RÉPONSE GÉNÉRÉE PAR IA");
      streamBody = document.createElement("div");
      streamBody.className = "assistant-ai-text";
      streamCard.append(heading, streamBody);
      status.replaceWith(streamCard);
    }
    streamBody.replaceChildren();
    renderMarkdownInto(streamBody, text);
  };
  try {
    const result = await fetchAiAnswer(question, matches, showStream);
    if (request !== assistantRequest) return;
    const finalCard = renderAiAnswer({ ...result, question, sources: citationSources });
    (streamCard ?? status).replaceWith(finalCard);
    assistantResults.querySelector(".assistant-empty")?.remove();
    aiAnswer = result.answer;
    rememberExchange(question, result.answer);
  } catch {
    if (request !== assistantRequest) return;
    status.textContent = getLocalizedText("L'assistant IA est momentanément indisponible. Les repères du corpus restent affichés.");
    streamCard?.replaceWith(status);
  }
  const autoRead = document.querySelector("#assistant-autoread")?.checked;
  if (speakAnswer || autoRead) await speakAssistantResults(matches, aiAnswer, assistantResults.querySelector(".assistant-ai-answer")?.readProgress ?? null);
}

assistantForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = assistantQuery.value.trim();
  if (question) await processAssistantQuestion(question);
});

document.querySelector("#assistant-new-chat")?.addEventListener("click", () => {
  conversationHistory = [];
  assistantRequest += 1;
  window.speechSynthesis?.cancel();
  assistantQuery.value = "";
  assistantResults.replaceChildren();
  updateConversationIndicator();
  assistantQuery.focus();
});

document.addEventListener("iaevolution:languagechange", updateConversationIndicator);

suggestedQuestions.forEach((button) => {
  button.addEventListener("click", async () => {
    assistantQuery.value = button.dataset.assistantPrompt;
    assistantQuery.focus();
    await processAssistantQuestion(assistantQuery.value);
  });
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let localRecognitionAvailability = "unsupported";
let localRecognitionLanguage = "";
let localRecognitionCheckRequest = 0;
let localRecognitionInstallRequest = 0;
let activeRecognitionIsLocal = false;

function getSpeechRecognitionLanguage() {
  return speechLocales[document.documentElement.lang] || "fr-FR";
}

async function checkLocalRecognitionAvailability(language = getSpeechRecognitionLanguage()) {
  if (!SpeechRecognition || typeof SpeechRecognition.available !== "function") {
    localRecognitionAvailability = "unsupported";
    localRecognitionLanguage = language;
    assistantVoiceInstallLocal.hidden = true;
    return localRecognitionAvailability;
  }

  const request = ++localRecognitionCheckRequest;
  try {
    const availability = await SpeechRecognition.available({
      langs: [language],
      processLocally: true,
    });
    if (request !== localRecognitionCheckRequest) return localRecognitionAvailability;
    localRecognitionAvailability = availability;
    localRecognitionLanguage = language;
    assistantVoiceInstallLocal.hidden = availability !== "downloadable";
    if (availability === "downloadable") {
      setAssistantVoiceStatus(getLocalizedText("Un modèle de reconnaissance vocale locale peut être installé pour cette langue."));
    } else if (assistantVoiceStatus.textContent === getLocalizedText("Vérification de la reconnaissance locale…")) {
      setAssistantVoiceStatus("");
    }
    return availability;
  } catch {
    if (request !== localRecognitionCheckRequest) return localRecognitionAvailability;
    localRecognitionAvailability = "unsupported";
    localRecognitionLanguage = language;
    assistantVoiceInstallLocal.hidden = true;
    return localRecognitionAvailability;
  }
}

async function installLocalRecognitionLanguage() {
  if (!SpeechRecognition || typeof SpeechRecognition.install !== "function") {
    assistantVoiceInstallLocal.hidden = true;
    setAssistantVoiceStatus(getLocalizedText("Cette version du navigateur ne permet pas d'installer un modèle vocal local."));
    return;
  }

  const language = getSpeechRecognitionLanguage();
  const request = ++localRecognitionInstallRequest;
  assistantVoiceInstallLocal.disabled = true;
  setAssistantVoiceStatus(getLocalizedText("Téléchargement du modèle vocal local…"));
  try {
    const installStarted = await SpeechRecognition.install({
      langs: [language],
      processLocally: true,
    });
    if (request !== localRecognitionInstallRequest) return;
    if (!installStarted) {
      setAssistantVoiceStatus(getLocalizedText("Le modèle vocal local n'a pas pu être téléchargé. Vérifiez la connexion puis réessayez."));
      return;
    }

    for (let attempt = 0; attempt < 60; attempt += 1) {
      const availability = await SpeechRecognition.available({
        langs: [language],
        processLocally: true,
      });
      if (request !== localRecognitionInstallRequest) return;
      if (availability === "available") {
        localRecognitionAvailability = availability;
        localRecognitionLanguage = language;
        assistantVoiceInstallLocal.hidden = true;
        setAssistantVoiceStatus(getLocalizedText("Modèle local installé. Cliquez de nouveau sur le micro pour parler sans envoyer l'audio au service vocal du navigateur."));
        return;
      }
      await new Promise((resolve) => window.setTimeout(resolve, 1000));
    }
    setAssistantVoiceStatus(getLocalizedText("Le téléchargement du modèle local prend plus de temps que prévu. Réessayez dans un instant."));
  } catch {
    if (request !== localRecognitionInstallRequest) return;
    setAssistantVoiceStatus(getLocalizedText("Le modèle vocal local n'a pas pu être téléchargé. Vérifiez la connexion puis réessayez."));
  } finally {
    if (request === localRecognitionInstallRequest) assistantVoiceInstallLocal.disabled = false;
  }
}

if (SpeechRecognition) {
  voiceRecognition = new SpeechRecognition();
  voiceRecognition.continuous = false;
  voiceRecognition.interimResults = true;
  voiceRecognition.maxAlternatives = 1;

  voiceRecognition.onstart = () => {
    intentionalVoiceStop = false;
    assistantVoiceStart.disabled = true;
    assistantVoiceStop.hidden = false;
    setAssistantVoiceStatus(getLocalizedText("Écoute en cours…"));
  };

  voiceRecognition.onresult = (event) => {
    const results = Array.from(event.results);
    const finalTranscript = results
      .filter((result) => result.isFinal)
      .map((result) => result[0].transcript.trim())
      .join(" ")
      .trim();
    const interimTranscript = results
      .filter((result) => !result.isFinal)
      .map((result) => result[0].transcript.trim())
      .join(" ")
      .trim();

    if (finalTranscript) {
      if (finalTranscript.length > 240) {
        setAssistantVoiceStatus(getLocalizedText("La question reconnue dépasse la limite de 240 caractères."));
        voiceRecognition.stop();
        return;
      }
      assistantQuery.value = finalTranscript;
      voiceRecognition.stop();
      void processAssistantQuestion(finalTranscript, true);
    } else if (interimTranscript) {
      setAssistantVoiceStatus(`${getLocalizedText("Reconnaissance en cours :")} ${interimTranscript}`);
    }
  };

  voiceRecognition.onerror = (event) => {
    if (intentionalVoiceStop) return;
    const errorMessages = {
      "no-speech": "Aucun son n'a été détecté. Parlez près du micro, puis réessayez.",
      "audio-capture": "Le micro est inaccessible. Vérifiez le périphérique d'entrée et les autorisations de macOS et Chrome.",
      network: activeRecognitionIsLocal
        ? "La reconnaissance vocale locale a échoué. Vérifiez le modèle de langue puis réessayez."
        : "Le service de reconnaissance en ligne est injoignable. Essayez la reconnaissance locale ou saisissez votre question.",
      "not-allowed": "Chrome a bloqué le service vocal. Vérifiez l'autorisation Microphone pour le site et dans les réglages macOS.",
      "service-not-allowed": "Chrome a bloqué le service vocal. Vérifiez l'autorisation Microphone pour le site et dans les réglages macOS.",
      "language-not-supported": "Cette langue n'est pas prise en charge par le service vocal. Choisissez une autre langue ou saisissez votre question.",
    };
    const status = getLocalizedText(errorMessages[event.error] || "La reconnaissance vocale a échoué (code :")
      + (errorMessages[event.error] ? "" : ` ${event.error}). ${getLocalizedText("Réessayez ou saisissez votre question.")}`);
    setAssistantVoiceStatus(status);
  };

  voiceRecognition.onend = () => {
    assistantVoiceStart.disabled = false;
    assistantVoiceStop.hidden = true;
  };

  assistantVoiceStart.addEventListener("click", () => {
    assistantSpeechRequest += 1;
    activeAssistantUtterance = null;
    window.speechSynthesis?.cancel();
    assistantVoiceStopSpeaking.hidden = true;
    voiceRecognition.lang = getSpeechRecognitionLanguage();
    if (localRecognitionLanguage !== voiceRecognition.lang) {
      setAssistantVoiceStatus(getLocalizedText("Vérification de la reconnaissance locale…"));
      void checkLocalRecognitionAvailability(voiceRecognition.lang);
      return;
    }
    activeRecognitionIsLocal = localRecognitionAvailability === "available"
      && "processLocally" in voiceRecognition;
    if ("processLocally" in voiceRecognition) {
      voiceRecognition.processLocally = activeRecognitionIsLocal;
    }
    try {
      voiceRecognition.start();
    } catch {
      setAssistantVoiceStatus(getLocalizedText("Impossible de démarrer la reconnaissance vocale. Réessayez ou saisissez votre question."));
    }
  });

  assistantVoiceStop.addEventListener("click", () => {
    intentionalVoiceStop = true;
    voiceRecognition.stop();
    setAssistantVoiceStatus("");
  });
  assistantVoiceInstallLocal.addEventListener("click", installLocalRecognitionLanguage);
  void checkLocalRecognitionAvailability();
} else {
  assistantVoiceStart.disabled = true;
  setAssistantVoiceStatus(getLocalizedText("La reconnaissance vocale n'est pas disponible sur ce navigateur. Vous pouvez toujours saisir votre question."));
}
document.addEventListener("iaevolution:languagechange", () => {
  localRecognitionInstallRequest += 1;
  assistantVoiceInstallLocal.disabled = false;
  void checkLocalRecognitionAvailability();
});

assistantVoiceStopSpeaking.addEventListener("click", () => {
  assistantSpeechRequest += 1;
  activeAssistantUtterance = null;
  window.speechSynthesis?.cancel();
  assistantVoiceStopSpeaking.hidden = true;
  setAssistantVoiceStatus(getLocalizedText("Lecture vocale arrêtée."));
});

window.addEventListener("pagehide", () => {
  voiceRecognition?.abort();
  assistantSpeechRequest += 1;
  activeAssistantUtterance = null;
  window.speechSynthesis?.cancel();
});

sourceFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeSourceFilter = button.dataset.sourceFilter;
    sourceFilterButtons.forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle("is-selected", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });
    renderSourceCatalog();
  });
});

const timelineItems = [...document.querySelectorAll("[data-timeline-category]")];
const timelineFilterButtons = [...document.querySelectorAll("[data-timeline-filter]")];
const timelineCount = document.querySelector("[data-timeline-count]");

function updateTimelineCount() {
  const visibleCount = timelineItems.filter((item) => !item.hidden).length;
  timelineCount.textContent = `${getLocalizedText("Jalons affichés :")} ${visibleCount}`;
}

timelineFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.timelineFilter;
    timelineFilterButtons.forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle("is-selected", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });
    timelineItems.forEach((item) => {
      item.hidden = filter !== "all" && item.dataset.timelineCategory !== filter;
    });
    updateTimelineCount();
  });
});
updateTimelineCount();
document.addEventListener("iaevolution:languagechange", updateTimelineCount);

const indicatorCards = [...document.querySelectorAll("[data-indicator-category]")];
const indicatorFilterButtons = [...document.querySelectorAll("[data-indicator-filter]")];
const indicatorCount = document.querySelector("[data-indicator-count]");

function updateIndicatorCount() {
  const visibleCount = indicatorCards.filter((card) => !card.hidden).length;
  indicatorCount.textContent = `${getLocalizedText("Indicateurs affichés :")} ${visibleCount}`;
}

indicatorFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.indicatorFilter;
    indicatorFilterButtons.forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle("is-selected", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });
    indicatorCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.indicatorCategory !== filter;
    });
    updateIndicatorCount();
  });
});
updateIndicatorCount();
document.addEventListener("iaevolution:languagechange", updateIndicatorCount);

const modelToggles = [...document.querySelectorAll("[data-model-toggle]")];
const modelCount = document.querySelector("[data-model-count]");
const maxComparedModels = 3;

function applyModelSelection() {
  const selected = new Set(modelToggles.filter((b) => b.classList.contains("is-selected")).map((b) => b.dataset.modelToggle));
  document.querySelectorAll(".model-table [data-model]").forEach((cell) => {
    cell.hidden = !selected.has(cell.dataset.model);
  });
  modelCount.textContent = `${getLocalizedText("Familles comparées :")} ${selected.size}/${maxComparedModels}`;
}

modelToggles.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedCount = modelToggles.filter((b) => b.classList.contains("is-selected")).length;
    const isSelected = button.classList.contains("is-selected");
    if (isSelected && selectedCount === 1) return;
    if (!isSelected && selectedCount >= maxComparedModels) return;
    button.classList.toggle("is-selected", !isSelected);
    button.setAttribute("aria-pressed", String(!isSelected));
    applyModelSelection();
  });
});
applyModelSelection();
document.addEventListener("iaevolution:languagechange", applyModelSelection);

const glossaryInput = document.querySelector("#glossary-input");
const glossaryItems = [...document.querySelectorAll(".glossary-item")];
const glossaryCount = document.querySelector("[data-glossary-count]");
const glossaryEmpty = document.querySelector("[data-glossary-empty]");

function normalizeGlossaryText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function filterGlossary() {
  const query = normalizeGlossaryText(glossaryInput.value.trim());
  glossaryItems.forEach((item) => {
    item.hidden = Boolean(query) && !normalizeGlossaryText(item.textContent).includes(query);
  });
  const visibleCount = glossaryItems.filter((item) => !item.hidden).length;
  glossaryCount.textContent = `${getLocalizedText("Termes affichés :")} ${visibleCount}`;
  glossaryEmpty.hidden = visibleCount > 0;
}

glossaryInput.addEventListener("input", filterGlossary);
glossaryInput.closest("form").addEventListener("submit", (event) => event.preventDefault());
filterGlossary();
document.addEventListener("iaevolution:languagechange", filterGlossary);

const pathBoxes = [...document.querySelectorAll("[data-path-step]")];
const pathProgress = document.querySelector("[data-path-progress]");
const pathStorageKey = "iaevolution-path-v1";

function readPathState() {
  try {
    return JSON.parse(localStorage.getItem(pathStorageKey)) || [];
  } catch {
    return [];
  }
}

function renderPathProgress() {
  const done = pathBoxes.filter((box) => box.checked).length;
  pathProgress.textContent = `${getLocalizedText("Étapes terminées :")} ${done} / ${pathBoxes.length}`;
}

const savedPath = readPathState();
pathBoxes.forEach((box) => {
  box.checked = savedPath.includes(box.dataset.pathStep);
  box.addEventListener("change", () => {
    try {
      localStorage.setItem(pathStorageKey, JSON.stringify(pathBoxes.filter((item) => item.checked).map((item) => item.dataset.pathStep)));
    } catch {}
    renderPathProgress();
  });
});
document.querySelector("[data-path-reset]").addEventListener("click", () => {
  pathBoxes.forEach((box) => { box.checked = false; });
  try { localStorage.removeItem(pathStorageKey); } catch {}
  renderPathProgress();
});
renderPathProgress();
document.addEventListener("iaevolution:languagechange", renderPathProgress);

const watchFilters = [...document.querySelectorAll("[data-watch-filter]")];
const watchItems = [...document.querySelectorAll(".watch-item")];
watchFilters.forEach((button) => {
  button.addEventListener("click", () => {
    watchFilters.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
    watchItems.forEach((item) => {
      item.hidden = button.dataset.watchFilter !== "all" && item.dataset.watchCategory !== button.dataset.watchFilter;
    });
  });
});

const geoMarkers = [...document.querySelectorAll(".geo-marker")];
geoMarkers.forEach((marker) => {
  marker.addEventListener("click", () => {
    const isActive = marker.getAttribute("aria-pressed") === "true";
    geoMarkers.forEach((other) => other.setAttribute("aria-pressed", "false"));
    document.querySelectorAll(".region-card").forEach((card) => card.classList.remove("is-highlighted"));
    if (isActive) return;
    marker.setAttribute("aria-pressed", "true");
    const card = document.getElementById(marker.dataset.regionTarget);
    card.classList.add("is-highlighted");
    card.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  });
});

let sourceSearchRequest = 0;
let sourceSearchTimer;
sourceSearchInput.addEventListener("input", () => {
  const request = ++sourceSearchRequest;
  window.clearTimeout(sourceSearchTimer);
  sourceSearchTimer = window.setTimeout(async () => {
    const query = await translateToFrench(sourceSearchInput.value);
    if (request !== sourceSearchRequest) return;
    sourceSearchFrenchQuery = query;
    renderSourceCatalog(query);
  }, 250);
});
renderSourceCatalog();

function updateBackToTopVisibility() {
  backToTop.hidden = window.scrollY < 500;
}

window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
updateBackToTopVisibility();

const dossierTabs = [...document.querySelectorAll("[data-dossier-tab]")];
const dossierPanels = [...document.querySelectorAll("[data-dossier-panel]")];

function selectDossierTab(selectedTab, moveFocus = false) {
  dossierTabs.forEach((tab) => {
    const isSelected = tab === selectedTab;
    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    dossierPanels.find((panel) => panel.id === tab.getAttribute("aria-controls")).hidden = !isSelected;
  });

  if (moveFocus) selectedTab.focus();
}

dossierTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectDossierTab(tab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % dossierTabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + dossierTabs.length) % dossierTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = dossierTabs.length - 1;
    if (nextIndex === undefined) return;

    event.preventDefault();
    selectDossierTab(dossierTabs[nextIndex], true);
  });
});

document.querySelectorAll("[data-compass-tab]").forEach((link) => {
  link.addEventListener("click", () => {
    const targetTab = dossierTabs.find((tab) => tab.id === link.dataset.compassTab);
    if (targetTab) selectDossierTab(targetTab);
  });
});

selectDossierTab(dossierTabs[0]);

let topicSearchRequest = 0;
let topicSearchTimer;
searchInput.addEventListener("input", () => {
  const request = ++topicSearchRequest;
  window.clearTimeout(topicSearchTimer);
  topicSearchTimer = window.setTimeout(async () => {
    const query = await translateToFrench(searchInput.value);
    if (request === topicSearchRequest) renderTopics(query);
  }, 250);
});
searchForm.addEventListener("submit", (event) => event.preventDefault());

document.addEventListener("iaevolution:languagechange", async () => {
  if (activeSceneDetails) renderSceneDetails(activeSceneDetails);
  renderTourStepText(guidedTourSteps[tourIndex]);
  if (tourStatusTemplate && tourStatus.textContent === tourStatusRenderedText) {
    tourStatus.textContent = formatLocalizedText(tourStatusTemplate, tourStatusValues);
    tourStatusRenderedText = tourStatus.textContent;
  }
  if (currentAssistantQuestion) renderAssistantResults(currentAssistantQuestion);
  const topicRequest = ++topicSearchRequest;
  const sourceRequest = ++sourceSearchRequest;
  const [topicQuery, sourceQuery] = await Promise.all([
    translateToFrench(searchInput.value),
    translateToFrench(sourceSearchInput.value),
  ]);
  if (topicRequest === topicSearchRequest) renderTopics(topicQuery);
  if (sourceRequest === sourceSearchRequest) {
    sourceSearchFrenchQuery = sourceQuery;
    renderSourceCatalog(sourceQuery);
  }
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

renderTopics();
initJourneys({ speak: speakJourney, cancel: cancelJourneySpeech });
initializeTranslation();
initFeatures();
initNavMenu();
initSiteSearch();
initFeedCopy();
initFitTitles();
