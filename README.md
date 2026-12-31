# 🏛️ DeputyDex

> Base de données interactive des députés français

![nextjs](https://img.shields.io/badge/Next.js-16-black)
![typescript](https://img.shields.io/badge/TypeScript-3178C6)
![tailwind](https://img.shields.io/badge/TailwindCSS-38BDF8)
![license](https://img.shields.io/badge/license-AGPL--3.0-blue)

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=Deputydex_deputydex-app-web&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Deputydex_deputydex-app-web)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=Deputydex_deputydex-app-web&metric=coverage)](https://sonarcloud.io/summary/new_code?id=Deputydex_deputydex-app-web)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=Deputydex_deputydex-app-web&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=Deputydex_deputydex-app-web)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=Deputydex_deputydex-app-web&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=Deputydex_deputydex-app-web)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=Deputydex_deputydex-app-web&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=Deputydex_deputydex-app-web)
[![Duplicated Lines (%)](https://sonarcloud.io/api/project_badges/measure?project=Deputydex_deputydex-app-web&metric=duplicated_lines_density)](https://sonarcloud.io/summary/new_code?id=Deputydex_deputydex-app-web)

## 📊 Données

Sources :
- 🇫🇷 [Assemblée Nationale](https://data.assemblee-nationale.fr)

Le site n'accède à aucune base : il lit ses données dans une API séparée, `deputydex-api`. Elles sont calculées chaque jour par l'ETL [`deputydex-etl`](https://github.com/Deputydex/deputydex-etl).

## 🚀 Stack Technique

- **Framework**: Next.js 16 + TypeScript
- **Styling**: Tailwind CSS
- **Data**: `deputydex-api`, par des gateways (`app/(ui)/gateways`)

## 🛠️ Développement Local

```bash
# Installation
npm install

# .env.local, facultatif :
# DEPUTYDEX_API_URL=http://127.0.0.1:4000   adresse de l'API (celle-ci par défaut), lue au build et au démarrage

# Dev server (127.0.0.1)
npm run dev
```

### Autres commandes

```bash
npm run build            # next build
npm run start             # démarre le build de prod (nécessite un build préalable)
npm run lint               # eslint
npm test                    # jest
npm run test:watch          # jest --watch
npm run test:coverage       # jest --coverage
```

### Analyse du bundle

L'analyseur de bundle de Next (Turbopack) donne le poids du JS par route et la chaîne d'import de chaque module.

```bash
npm run analyze          # interface interactive sur http://localhost:4000
npm run analyze:report   # rapport Markdown dans .next/diagnostics/analyze/rapport.md
```

`analyze:report` enregistre un snapshot `courant`, l'exporte (`next analyze export`) et le résume avec `scripts/bundle-report.mjs` : JS initial par page, composition du JS commun, paquets les plus lourds. Pour comparer avant/après une optimisation, copier le rapport de chaque état.

Comme `npm run build`, ne pas lancer l'analyse dans une copie de travail où `npm run dev` tourne : utiliser un `git worktree`.

## 🔁 CI/CD

`.github/workflows/ci.yml` tourne sur chaque push vers `main` :

```
lint + test → build → trigger deploy prod (deputydex-infrastructure)
```

Chaque étape dépend de la précédente : si les tests ou le build échouent, le déploiement prod n'est jamais déclenché. Le déploiement Vercel (preview) n'est plus lancé automatiquement : il se déclenche à la main (Actions > « CI + Trigger prod deploy » > Run workflow, sur n'importe quelle branche) et ne bloque jamais la prod. Ce pipeline ne gère que le déploiement de l'app — pas le rafraîchissement des données (voir ci-dessus).

## 📚 Documentation d'architecture

- [`CLAUDE.md`](./CLAUDE.md) — vue d'ensemble de l'architecture, commandes, conventions
- [`docs/1.CLEAN-ARCHI.md`](./docs/1.CLEAN-ARCHI.md)
- [`docs/3.COMPONENT-LIBRARY_client_side.md`](./docs/3.COMPONENT-LIBRARY_client_side.md)
- [`docs/4.CONFIG-DRIVEN_client_side.md`](./docs/4.CONFIG-DRIVEN_client_side.md)
- [`docs/5.API-CACHE-STRATEGY.md`](./docs/5.API-CACHE-STRATEGY.md)

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésite pas à :
- 🐛 Signaler des bugs
- 💡 Proposer des features
- 🔧 Soumettre des PRs

Voir [`CONTRIBUTING.md`](./CONTRIBUTING.md) pour le détail (setup, standards
de code, licence des contributions).

## 📜 Licence

Le code source de ce dépôt est disponible sous [GNU AGPL-3.0](./LICENSE) — code source
disponible, forkable et réutilisable, avec obligation de republier le code
de toute version modifiée déployée publiquement.

Ne sont **pas** couverts par cette licence : le nom « Députédex », son logo
et son identité visuelle (protégés séparément, pas de réutilisation sans
autorisation), ainsi que les contenus éditoriaux propres au site. Voir
[`NOTICE.md`](./NOTICE.md) pour le détail du périmètre, et la page
[Mentions légales](https://deputedex.fr/mentions-legales) pour la version
publique de ces informations.
