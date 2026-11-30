// Contenu du portfolio. Chaque chiffre vient d'une source (CV, README des dépôts, certificats, fiche DSCS).
export type Lang = "fr" | "en";
export type T = { fr: string; en: string };
const t = (fr: string, en: string): T => ({ fr, en });

export const profile = {
  name: "Said Mhamdi",
  role: t("Élève ingénieur BI & Data · Full-Stack", "BI & Data Engineering Student · Full-Stack"),
  tagline: t("Je rends la donnée réelle avant de la rendre intelligente.", "I make data real before I make it intelligent."),
  pitch: t(
    "Élève ingénieur en informatique à ESPRIT, spécialité Business Intelligence. Je construis des plateformes de données où chaque chiffre est prouvé : API sécurisées, tableaux de bord, traçabilité, tests automatisés.",
    "Computer engineering student at ESPRIT, majoring in Business Intelligence. I build data platforms where every number is proven: secure APIs, dashboards, traceability, automated tests."
  ),
  location: t("Tunis, Tunisie", "Tunis, Tunisia"),
  status: t("Ouvert aux opportunités BI / Data / Full-Stack", "Open to BI / Data / Full-Stack opportunities"),
  email: "mhamdisaid89@gmail.com",
  github: "https://github.com/Said-MHD",
  linkedin: "https://www.linkedin.com/in/said-mhamdi-6785a820a",
  cv: "/Said_Mhamdi_CV_EN.pdf",
};

export const kpis: { value: number; suffix?: string; label: T; source: T }[] = [
  { value: 3841, label: t("tests backend automatisés", "automated backend tests"), source: t("DSCS", "DSCS") },
  { value: 151, label: t("opérations d'API", "API operations"), source: t("DSCS · 19 routeurs", "DSCS · 19 routers") },
  { value: 4, label: t("certifications", "certifications"), source: t("Cisco · AWS · Hashgraph · BI", "Cisco · AWS · Hashgraph · BI") },
  { value: 3, label: t("stages", "internships"), source: t("ALLIANCE · ESPRIT · BNA", "ALLIANCE · ESPRIT · BNA") },
];

export type Project = {
  id: string; title: string; kind: T; year: string; oneLiner: T; stack: string[];
  metrics: { v: string; l: T }[]; challenge: T; role: T; decisions: T[]; result: T;
  links: { label: string; href: string }[]; featured?: boolean; private?: boolean; madeAt: string; cat?: "data" | "web" | "tools"; demo?: string;
};

export const projects: Project[] = [
  {
    id: "dscs", cat: "data", featured: true, private: true, year: "2026", madeAt: "Tukhnanutha",
    title: "DSCS · Tukhnanutha Dashboard",
    kind: t("Projet de fin d'études · Plateforme de supervision", "Final-year project · Supervision platform"),
    oneLiner: t("Le cockpit stratégique d'un groupe : entités, KPI, finance, risques, conformité, audit.", "A group's strategic cockpit: entities, KPIs, finance, risk, compliance, audit."),
    stack: ["FastAPI", "PostgreSQL 16", "SQLAlchemy 2", "Alembic", "Next.js 16", "React 19", "TypeScript", "Docker", "Caddy", "Playwright", "OpenAPI"],
    metrics: [
      { v: "3 841", l: t("tests backend", "backend tests") },
      { v: "126", l: t("tests de bout en bout (Playwright)", "end-to-end tests (Playwright)") },
      { v: "151", l: t("opérations d'API", "API operations") },
      { v: "41", l: t("migrations Alembic", "Alembic migrations") },
    ],
    challenge: t(
      "Donner à une direction une vue de pilotage fiable, sans jamais afficher un chiffre fabriqué comme s'il était réel.",
      "Give management a reliable steering view, without ever showing a fabricated number as if it were real."
    ),
    role: t("Conception, architecture, développement backend et frontend, sécurité, tests.", "Design, architecture, backend and frontend development, security, testing."),
    decisions: [
      t("Journal d'audit en ajout seul, chaîné par empreinte SHA-256 et partitionné par mois (124 codes d'action).", "Append-only audit log, SHA-256 hash-chained and partitioned by month (124 action codes)."),
      t("Sessions révocables : jeton d'accès 15 min, rafraîchissement rotatif 12 h avec détection de réutilisation.", "Revocable sessions: 15-min access token, 12-h rotating refresh with reuse detection."),
      t("RBAC appliqué côté serveur, rôles PostgreSQL à moindre privilège, TLS vers la base.", "Server-side RBAC, least-privilege PostgreSQL roles, TLS to the database."),
      t("Ingestion traçable : sources déclarées, empreinte, quarantaine motivée, provenance par ligne. Une donnée simulée ne peut jamais passer pour réelle.", "Traceable ingestion: declared sources, fingerprint, justified quarantine, per-row provenance. Simulated data can never pass as real."),
    ],
    result: t("Version 0.37, pilote sous Docker Compose avec passerelle HTTPS ; chaque chiffre de la documentation est relu contre sa source.", "Version 0.37, Docker Compose pilot behind an HTTPS gateway; every number in the docs is checked against its source."),
    links: [],
  },
  {
    id: "saidsense", cat: "tools", featured: true, private: true, year: "2026", madeAt: "Personnel",
    title: "SaidSense",
    kind: t("IA appliquée · Outil personnel", "Applied AI · Personal tool"),
    oneLiner: t("Un copilote de réunion qui entend la question, en français ou en derja, et propose une réponse vérifiée dans le code.", "A meeting copilot that hears the question, in French or Tunisian Arabic, and suggests an answer checked against the code."),
    stack: ["Python", "Whisper large-v3-turbo", "CUDA", "WASAPI loopback", "LLM (Claude / OpenAI / Ollama)", "Tkinter"],
    metrics: [
      { v: "< 1 s", l: t("transcription sur GPU", "GPU transcription") },
      { v: "~5 s", l: t("pour une réponse", "to an answer") },
      { v: "FR + derja", l: t("langues comprises", "languages understood") },
      { v: "7", l: t("moteurs d'IA au choix", "pluggable AI engines") },
    ],
    challenge: t("Répondre vite et juste pendant une soutenance, sans que l'outil soit visible dans le partage d'écran.", "Answer fast and right during a defense, without the tool showing in the screen share."),
    role: t("Conception et développement complet.", "End-to-end design and development."),
    decisions: [
      t("Écoute du son du PC (pas du micro) et transcription locale avec Whisper sur la carte graphique.", "Listens to PC audio (not the mic) and transcribes locally with Whisper on the GPU."),
      t("Une reformulation garde la même réponse ; une nouvelle question la remplace tout de suite.", "A rephrased question keeps the same answer; a new one replaces it at once."),
      t("Chaque réponse sur le projet est vérifiée dans le dépôt : ✅ confirmée ou ✏️ précision.", "Every project answer is checked in the repository: ✅ confirmed or ✏️ correction."),
      t("Moteurs en relais : si l'un tombe (pas de clé, pas d'Internet), le suivant répond.", "Engines in relay: if one fails (no key, no Internet), the next one answers."),
    ],
    result: t("Utilisé en conditions réelles lors d'une réunion de restitution technique.", "Used live during a technical review meeting."),
    links: [],
  },
  {
    id: "greenflux", demo: "greenflux", cat: "data", featured: true, year: "2025", madeAt: "Équipe",
    title: "Green Flux · Portail SAP",
    kind: t("Portail BI · SAP MM / PM", "BI portal · SAP MM / PM"),
    oneLiner: t("Un portail Angular qui ouvre à chaque profil SAP (achats, maintenance) son propre rapport Power BI.", "An Angular portal that opens each SAP profile (purchasing, maintenance) its own Power BI report."),
    stack: ["Angular 19", "TypeScript", "Power BI Embedded", "SAP MM / PM", "GitHub Actions", "Playwright"],
    metrics: [
      { v: "22", l: t("vérifications navigateur réussies", "browser checks passing") },
      { v: "2", l: t("modules SAP : MM et PM", "SAP modules: MM and PM") },
      { v: "En ligne", l: t("publié sur GitHub Pages", "live on GitHub Pages") },
    ],
    challenge: t("Donner à chaque profil l'accès direct à son tableau de bord, sans exposer les rapports des autres.", "Give each profile direct access to its dashboard, without exposing the others' reports."),
    role: t("Reprise du portail : connexion, routes protégées par rôle, page d'accueil, nettoyage du gabarit, publication automatique.", "Portal rework: sign-in, role-guarded routes, home page, template clean-up, automated publishing."),
    decisions: [
      t("Gardes de route par rôle, avec retour à la page demandée après la connexion.", "Role-based route guards, returning to the requested page after sign-in."),
      t("Pages de démonstration du gabarit supprimées : il ne reste que ce qui sert.", "Template demo pages removed: only what is used remains."),
      t("Publication par workflow GitHub Pages et routage compatible hébergement statique.", "Publishing through a GitHub Pages workflow, with routing that works on static hosting."),
    ],
    result: t("En ligne, 22 vérifications de bout en bout réussies dans un vrai navigateur.", "Live, with 22 end-to-end checks passing in a real browser."),
    links: [{ label: "Démo", href: "https://said-mhd.github.io/greenflux/" }, { label: "GitHub", href: "https://github.com/Said-MHD/greenflux" }],
  },
  {
    id: "saidkeep", demo: "saidkeep", cat: "tools", year: "2026", madeAt: "Personnel",
    title: "SaidKeep",
    kind: t("Extension navigateur · Vie privée", "Browser extension · Privacy"),
    oneLiner: t("Une extension Chrome / Brave qui garde une copie locale de l'historique et retrouve les pages supprimées.", "A Chrome / Brave extension that keeps a local copy of your history and recovers deleted pages."),
    stack: ["JavaScript", "Chrome MV3", "IndexedDB", "Playwright", "Node test"],
    metrics: [
      { v: "11", l: t("vérifications dans Chromium", "checks in Chromium") },
      { v: "12", l: t("tests unitaires", "unit tests") },
      { v: "0", l: t("donnée envoyée sur Internet", "bytes sent online") },
    ],
    challenge: t("Retrouver une page effacée de l'historique, sans que rien ne quitte l'ordinateur.", "Recover a page erased from history, without anything leaving the computer."),
    role: t("Conception et développement complet.", "End-to-end design and development."),
    decisions: [
      t("Écoute des suppressions d'historique et copie locale dans IndexedDB.", "Listens to history deletions and keeps a local copy in IndexedDB."),
      t("Restauration d'une page dans l'historique en un clic.", "One-click restore of a page into history."),
      t("Aucune connexion réseau autorisée par la politique de sécurité ; navigation privée exclue.", "No network connection allowed by the security policy; private browsing excluded."),
    ],
    result: t("Testée dans un vrai Chromium : 11 vérifications et 12 tests unitaires réussis.", "Tested in a real Chromium: 11 checks and 12 unit tests passing."),
    links: [{ label: "GitHub", href: "https://github.com/Said-MHD/web_prjt" }],
  },
  {
    id: "saidpendu", demo: "pendu", cat: "tools", year: "2026", madeAt: "Personnel", private: true,
    title: "SaïdPendu",
    kind: t("Jeu en C · Terminal", "C game · Terminal"),
    oneLiner: t("Le jeu du pendu en C : trois niveaux, mode deux joueurs et meilleur score sauvegardé.", "Hangman in C: three levels, two-player mode and a saved high score."),
    stack: ["C11", "Makefile", "zig cc"],
    metrics: [
      { v: "27", l: t("tests", "tests") },
      { v: "196", l: t("mots", "words") },
      { v: "0", l: t("avertissement du compilateur", "compiler warnings") },
    ],
    challenge: t("Écrire un C propre, testé et portable, qui compile sans aucun avertissement sur Windows et Linux.", "Write clean, tested, portable C that compiles with zero warnings on Windows and Linux."),
    role: t("Conception et développement complet.", "End-to-end design and development."),
    decisions: [
      t("Modules séparés : jeu, dictionnaire, affichage, score.", "Separate modules: game, dictionary, display, score."),
      t("Compilation stricte : tout avertissement est une erreur.", "Strict build: every warning is an error."),
      t("Dictionnaire dans un fichier texte, modifiable sans recompiler.", "Dictionary in a text file, editable without recompiling."),
    ],
    result: t("27 tests réussis, partie complète jouée, version Linux compilée depuis Windows.", "27 tests passing, a full game played, Linux build cross-compiled from Windows."),
    links: [],
  },
  {
    id: "github-bot", demo: "githubbot", cat: "tools", year: "2026", madeAt: "Personnel", title: "GitHub Workflow Bot",
    kind: t("Outil développeur · CLI", "Developer tooling · CLI"),
    oneLiner: t("Génère un squelette de projet Python, propose des messages de commit et les commandes Git exactes.", "Generates a Python project skeleton, suggests commit messages and the exact Git commands."),
    stack: ["Python", "Conventional Commits", "CLI"],
    metrics: [{ v: "0", l: t("dépendance externe", "external dependency") }],
    challenge: t("Publier vite un petit projet propre, sans oublier les étapes.", "Ship a small, clean project fast, without forgetting steps."),
    role: t("Développement complet.", "Full development."),
    decisions: [t("Bibliothèque standard uniquement, architecture modulaire testable.", "Standard library only, modular and testable architecture.")],
    result: t("Utilisable en commande directe ou via un menu interactif.", "Usable as direct commands or through an interactive menu."),
    links: [{ label: "GitHub", href: "https://github.com/Said-MHD/github-bot" }],
  },
  {
    id: "wakkel", cat: "web", year: "2023", madeAt: "ESPRIT", title: "Wakkel Food",
    kind: t("Application web dynamique", "Dynamic web application"),
    oneLiner: t("Plateforme de restauration avec espace d'administration et système de réservation.", "Restaurant platform with an admin panel and a booking system."),
    stack: ["Symfony", "PHP", "Twig", "MySQL", "JavaScript"],
    metrics: [{ v: "633", l: t("fichiers suivis (au lieu de 39 601)", "tracked files (down from 39,601)") }],
    challenge: t("Gérer menus, réservations, commandes et administration dans une seule application.", "Handle menus, bookings, orders and administration in one app."),
    role: t("Module Commandes : CRUD, export PDF, statistiques, recherche, tri et pagination. Base relationnelle et logique backend.", "Orders module: CRUD, PDF export, statistics, search, sorting and pagination. Relational database and backend logic."),
    decisions: [
      t("Modèle relationnel normalisé et panneau d'administration dédié.", "Normalized relational model and a dedicated admin panel."),
      t("Dépôt assaini : dépendances et fichiers générés sortis du suivi, secret de l'application retiré.", "Repository cleaned: dependencies and generated files untracked, app secret removed."),
    ],
    result: t("Projet académique livré en équipe.", "Academic team project, delivered."),
    links: [{ label: "GitHub", href: "https://github.com/Said-MHD/Wakkel_Food" }],
  },
  {
    id: "pidev", cat: "web", year: "2024", madeAt: "ESPRIT", title: "PiDev · Web & Desktop",
    kind: t("Système de gestion multi-plateforme", "Multi-platform management system"),
    oneLiner: t("Système de gestion web et bureau avec tableaux de bord statistiques et recherche intelligente.", "Web and desktop management system with statistical dashboards and smart search."),
    stack: ["Java", "JavaFX", "Symfony", "MySQL", "JUnit 5", "Maven"],
    metrics: [{ v: "15", l: t("tests JUnit", "JUnit tests") }, { v: "9", l: t("défauts corrigés", "bugs fixed") }],
    challenge: t("Offrir les mêmes données sur le web et sur le bureau.", "Serve the same data on web and desktop."),
    role: t("Tableaux de bord, visualisation et modèles de données.", "Dashboards, visualization and data models."),
    decisions: [
      t("Base partagée entre client web et client JavaFX.", "Shared database between web and JavaFX clients."),
      t("Requêtes préparées partout : plus d'injection SQL possible.", "Prepared statements everywhere: no more SQL injection."),
      t("Identifiants de la base sortis du code, validation des saisies testée.", "Database credentials moved out of the code, input validation tested."),
    ],
    result: t("Livré à ESPRIT, puis repris : recherche, filtre par statut, statistiques, script SQL et 15 tests JUnit.", "Delivered at ESPRIT, then reworked: search, status filter, statistics, SQL script and 15 JUnit tests."),
    links: [{ label: "GitHub", href: "https://github.com/Said-MHD/PiDev-javaFx" }],
  },
  {
    id: "organizer", demo: "organizer", cat: "tools", year: "2026", madeAt: "Personnel", title: "Smart File Organizer",
    kind: t("Automatisation · CLI", "Automation · CLI"),
    oneLiner: t("Range automatiquement un dossier en désordre par catégories, sans écraser de doublon.", "Automatically sorts a messy folder into categories, duplicate-safe."),
    stack: ["Python"], metrics: [],
    challenge: t("Remettre de l'ordre dans Téléchargements en une commande.", "Tidy up Downloads in one command."),
    role: t("Développement complet.", "Full development."),
    decisions: [t("Détection du type de fichier et gestion sûre des noms en double.", "File-type detection and safe handling of duplicate names.")],
    result: t("Outil prêt à l'emploi.", "Ready-to-use tool."),
    links: [{ label: "GitHub", href: "https://github.com/Said-MHD/smart-file-organizer" }],
  },
];

export const experience: { when: string; title: T; org: string; place: T; points: T[]; stack: string[] }[] = [
  {
    when: "2026", title: t("Projet de fin d'études · Ingénieur full-stack & data", "Final-year project · Full-stack & data engineer"), org: "Tukhnanutha",
    place: t("Tunisie", "Tunisia"),
    points: [t("Conception et livraison de DSCS, la plateforme de supervision stratégique du groupe.", "Designed and shipped DSCS, the group's strategic supervision platform.")],
    stack: ["FastAPI", "PostgreSQL", "Next.js", "TypeScript", "Docker"],
  },
  {
    when: "07/2025 – 09/2025", title: t("Stagiaire développement logiciel & IA", "Software & AI Development Intern"), org: "ALLIANCE Tunisia",
    place: t("Tunisie", "Tunisia"),
    points: [
      t("Solutions d'IA en Python et développement backend.", "Python-based AI solutions and backend development."),
      t("Fonctionnalités full-stack, flux Git / GitLab.", "Full-stack features, Git / GitLab workflows."),
      t("Déploiement cloud avec AWS Chalice et Docker.", "Cloud deployment with AWS Chalice and Docker."),
    ],
    stack: ["Python", "AWS Chalice", "Docker", "GitLab"],
  },
  {
    when: "07/2023 – 09/2023", title: t("Assistant administratif & données", "Administrative & Data Assistant"), org: "ESPRIT",
    place: t("Ariana, Tunisie", "Ariana, Tunisia"),
    points: [
      t("Gestion et validation de gros volumes de données étudiantes.", "Managed and validated large volumes of student data."),
      t("Coordination entre services académiques et financiers ; reporting structuré.", "Coordinated academic and finance departments; structured reporting."),
    ],
    stack: ["Data Analysis", "Reporting"],
  },
  {
    when: "07/2022 – 08/2022", title: t("Stagiaire opérations bancaires", "Banking Operations Intern"), org: "Banque Nationale Agricole (BNA)",
    place: t("Sidi Bouzid, Tunisie", "Sidi Bouzid, Tunisia"),
    points: [t("Création d'un outil interne de suivi des demandes.", "Built an internal request-tracking tool."), t("Gestion des comptes et des transactions clients.", "Managed customer accounts and transactions.")],
    stack: [],
  },
];

export const education = {
  title: t("Diplôme national d'ingénieur en informatique · option ERP-BI", "National Engineering Degree in Computer Engineering · ERP-BI track"),
  org: "ESPRIT — École Supérieure Privée d'Ingénierie et de Technologies", when: "2021 – 2026",
};

export const leadership: { when: string; title: T; org: string }[] = [
  { when: "2022 – 2024", title: t("Vice-président RH puis assistant RH : recrutement, intégration", "VP HR, then HR Assistant: recruitment, onboarding"), org: "Tunivisions GCEM ESPRIT & ESB" },
  { when: "2021 – 2025", title: t("Membre actif : ateliers, initiatives étudiantes", "Active member: workshops, student initiatives"), org: "IEEE · Securinets · ACMD" },
];

export type Cert = { id: string; name: string; issuer: string; date: string; hours?: string; pdf: string; verify?: string; badge?: string; tags: string[] };
export const certifications: Cert[] = [
  { id: "aws", name: "AWS Academy Graduate — Cloud Foundations", issuer: "Amazon Web Services", date: "2025-12-09", hours: "20 h", pdf: "/certs/aws-cloud-foundations.pdf", verify: "https://www.credly.com/go/vLlo8OXq", badge: "/certs/aws-badge.webp", tags: ["Cloud", "AWS"] },
  { id: "hashgraph", name: "Hashgraph Developer Course", issuer: "The Hashgraph Association", date: "2025-11-11", pdf: "/certs/hashgraph-developer.pdf", tags: ["Blockchain", "Hedera"] },
  { id: "ccna", name: "CCNAv7 : Switching, Routing & Wireless Essentials", issuer: "Cisco Networking Academy", date: "2024-09-10", pdf: "/certs/cisco-ccna-srwe.pdf", tags: ["Réseaux / Networking"] },
  { id: "bi", name: "Business Intelligence", issuer: "T3alem", date: "", pdf: "/certs/t3alem-bi.pdf", tags: ["BI"] },
];

export const skills: { group: T; items: string[] }[] = [
  { group: t("Données & BI", "Data & BI"), items: ["SQL", "PostgreSQL", "MySQL", "MongoDB", "Power BI", "Tableau", "Data Analysis"] },
  { group: t("Backend", "Backend"), items: ["Python", "FastAPI", "SQLAlchemy", "Spring Boot", "Symfony", "Java", "PHP", "REST"] },
  { group: t("Frontend", "Frontend"), items: ["TypeScript", "React", "Next.js", "Angular", "HTML5", "CSS3"] },
  { group: t("Cloud & DevOps", "Cloud & DevOps"), items: ["Docker", "AWS", "AWS Chalice", "Git", "GitHub Actions", "GitLab"] },
  { group: t("IA", "AI"), items: ["Whisper", "LLM", "Python ML"] },
  { group: t("Qualité & sécurité", "Quality & security"), items: ["Pytest", "Playwright", "RBAC", "Audit trail", "OpenAPI"] },
];

export const languages: { name: T; level: T }[] = [
  { name: t("Arabe", "Arabic"), level: t("Langue maternelle", "Native") },
  { name: t("Français", "French"), level: t("B2", "B2") },
  { name: t("Anglais", "English"), level: t("B2", "B2") },
];

// Réponses de l'assistant « Ask Said » (hors ligne, par mots-clés).
export const faq: { keys: string[]; a: T }[] = [
  { keys: ["dscs", "pfe", "tukhnanutha", "projet", "project", "final"], a: t("Mon PFE, c'est DSCS : la plateforme de supervision du groupe Tukhnanutha. FastAPI, PostgreSQL et Next.js, 3 841 tests backend, et un audit chaîné par empreinte. Voir la section Projets.", "My final-year project is DSCS: the Tukhnanutha group's supervision platform. FastAPI, PostgreSQL and Next.js, 3,841 backend tests, and a hash-chained audit log. See Projects.") },
  { keys: ["stack", "tech", "technolog", "langage", "language", "outil", "tool"], a: t("Python / FastAPI et PostgreSQL côté serveur, TypeScript / React / Next.js côté interface, Docker pour livrer, Power BI et SQL pour l'analyse.", "Python / FastAPI and PostgreSQL on the server, TypeScript / React / Next.js on the front, Docker to ship, Power BI and SQL for analysis.") },
  { keys: ["certif", "aws", "cisco", "ccna", "blockchain", "hashgraph"], a: t("4 certifications : AWS Cloud Foundations, Hashgraph Developer, Cisco CCNAv7 SRWE et Business Intelligence. Chacune a son PDF, et AWS est vérifiable sur Credly.", "4 certifications: AWS Cloud Foundations, Hashgraph Developer, Cisco CCNAv7 SRWE and Business Intelligence. Each has its PDF; AWS is verifiable on Credly.") },
  { keys: ["stage", "intern", "experience", "expérience", "alliance", "bna", "travail", "work"], a: t("Trois stages : IA et backend chez ALLIANCE Tunisia (2025), données chez ESPRIT (2023), opérations bancaires à la BNA (2022). Plus mon PFE chez Tukhnanutha.", "Three internships: AI and backend at ALLIANCE Tunisia (2025), data at ESPRIT (2023), banking operations at BNA (2022). Plus my final-year project at Tukhnanutha.") },
  { keys: ["bi", "data", "donnée", "dashboard", "power", "kpi"], a: t("La BI est ma spécialité : modéliser la donnée, la fiabiliser, puis la montrer. Dans DSCS, aucun indicateur ne passe en « réel » sans source et provenance.", "BI is my major: model the data, make it reliable, then show it. In DSCS, no indicator goes 'real' without a source and provenance.") },
  { keys: ["ia", "ai", "whisper", "llm", "saidsense", "copilot"], a: t("SaidSense est mon copilote de réunion : Whisper sur GPU pour entendre (français et derja), un LLM pour répondre, et une vérification dans le code.", "SaidSense is my meeting copilot: Whisper on GPU to listen (French and Tunisian Arabic), an LLM to answer, and a check against the code.") },
  { keys: ["contact", "mail", "email", "linkedin", "embauche", "hire", "dispo", "available"], a: t("Écris-moi à mhamdisaid89@gmail.com ou sur LinkedIn. Je suis ouvert aux opportunités BI, Data et Full-Stack.", "Email me at mhamdisaid89@gmail.com or reach me on LinkedIn. I'm open to BI, Data and Full-Stack opportunities.") },
  { keys: ["cv", "resume", "télécharg", "download"], a: t("Mon CV est téléchargeable en haut de la page, bouton « CV ».", "My CV can be downloaded from the top of the page, 'CV' button.") },
  { keys: ["école", "school", "esprit", "étude", "study", "diplôme", "degree"], a: t("Élève ingénieur à ESPRIT (2021 – 2026), option ERP-BI.", "Engineering student at ESPRIT (2021 – 2026), ERP-BI track.") },
  { keys: ["langue", "language", "parle", "speak", "anglais", "english", "français", "french"], a: t("Arabe (maternelle), français B2, anglais B2.", "Arabic (native), French B2, English B2.") },
];

export const ui = {
  nav: { home: t("Accueil", "Home"), projects: t("Projets", "Projects"), experience: t("Parcours", "Journey"), certs: t("Certifications", "Certifications"), skills: t("Compétences", "Skills"), contact: t("Contact", "Contact") },
  viewProjects: t("Voir les projets", "View projects"), downloadCv: t("Télécharger le CV", "Download CV"), contactMe: t("Me contacter", "Contact me"),
  rows: t("1 ligne · 0,003 s", "1 row · 0.003 s"), caseStudy: t("Étude de cas", "Case study"), challenge: t("Le défi", "The challenge"),
  myRole: t("Mon rôle", "My role"), keyDecisions: t("Décisions clés", "Key decisions"), result: t("Résultat", "Result"),
  privateRepo: t("Dépôt privé · démo sur demande", "Private repo · demo on request"), close: t("Fermer", "Close"),
  education: t("Formation", "Education"), leadership: t("Engagement", "Leadership"), languages: t("Langues", "Languages"),
  verify: t("Vérifier", "Verify"), viewPdf: t("PDF", "PDF"), issuer: t("Organisme", "Issuer"), date: t("Date", "Date"),
  askTitle: t("Ask Said", "Ask Said"), askHint: t("Pose une question : projets, stack, certifs, stages…", "Ask anything: projects, stack, certs, internships…"),
  askHello: t("Salut ! Je réponds à la place de Said : projets, stack, certifs, stages, contact.", "Hi! I answer on Said's behalf: projects, stack, certs, internships, contact."),
  askUnknown: t("Je n'ai pas la réponse ici. Écris directement à Said : mhamdisaid89@gmail.com", "I don't have that answer here. Write to Said directly: mhamdisaid89@gmail.com"),
  palette: t("Aller à… (Ctrl K)", "Go to… (Ctrl K)"), contactTitle: t("Travaillons ensemble", "Let's work together"),
  contactText: t("Un stage, un poste, un projet de données à fiabiliser ? Je réponds sous 24 h.", "An internship, a role, a data project to make reliable? I reply within 24 h."),
  copy: t("Copier l'email", "Copy email"), copied: t("Copié ✓", "Copied ✓"), built: t("Conçu et développé par Said Mhamdi · React + TypeScript", "Designed and built by Said Mhamdi · React + TypeScript"),
  undated: t("non daté", "undated"), filter: t("Tous", "All"),
  featured: t("Projets phares", "Featured projects"), allProjects: t("Tous les projets", "All projects"),
  archive: t("Archive", "Archive"), archiveSub: t("Tous mes projets, du plus récent au plus ancien.", "All my projects, newest first."),
  year: t("Année", "Year"), project: t("Projet", "Project"), madeAt: t("Réalisé chez", "Made at"), builtWith: t("Technologies", "Built with"), link: t("Lien", "Link"),
  usedIn: t("Utilisé dans", "Used in"), skillsSub: t("Pas de jauges ni de pourcentages : chaque compétence renvoie à un projet ou une expérience réels.", "No gauges, no percentages: each skill points to a real project or job."),
  back: t("Retour aux projets", "Back to projects"), next: t("Projet suivant", "Next project"), prev: t("Projet précédent", "Previous project"),
  notFound: t("Cette page n'existe pas.", "This page doesn't exist."), home: t("Retour à l'accueil", "Back home"),
  lastCerts: t("Dernières certifications", "Latest certifications"), seeAll: t("Tout voir", "See all"),
  ctaBand: t("Un poste, un stage ou un projet de données ?", "A role, an internship or a data project?"),
  journeySub: t("Stages, projet de fin d'études, formation et engagement associatif.", "Internships, final-year project, education and student leadership."),
  certsSub: t("Chaque certificat a son PDF ; AWS est vérifiable en ligne.", "Each certificate has its PDF; AWS is verifiable online."),
  projectsSub: t("Des études de cas : le défi, mon rôle, mes décisions et le résultat.", "Case studies: the challenge, my role, my decisions and the result."),
  tryIt: t("À toi : tape une requête et appuie sur Entrée", "Your turn: type a query and press Enter"),
  run: t("Exécuter", "Run"), noRows: t("0 ligne", "0 rows"),
};
