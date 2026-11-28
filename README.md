# Said · Data Studio

Portfolio de **Said Mhamdi**, élève ingénieur BI & Data à ESPRIT. 👉 **https://said-mhd.github.io**

Un portfolio pensé comme un outil de données : l'accueil exécute une requête SQL qui renvoie mon profil, les sections sont des « fichiers » (`said.sql`, `projects.pbix`, `certifications.db`…), et les chiffres viennent de mes projets réels.

## Ce qu'il contient
- Projets en **études de cas** : défi, rôle, décisions clés, résultat, chiffres mesurés.
- **Certifications** sous forme de table, avec le PDF et le lien de vérification (Credly).
- Parcours, formation, engagement associatif, langues.
- **FR / EN**, mode clair / sombre, palette de commandes **Ctrl+K**, assistant **Ask Said** (hors ligne).

## Qualité
Lighthouse (mobile simulé) : **Performance 94 · Accessibilité 100 · Bonnes pratiques 100 · SEO 100**.
- Page **pré-rendue** à la construction : le contenu s'affiche avant le JavaScript.
- Polices embarquées (latin seulement), images WebP, données structurées `schema.org/Person`, `sitemap.xml`.
- Respecte « réduire les animations » du système.

## Développer
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vérification TypeScript + construction + pré-rendu
npm run preview
```
Audit : `powershell -File scripts/audit.ps1` (Lighthouse avec le Chromium de Playwright).
Le contenu est dans `src/data.ts` (FR et EN côte à côte). Chaque push sur `main` republie le site (GitHub Actions).

## Stack
React 19 · TypeScript · Vite 7 · CSS pur (variables, sans framework).