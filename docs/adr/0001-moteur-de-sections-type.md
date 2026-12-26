# ADR 0001 — Moteur de sections typé de bout en bout (`defineSection`)

- Statut : accepté, mis en œuvre
- Issue : #146

## Contexte

Dans le moteur config-driven (`docs/4.CONFIG-DRIVEN_client_side.md`), une section a :

- un `gatewayFn(params: Record<string, unknown>)` qui renvoie `Record<string, BlockDataWrapper>` ;
- des `blocks` qui désignent leur donnée par un id de type `string` (`card('kpi-x')`, `dataId: 'recit'`).

La compilation ne relie pas les deux. Résultat, une cinquantaine de `as unknown as` dans les configs :

| Configs | Casts |
|---|---|
| `groupes/[code]` | 5 |
| `deputes/[uid]` | 9 |
| `scrutins/[uid]` | 1 |
| thèmes de chiffres clés | ~36 |

Il faut y ajouter les `code as string` et `legislature as number` sur les paramètres.

Ces casts cachent des bugs :

- **Ids mal orthographiés**, qui ne fonctionnent que parce que la faute est recopiée des deux côtés : `chart-groupe-professions-gaterorie`, `kpi-groupe-average-scruttin-presence-legislature`.
- **Bloc sans donnée** : `card('kpi-last-votes')` est déclaré alors que sa donnée est commentée, et le bloc s'affiche vide sans erreur.
- **Forme de donnée non vérifiée** : rien n'empêche de donner une donnée de `kpi-bar-card` à une carte `kpi-card`.
- **Paragraphes dynamiques non typés** : `render(data)` reçoit `BlockDataWrapper | undefined` et le convertit lui-même.

## Décision

Un constructeur `defineSection`, dans `block-section/define-section.ts` (depuis : `app/(ui)/section-engine/core/define-section.ts`) :

```ts
defineSection({
    id: 'groupe-composition',
    label: 'Composition du groupe',
    icon: Users,
    cols: 4,
    fetch: async ({code, legislature}: GroupeParams) => {
        const composition = await groupesGateway.getGroupeComposition(code, legislature);
        return {
            'kpi-actif-members': {data: {label: 'membres actifs', value: formatValue(composition.countActifMembers)}},
            'chart-groupe-professions-categorie': {data: composition.professionCategories.data.map(/* … */)},
        };
    },
    blocks: [
        {type: 'card', colSpan: 1, config: card('kpi-actif-members')},
        {type: 'chart', colSpan: 4, config: chart('chart-groupe-professions-categorie')},
    ],
});
```

1. **La donnée est inférée** : `TData` est le type de retour de `fetch`, sans annotation ni cast. `TParams` est le type du paramètre de `fetch`.
2. **Ids contraints** : l'id d'un bloc doit être une clé de `TData`. Un bloc sans donnée ne compile pas.
3. **Forme exigée selon le type d'affichage** :
   - des tables `CardDataByType` et `ChartDataByType` associent chaque `displayType` à sa donnée (`kpi-card` → `{data: KpiCardData}`, `bar` → `{data: SimpleDatum[]}`…) ;
   - `activity-calendar`, `entity-chart`, `hemicycle` exigent leur `XDataWrapper` ;
   - `table` et `expandable-card-list` exigent `TRow[]`, avec `TRow` le type des lignes de la config.
4. **Registries typés** : ils deviennent des objets indexés par id, `{ 'kpi-x': {displayType: 'kpi-card'} } satisfies Record<string, RegistryEntry<CardConfig>>`, au lieu de tableaux. `makeRegistryHelper` rend alors `card(id)` et `chart(id)` avec l'id et le `displayType` littéraux, et un id absent du registry ne compile pas non plus.
5. **Paragraphes** : `{type: 'paragraph', dataId, render}` donne à `render` la donnée typée `TData[dataId] | undefined`.
6. **Effacement à la sortie** : `defineSection` renvoie un `PageSection` ordinaire. Le renderer et le loader ne changent pas. La seule conversion restante est dans `defineSection`, en un seul endroit commenté. Les paramètres de la page restent `Record<string, unknown>` à l'exécution : `TParams` documente le contrat que la page doit respecter, sans le vérifier à l'exécution.

Un prototype a validé l'inférence (TypeScript du projet, `strict`), et les erreurs restent lisibles :

```
Type 'CardConfig<"kpi-bar", "kpi-bar-card">' is not assignable to type 'CardConfig<"kpi-a", "kpi-card">'.
Type '"kpi-card"' is not assignable to type '"kpi-bar-card"'.
```

## Alternatives envisagées

| Option | Pour | Contre |
|---|---|---|
| **A. Contrôle à l'exécution** (avertissement en dev si un bloc n'a pas de donnée) | Trivial, aucun changement de type | Ne détecte un problème qu'en ouvrant la section, ne vérifie pas la forme, les casts restent |
| **B. Validation par schéma** (zod) | Vérifie aussi la réponse de l'API | Nouvelle dépendance, contrôle à l'exécution seulement, ne relie pas les ids des blocs |
| **C. Typage par famille seulement** (`card` → `CardDataWrapper`, registries inchangés) | Migration plus légère | Une donnée `kpi-bar-card` passe sur une `kpi-card`. `ChartDataWrapper` est une union trop large pour attraper quoi que ce soit |
| **D. Donnée portée par le bloc** (`fetch` renvoie les DTO, chaque bloc a `data: (dto) => …`, plus d'id) | Plus d'ids du tout, donc plus de faute de frappe possible | Réécrit les ~25 `gatewayFn` et le contrat du moteur. La conversion s'exécute au rendu et doit être mémoïsée. Gros diff à relire |
| **E. `defineSection` + registries typés** (retenue) | Erreur de compilation sur l'id et sur la forme. Les corps de `gatewayFn` restent quasi identiques. Le moteur n'est pas modifié | Types plus avancés concentrés dans un fichier. Registries à réécrire en objets |

D reste possible plus tard : E ne la bloque pas, et une section migrée vers E se convertirait facilement.

## Conséquences

- Les types avancés (types mappés, conditionnels) sont concentrés dans `define-section.ts`. Ils sont couverts par des tests de types (`@ts-expect-error` dans un `.test.ts`, vérifiés par `tsc`) et un test d'exécution.
- Les registries de `groupes/[code]`, `deputes/[uid]`, `scrutins/[uid]` et des thèmes de chiffres clés passent de tableaux à objets. `makeRegistryHelper` est conservé, typé par les clés du registry.
- Les clés en trop dans une donnée (ex. `type: 'donut'` dans les données de graphiques) restent tolérées mais n'ont aucun effet. Elles sont retirées au passage.
- Migration en une PR, un commit par étape pour la relecture :
  1. `defineSection`, ses tests, `groupes/[code]` (avec la correction des ids mal orthographiés et la suppression du bloc `kpi-last-votes`) ;
  2. `deputes/[uid]` et `scrutins/[uid]` ;
  3. les thèmes de chiffres clés ;
  4. `PageSection.gatewayFn` n'est plus écrit à la main : toutes les sections passent par `defineSection`. Mise à jour de `docs/4.CONFIG-DRIVEN_client_side.md`.
- Le typage a fait apparaître, dans les thèmes, des écarts que les casts cachaient sans effet à l'exécution : des listes de cartes « extrêmes » typées avec `false`, un dernier élément `undefined` là où le récit attend `null`, un graphique `stacked-bar` dont la donnée était recastée dans une autre forme.
- `defineSection` type aussi les params du `loadItems` d'une `expandable-card-list`, comme ceux de `fetch` et de `onActivityClick`.
- Critères d'acceptation de l'issue : zéro `as unknown as` dans les configs de sections, et un id de bloc sans donnée correspondante fait échouer `tsc`.
