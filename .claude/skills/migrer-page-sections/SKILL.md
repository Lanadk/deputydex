---
name: migrer-page-sections
description: Migrer une page config-driven (config.ts + registry.ts(x)) vers une section par fichier rangée par onglet, sur le modèle de groupes/[code]. Utiliser quand on demande de migrer, découper ou réorganiser les sections d'une page (deputes/[uid], scrutins/[uid], statistics…).
---

# Migrer une page vers `sections/<onglet>/<thème>.sections.ts`

Modèle de référence : `app/(ui)/(views)/(db)/groupes/[code]/` (PR #295). Ouvre-le en cas de doute plutôt que de deviner.

## Cible

```
<page>/
├── config.ts                 n'assemble que les onglets (TabDefinition<PageSection>[] + flatMap)
├── apercu/                   logique de l'en-tête seulement (score.ts, badges.ts + tests)
└── sections/
    ├── <page>-params.types.ts   type des params partagé par les sections
    └── <onglet>/                un dossier par onglet de config.ts
        ├── <thème>.sections.ts  export const X_SECTION = defineSection({...})
        ├── <thème>.formules.ts  si la section a des formules
        └── <thème>.sections.test.ts  tests de cette section
```

Un fichier de section contient, dans cet ordre : imports, registries locaux (`const CARDS = {...} satisfies Record<string, RegistryEntry<CardConfig>>;`, idem `CHARTS`, `TABLES`, `ACTIVITY_CALENDARS`…), helpers locaux (`const card = makeRegistryHelper(CARDS, "CardConfig");`), puis la section. Plus de `registry.ts(x)` de page. Imports absolus `@/app/...`. Le code est repris **tel quel** : on déplace, on ne réécrit pas.

## Règles d'économie (obligatoires)

- **Ne lis pas `config.ts` / `registry.tsx` en entier.** Prends le plan avec :
  `git grep -n -E 'defineSection|^\s+id: |^(export )?const |satisfies|^\s+[''"][a-z0-9-]+[''"]: \{|^\];' -- "<page>/config.ts" "<page>/registry.tsx"`
  (dans le pathspec, `[uid]` s'écrit `[[]uid]` ; ~70 lignes pour `deputes/[uid]`), puis lis seulement les petites plages ambiguës (Read avec offset/limit).
- **Ne réécris pas le code à la main** : écris un `plan.json` dans le scratchpad et lance
  `powershell -NoProfile -File .claude/skills/migrer-page-sections/split-sections.ps1 -Plan <plan.json>`
  (format en tête du script ; les numéros de ligne sont ceux d'avant l'exécution). Tu n'écris que les en-têtes (imports, `const CARDS = {`, `export const X_SECTION = defineSection({`) via `header` / `text`.
- **Vérifie sans relire** :
  `powershell -NoProfile -File .claude/skills/migrer-page-sections/check-lines.ps1 -Page "<page>"`
  Chaque ligne listée doit être de la structure ou du code mort retirés volontairement ; sinon, il manque du code.
- Corrige les erreurs `tsc` une par une avec Edit, sans relire les fichiers entiers.
- Sorties de commandes filtrées (résumés seulement, cf. « Vérifications »).

## Étapes = commits (un par sujet, message en français, sans Co-Authored-By)

0. Branche depuis `main` à jour : `refactor/<page>-sections`. Une page par branche/PR, jamais empilée.
1. `refactor(<page>): retirer le code mort de la fiche <page>` — entrées de registry sans bloc, données calculées jamais affichées, exports importés nulle part (vérifier avec `git grep` avant de supprimer). Sauter s'il n'y a rien.
2. `refactor(<page>): un fichier par section dans la fiche <page>` — création des fichiers de section (directement dans `sections/<onglet>/`), `config.ts` réduit aux onglets, `registry.tsx` supprimé, tests de section déplacés à côté de leur section (`git mv` pour les `.formules.ts`). Lancer `check-lines.ps1`.
3. `refactor(<page>): ranger le score et les badges de l'en-tête dans apercu/` — seulement si la page a ce genre de fichiers d'en-tête (`git mv`, puis corriger les imports).
4. Docs si besoin (`docs/4.CONFIG-DRIVEN_client_side.md`, commentaires citant l'ancien chemin : `git grep -n "<page>/registry\|<page>/config"`).

Si l'étape 2 est simple, on peut créer d'emblée les dossiers d'onglet (pas de commit séparé « par onglet »).

## Vérifications (avant chaque commit)

```powershell
npx eslint | Select-String "problem"
npm run -s check:conventions | Select-Object -Last 1
(npx tsc --noEmit -p . | Select-String "error TS" | Select-String -NotMatch "^\.next" | Measure-Object).Count
npx jest 2>&1 | Select-String -Pattern "^(Tests|Test Suites):|^FAIL"
```
Attendu : 0 erreur eslint (4 warnings préexistants), aucune violation, 0 erreur tsc, tous les tests verts, **même nombre de tests qu'avant** (le noter au départ). Entre deux étapes, `npx jest "<page>"` suffit.

## Pièges connus

- PowerShell : chemins avec `[uid]` / `[code]` → `-LiteralPath` ou `[IO.File]` ; pathspec git → `[[]uid]`. Pas de `\"` dans une chaîne entre guillemets doubles : mettre les scripts dans un `.ps1` du scratchpad.
- Écriture de fichiers : `[IO.File]::WriteAllText($p, $t, (New-Object Text.UTF8Encoding $false))` (pas de BOM).
- Tests : les nombres fr-FR contiennent U+202F (espace fine insécable). Ne retape jamais une chaîne attendue : déplace le bloc de test avec `split-sections.ps1`.
- Un test qui `jest.mock` `<page>/config` continue de marcher si `config.ts` garde ses exports (`X_ONGLETS`, `X_SECTIONS`).
- ESLint ARCH-14 s'applique aux `*.sections.ts` : `defineSection` obligatoire, pas de `as unknown as`, pas de `gatewayFn` écrit à la main.
- Ne pas pousser ni ouvrir de PR sans qu'on le demande.

## Fin

Rapport court : commits, résultats des vérifications, sortie de `check-lines.ps1` (lignes retirées volontairement), ce qui n'a pas été vérifié (navigateur). Puis demander si on pousse / ouvre la PR.
