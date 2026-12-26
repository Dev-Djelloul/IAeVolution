# Cadrage technique

## Objectif et état actuel

IAeVolution est construit avec Vite. Les dossiers, les réponses de l'assistant et le
catalogue `sources.json` sont éditorialisés dans le dépôt ; il n'existe ni base de données,
ni collecte programmée, ni appel à un modèle génératif. Les traductions peuvent être
générées explicitement en amont avec Google Cloud Translation, puis intégrées comme données
statiques au catalogue local.

La vision produit est celle d'une expérience visuelle et immersive pour donner à voir
l'IA : images, scènes 3D, robotique, formes et esthétique technologique, en plus des
dossiers éditoriaux. L'assistant à venir sera vocal et permettra d'explorer ensemble le
corpus IAeVolution et des ressources accessibles sur le Web, en gardant les sources et les
limites visibles. L'expérience ne doit pas être réduite à un tableau de bord de veille
textuel.

Le cap technique est donc double : concevoir d'abord un langage visuel distinctif,
accessible et performant ; construire en parallèle des données traçables pour alimenter
les expériences et une recherche multimodale à terme. L'assistant vocal devra interroger
les contenus IAeVolution et rechercher sur le Web quand cela est demandé ou pertinent,
sans prétendre connaître « tout le Web » : les pages non indexées, privées, payantes,
bloquées ou indisponibles resteront hors de portée. Il devra séparer clairement le corpus
éditorial des résultats Web, citer ses sources et signaler ce qu'il ne peut pas vérifier.

La validation éditoriale reste un acte humain ; l'automatisation prépare et signale les
changements, mais ne publie pas de faits sensibles de sa propre initiative.

## Architecture cible, par responsabilités

```mermaid
flowchart LR
  Visitor[Visiteur] --> Experience[Expérience visuelle, image et 3D]
  Visitor --> Voice[Assistant vocal et interface texte]
  Experience --> API[API applicative]
  Voice --> API
  API --> Catalog[(Corpus éditorial validé et versionné)]
  API --> InternalSearch[Recherche dans IAeVolution]
  InternalSearch --> Evidence[(Passages approuvés et citations)]
  API --> WebSearch[Recherche Web bornée]
  WebSearch --> WebEvidence[(Pages accessibles et citations)]
  API --> Speech[Reconnaissance et synthèse vocales]
  API --> Model[Orchestration de modèle, étape ultérieure]
  Scheduler[Planificateur] --> Connectors[Connecteurs de sources]
  Connectors --> Candidates[(Documents candidats)]
  Candidates --> Review[Validation éditoriale]
  Review --> Catalog
  Review --> Evidence
```

Ce schéma est logique, pas un choix d'hébergeur ni une architecture déjà déployée. Le
prototype ne doit pas appeler directement un fournisseur de modèle, un moteur de recherche
ou un service vocal nécessitant un secret depuis le navigateur.

### Interface

- Faire de l'accueil une visite narrative avant d'exposer le catalogue : le prototype de
  l'acte 1 suit électricité, machines et chaleur. Une idée à retenir, un fait contextualisé,
  un texte de narration et une source primaire restent visibles à chaque étape ; les
  commandes permettent de lancer, mettre en pause, reprendre, avancer, revenir, arrêter et
  désactiver la voix. La synthèse utilise l'API du navigateur après une action explicite ;
  le texte demeure disponible si la synthèse vocale est indisponible. La préférence de
  réduction des animations remplace l'avancement automatique par une progression manuelle.
- Garder la manipulation des zones et les scènes robotique/réseaux dans un parcours
  d'exploration facultatif afin que les contrôles détaillés ne concurrencent pas la visite
  principale.
- Faire évoluer le site vers une expérience éditoriale visuelle : illustrations originales,
  visualisations spatiales et, si elles apportent une vraie compréhension, scènes 3D
  manipulables autour des modèles, centres de données et robots.
- Rendre chaque carte de la grille de découverte navigable vers un dossier avec une
  destination et un contenu réels ; les liens internes restent utilisables au clavier et
  les dossiers renvoient au catalogue. Le registre de sources référence également les
  nouvelles sources mobilisées par ces dossiers.
- Utiliser la boussole comme navigation éditoriale transversale : science, infrastructure,
  histoire, économie et société. Rendre explicite le statut des affirmations (mesure,
  estimation, projection ou analyse) et relier la méthode au registre de sources.
- La chronologie du panneau « Histoire » expose des jalons datés filtrables par fondements,
  infrastructures, percées techniques et usages publics. Chaque entrée renvoie à une source ;
  les filtres annoncent le nombre de résultats et restent utilisables au clavier.
- Le tableau de bord d'indicateurs rassemble des repères éditorialisés sur l'énergie,
  l'investissement, l'adoption et l'infrastructure. Chaque valeur conserve sa période, son
  statut (estimation, projection, enquête ou objectif) et sa source ; les filtres thématiques
  sont accessibles au clavier. Le tableau n'est pas un flux temps réel et ses périmètres ne
  doivent pas être comparés sans consulter les méthodes citées.
- La page `reseaux-mondiaux.html` relie le schéma des grands corridors sous-marins à la
  carte interactive de TeleGeography et aux ressources de résilience de l'UIT, référencées
  dans `sources.json`.
- Le prototype associe une maquette CSS 3D manipulable d'un centre de données (rotation,
  quatre zones explicatives et sources) à une vue SVG de repli. La scène SVG de robotique
  propose quatre points d'exploration sourcés : perception, contrôle, action et sécurité ;
  les réseaux restent une scène SVG. Ces maquettes pédagogiques valident le parcours et le
  langage visuel avant l'adoption éventuelle d'un moteur 3D.
- Pour la robotique, distinguer explicitement perception, planification/contrôle, action et
  sécurité ; ne pas laisser entendre que tout robot est piloté par un modèle génératif.
- Conserver une lecture 2D et un parcours textuel complets, une navigation clavier, des
  contrastes adaptés et une alternative aux mouvements/animations. La 3D est une
  amélioration progressive, jamais une condition d'accès au contenu.
- Prévoir une dégradation élégante sur mobiles ou appareils peu puissants : chargement à
  la demande, budget de taille/rendu, pause hors écran et image de remplacement.
- Garder Vite pendant le prototypage visuel ; consommer une API versionnée lorsque les
  contenus éditoriaux sortent du dépôt.
- Rendre explicites les états de chargement, de source indisponible et de corpus incomplet.
- Ne jamais embarquer de secret, clé fournisseur ou identifiant d'accès dans les assets web.
- Le sélecteur propose douze langues : français, anglais, espagnol, néerlandais, allemand,
  chinois simplifié, portugais, arabe, hindi, japonais, russe et italien. Les traductions
  éditoriales restent dans `translation.js` et les traductions générées sont intégrées dans
  `translations/<langue>.json` (chargés à la demande). Les traductions éditoriales priment ; les textes
  sans entrée correspondante demeurent en français.
- `npm run translations:extract` rassemble les textes HTML, les chaînes des vues dynamiques
  et le catalogue de sources, puis affiche le volume estimé. La génération vers les onze
  langues non françaises exige `GOOGLE_TRANSLATE_API_KEY` local et l'option
  `--confirm-cost` après vérification de la tarification Google Cloud. La clé n'est jamais
  embarquée dans le site.
- Aucun texte de visiteur, question ou requête n'est envoyé à un service de traduction :
  seuls des textes éditoriaux publics sont transmis lors de cette génération volontaire.
  À l'exécution, le navigateur ne fait aucune requête à Google pour traduire le contenu.
  Les recherches restent effectuées dans la langue saisie.

### Catalogue éditorial et historique

`sources.json` constitue le premier contrat de données. À terme, conserver les identifiants
stables, mais séparer les concepts suivants :

| Entité | Rôle et champs clés |
|---|---|
| `Source` | Organisme, famille, sujets couverts, cadence souhaitée, URL autorisées, statut éditorial |
| `SourceDocument` | Document concret : URL, titre, éditeur, date de publication, type, langue et empreinte du contenu |
| `DocumentVersion` | Empreinte, date de collecte, emplacement éventuel du document et changements détectés |
| `Evidence` | Extrait précisément localisable, document/version d'origine, page ou section, statut de validation |
| `EditorialClaim` | Affirmation publiée, portée, unité, période, qualificatif (fait, estimation, projection), preuves associées |
| `ReviewEvent` | Qui a vérifié quoi, quand, décision et commentaire ; journal immuable des validations éditoriales |

`lastReviewedAt` peut rester un résumé pratique dans le catalogue, mais l'historique détaillé
doit provenir des événements de revue. Une date n'est renseignée qu'après une vérification
éditoriale réelle ; la simple réponse HTTP d'un lien ne compte pas comme une revue.

Le stockage relationnel convient aux métadonnées, relations, statuts et événements. Des
documents bruts ou des captures peuvent être placés dans un stockage objet si leur volume
et les droits de conservation le justifient. Il n'est pas nécessaire de choisir ou
d'installer ces services pour le prototype actuel.

### Collecte et validation

1. Lire en priorité les flux RSS, APIs et exports officiellement fournis.
2. À défaut, permettre une collecte manuelle d'une URL ou d'un document autorisé.
3. Enregistrer les métadonnées, l'empreinte et la date de collecte ; conserver l'ancienne
   version au lieu de l'écraser.
4. Comparer les versions et créer une proposition de mise à jour, sans publication
   automatique.
5. Faire vérifier par un éditeur la source primaire, la date, le périmètre, les unités et
   le contexte des affirmations.
6. Publier uniquement les affirmations et extraits approuvés ; journaliser la décision.

Une première collecte planifiée peut être un travail batch simple, limité aux sources
explicitement configurées et avec des tentatives bornées. Une file de messages ou une
orchestration plus complexe ne se justifiera que si le volume, la durée ou la fréquence le
nécessitent. Le scraping généraliste n'est pas le point de départ.

### Recherche et assistant

- **MVP sans génération :** recherche lexicale dans les affirmations et extraits validés,
  réponses éditorialisées avec liens et références exactes. Préparer les résultats sous
  forme de passages citables, sans imposer de modèle.
- **Étape recherche Web :** ajouter un service de recherche configuré qui retourne des
  résultats accessibles avec URL, titre et date disponible ; récupérer seulement des pages
  nécessaires, respecter les politiques et conditions des sites et ne pas contourner un
  accès privé, payant ou bloqué.
- **Étape RAG :** recherche hybride (texte puis sémantique si utile) dans les preuves
  approuvées du corpus, séparément des résultats Web. Le moteur doit conserver les
  identifiants de documents et passages dans chaque résultat.
- **Voix :** l'interface doit accepter la parole et lire les réponses, mais offrir toujours
  texte, sous-titres/transcription, commande d'arrêt et confirmation visuelle. Le choix entre
  capacités natives du navigateur et services vocaux côté serveur est à évaluer selon la
  compatibilité, la confidentialité et les coûts.
- **État du prototype vocal :** le bouton « Parler » active ponctuellement la reconnaissance
  vocale du navigateur ; lorsque l'API et le modèle le permettent, la reconnaissance est
  explicitement exécutée sur l'appareil. Un modèle de langue installable est proposé quand le
  navigateur l'expose ; à défaut, le navigateur peut transmettre l'audio à son fournisseur.
  Les erreurs distinguent désormais les problèmes de réseau, d'accès au micro, de langue et
  d'absence de parole. La transcription remplit le champ de recherche et interroge le même
  corpus éditorial local que la saisie texte. Les résultats et leurs citations restent
  visibles, puis la synthèse vocale du navigateur peut les lire. Aucun modèle génératif,
  Worker API, Durable Object ni historique de conversation n'est activé. La compatibilité
  dépend du navigateur ; celui-ci peut transmettre l'audio à son propre fournisseur, ce qui
  est indiqué avant l'activation du micro. La saisie texte reste toujours disponible.
  La visite et l'assistant partagent un sélecteur de voix locale correspondant à la langue,
  avec une sélection automatique privilégiant les voix identifiées comme naturelles/améliorées.
  Le choix manuel est conservé dans le navigateur sur l'appareil ; la qualité et les voix
  réellement exposées dépendent du navigateur et des voix installées. Une voix personnelle
  macOS peut nécessiter l'autorisation des apps et rester indisponible aux sites web. Si aucune
  voix locale compatible n'est disponible, la visite reste lisible à l'écran et l'assistant
  n'active pas de voix distante.
- **Génération éventuelle :** appel au modèle depuis l'API serveur ; le modèle ne remplace
  ni le corpus ni la validation des sources.
- Chaque réponse doit distinguer les sources internes des sources Web, citer les passages
  qui l'étayent, afficher les dates disponibles et les qualifications des chiffres, puis
  s'abstenir si les preuves sont insuffisantes ou contradictoires.
- L'ingestion, la recherche interne, la recherche Web, la voix et la génération restent des
  composants indépendants. Cela permet de les évaluer, désactiver ou remplacer sans perdre
  l'accès au site et à ses contenus.

## Contrat minimal de publication

Avant publication, une affirmation chiffrée doit avoir :

- un identifiant stable et une formulation qui ne dépasse pas les preuves ;
- une source primaire ou une justification éditoriale de la source secondaire ;
- un passage localisable (page, section, tableau ou ancre) ;
- une date de publication et une date de vérification, si disponibles ;
- son unité, sa zone géographique, sa période et son périmètre ;
- un type explicite : observation, estimation, projection ou opinion ;
- un validateur et une décision de publication.

Les champs inconnus restent explicitement inconnus ; ne pas les déduire de la date du
commit ou d'une simple collecte automatique.

## Confidentialité, sûreté et fiabilité

- L'assistant envoie la question et des extraits du corpus à OpenRouter puis au fournisseur
  du modèle ; l'interface le signale et affiche le modèle, le coût et un avertissement.
  La clé `OPENROUTER_API_KEY` reste un secret Cloudflare, jamais exposée au navigateur.
- Les questions de l'assistant ne sont pas conservées par défaut ; ne stocker aucune
  conversation sans choix explicite, finalité annoncée et durée de conservation définie.
- Avant l'activation du micro, expliquer la capture vocale et son traitement, demander une
  action claire et offrir une alternative texte. Le prototype indique que le fournisseur du
  navigateur peut traiter l'audio ; aucune capture ne démarre sans action explicite.
- Le prototype vocal actuel ne transmet pas les transcriptions à IAeVolution : la recherche
  reste locale au navigateur et aucune conversation n'est conservée. La génération passe
  par le Worker (`/api/assistant`, limite de débit, entrées bornées). Toute évolution vers
  une reconnaissance ou synthèse côté serveur exigera une nouvelle évaluation
  des fournisseurs, coûts, limites et règles de conservation.
- Présenter les résultats Web comme des contenus externes non vérifiés par défaut ; séparer
  clairement publicité éventuelle, résultats éditoriaux IAeVolution et résultats de recherche.
- Minimiser les journaux techniques et exclure les questions et contenus personnels des
  traces par défaut.
- Limiter la collecte à des hôtes configurés en HTTPS ; vérifier chaque redirection et
  bloquer les destinations locales ou privées pour prévenir les requêtes côté serveur non
  souhaitées.
- Traiter les documents externes comme des données non fiables, jamais comme des
  instructions. Séparer les passages récupérés des consignes système.
- Limiter les droits d'accès, protéger les secrets côté serveur, borner les tailles et
  durées des collectes, et journaliser les erreurs sans contenu sensible.
- Pour une éventuelle génération : quotas, limitation de débit, plafonds de dépense,
  timeout, contrôle des citations et état de repli en cas d'indisponibilité du fournisseur.

## Étapes proposées

| Étape | Livrable | Critère de sortie |
|---|---|---|
| 1. Prototype d'expérience | Direction visuelle, une scène ou visualisation interactive, alternatives 2D et budgets de performance | La scène est compréhensible, accessible, fluide sur mobile récent et se dégrade proprement sans 3D |
| 2. Contrat éditorial | Schéma versionné des sources, documents, preuves, affirmations et revues | Les données actuelles peuvent être migrées sans inventer de métadonnées |
| 3. Workflow manuel | Ajout, comparaison, revue et publication d'un document candidat | Une mise à jour est retraçable et ne paraît pas avant validation |
| 4. Persistance et API | Catalogue durable, historique et API en lecture seule pour le site | L'interface lit le même contenu publié que l'assistant |
| 5. Recherche évaluée | Corpus approuvé, jeu de questions de référence et mesure des citations | Les réponses pertinentes citent les bonnes preuves et les cas inconnus s'abstiennent |
| 6. Recherche Web contrôlée | Recherche Web explicite ou déclenchée par intention, résultats séparés du corpus interne | Sources accessibles et citées ; aucune affirmation de couverture exhaustive du Web |
| 7. Assistant vocal | Prototype navigateur à la demande : transcription, recherche locale sourcée, lecture et saisie texte de repli | La compatibilité du navigateur, la confidentialité audio et la qualité de reconnaissance sont évaluées avant tout service vocal côté serveur |
| 8. Génération contrôlée | Livré : Worker `/api/assistant` vers OpenRouter, repli multi-modèles, niveau/longueur/modèle au choix, coût affiché, limite de débit ; streaming et mémoire de conversation livrés | Qualité, confidentialité, coûts et limites sont mesurés avant une ouverture plus large |

## Décisions à prendre avant l'étape 2

Ces décisions ont des conséquences de coût, d'exploitation ou de confidentialité et sont
donc volontairement ouvertes dans ce cadrage :

1. **Hébergement et données :** où héberger l'API et les données, dans quelle région, et
   quelles exigences de résidence ou de conformité appliquer ?
2. **Édition :** qui peut proposer et approuver des modifications, et un seul profil
   éditorial suffit-il pour le premier MVP ?
3. **Collecte initiale :** commencer par une saisie manuelle validée ou développer tout de
   suite un premier connecteur officiel ? Le workflow manuel est recommandé.
4. **Assistant génératif :** quel budget maximal, quelle politique de conservation et quels
   fournisseurs sont acceptables ? Ne pas choisir de modèle avant ces réponses.
5. **Comptes lecteurs :** aucun compte ni historique personnel n'est nécessaire au MVP
   public ; confirmer si des fonctions privées sont envisagées.

## Décisions à prendre pour la nouvelle direction

Ces décisions restent ouvertes jusqu'au prototypage et à des essais utilisateurs :

1. Quelle première scène 3D raconte le mieux l'IA : un centre de données, un réseau de
   modèles, un robot, ou un espace abstrait qui relie ces dimensions ?
2. La voix doit-elle être conversationnelle en continu, ou activée uniquement par un bouton
   « parler » ? Le mode activé à la demande est le meilleur point de départ pour maîtriser
   confidentialité, coût et accessibilité.
3. La recherche Web doit-elle être lancée à chaque question, ou seulement lorsque le corpus
   interne est insuffisant / que la question demande de l'actualité ? Une stratégie hybride
   explicite est recommandée.
4. Quels budgets de performance 3D, de latence vocale et de coût par session sont acceptables ?

**Prochaine tranche recommandée :** faire tester la maquette et son alternative sur mobile
et ordinateur, vérifier les performances, la navigation clavier et la compréhension des
quatre zones, puis décider si un rendu WebGL apporterait une amélioration utile. En
parallèle, conserver le contrat de données et le workflow manuel comme fondation. Ne pas
brancher voix, recherche Web ni modèle avant d'avoir validé les parcours, les exigences de
confidentialité et les budgets avec l'utilisateur.

## Streaming et mémoire de conversation

`POST /api/assistant` accepte `stream: true` (le Worker relaie le flux SSE d'OpenRouter) et `history` (6 messages max, 700 caractères chacun, rôles `user`/`assistant`, nettoyés par `cleanHistory`). Le client tamponne les lignes `data:`, ignore les commentaires, rend le Markdown de façon progressive et garde l'historique en mémoire de page uniquement.

## Aperçu des sources (`GET /api/preview`)

Le Worker récupère `og:title`, `og:description`, `og:image`, l'icône et `site_name` d'une source pour la carte de survol. Garde-fous contre le SSRF : HTTPS public uniquement (IP, localhost et ports refusés, erreur 400), 4 redirections au plus, chacune revérifiée, lecture plafonnée à 256 Ko, limite de 40 requêtes par minute et par IP, cache 24 h (`caches.default`). Certains sites anti-robot ne renvoient que l'icône.

## Historique des questions

Les 10 dernières questions sont stockées côté navigateur (`localStorage`, clé `iaevolution-question-history`), jamais transmises à IAeVolution ; l'utilisateur peut les effacer.

## Parcours visuels

- `journeys.js` pilote les sept parcours (`[data-journey]`) : onglets, étapes, lecture automatique de 4,5 s et écoute audio. Il reçoit de `app.js` les fonctions `speak` et `cancel`.
- `journey-art.js` exporte `renderJourneyArt(journeyId, index)` : 30 illustrations SVG sans texte, donc sans traduction.
- Écoute : `speakJourney` (`app.js`) traduit chaque partie de l'étape, choisit la voix locale préférée et enchaîne les étapes ; un jeton annule toute lecture périmée. Sans voix ou sans `speechSynthesis`, le bouton est masqué.
- Limite connue : l'encadré d'étape reste dans l'ancienne langue après un changement de langue jusqu'au prochain clic.
- Scène du hero : flux de données et balayages en SVG/CSS ; le texte SVG s'exprime en unités du viewBox avec `textLength` pour ne pas déborder.

## Page réseaux mondiaux

- `reseaux-mondiaux.js` (point d'entrée Vite `networks`) gère : bascule de mode de la carte, sélection de corridor (`map.dataset.focus` + `[data-corridor-detail]`), légende du câble (`svg.dataset.layer`), compteurs `[data-count]` et apparition au défilement via `IntersectionObserver` (désactivés avec `prefers-reduced-motion`).
- Le CSS de focus des corridors repose sur `.network-map[data-focus]` ; les paquets de données sont des `<animateMotion>` dans `g.map-packets`.
- Écoute : le texte est lu dans le DOM déjà traduit, avec `document.documentElement.lang` ; la voix suit la préférence `iaevolution:speech-voice`. Un jeton (`listenToken`) annule toute lecture périmée ; l'écoute s'arrête au changement de langue. Sans `speechSynthesis`, le bouton est masqué.
- La page appelle `initializeTranslation()` : les nouveaux textes doivent être dans le HTML pour être extraits par `npm run translations:extract`.

## Recherche Web de l'assistant (décembre 2026)

Première version de l'étape 6, sur demande explicite du visiteur : `POST /api/assistant` accepte `web: true` et ajoute l'outil serveur `openrouter:web_search` (en bêta chez OpenRouter). L'interface réunit les annotations `url_citation` et les liens Markdown de la réponse (`web-sources.js`), car la documentation ne décrit pas les annotations dans le flux Chat Completions. Un essai en production le 11 décembre 2026 confirme que les annotations arrivent dans `choices[0].delta.annotations` (une recherche, environ 0,008 $ avec Claude Haiku 5.5).

Reste à faire avant une ouverture large : évaluer la qualité et le coût sur davantage de questions et de modèles, plafond de dépense dans le compte OpenRouter, limite de débit partagée entre instances.

## Performance et navigation (décembre 2026)

- **Traductions à la demande.** `translation.js` charge `translations/<langue>.json` par `import.meta.glob` seulement pour la langue choisie ; la langue mémorisée est demandée dès l'évaluation du module. Un changement de langue plus récent annule l'application d'un chargement plus ancien. Hors ligne, les traductions éditoriales de `translation.js` restent disponibles. Mesure au build du 26 décembre 2026 : le lot de traductions passe de 2 249 Ko (743 Ko compressés) à 392 Ko (97 Ko), plus 55 à 71 Ko compressés pour la langue active.
- **Recherche globale.** `site-search-core.js` (pur, testé) classe les résultats : mots entiers au début d'un mot du titre, puis dans le titre, puis dans le texte ; tous les mots doivent être présents. `site-search.js` collecte le contenu du DOM à l'ouverture et révèle la cible (filtre de la veille, glossaire, onglet de parcours, recherche de sources). La boîte est un `<dialog>` natif (iOS Safari 15.4 ou plus).
- **Flux RSS.** Les dates imprécises (« septembre 2026 », « 2026 ») sont placées au premier jour de la période, à midi UTC, pour le tri ; la date lisible figure en tête de la description.
