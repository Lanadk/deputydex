import { StatDataShape } from "@/app/_shared/statistics/raw-stat-data.types";
import { StatDomain, StatScope } from "@/app/_shared/statistics/stat-scope.types";
import { FilterField } from "@/app/_shared/filtering/filter-bar.types";

/**
 * Ce qu'est UNE stat du catalogue : identité, textes, méthode, forme de la
 * donnée. Un objet pur, sérialisable, sans rien de l'affichage (couleurs,
 * formats : `StatDisplay`, côté interface).
 *
 * `id` est un contrat entre applications : on ne le renomme plus
 * (vérifié par stat-ids.test.ts).
 */
export interface StatDescriptor {
    /** Namespacé automatiquement par `defineStat` : "<domain>.<slug>" — unique dans tout le catalogue */
    id: string;
    /** Identifiant local au domaine, utilisé pour résoudre la stat côté serveur (STAT_HANDLERS) */
    slug: string;
    domain: StatDomain;
    scope: StatScope;

    title: string;
    category: string;
    keywords: string[];
    description?: string;
    /** Explication de comment la stat est calculée, affichée à la demande (feature "méthodologie") */
    methodology: string;

    dataShape: StatDataShape;
    unit?: string;
    /**
     * Les séries sont les parts d'un même total (ex: pour / contre /
     * abstention d'un groupe, qui font 100 %) : les barres empilées ont un
     * sens et sont proposées. Absent : pas de barres empilées — empiler des
     * taux indépendants (présence en séance + présence tous lieux, un taux
     * par législature…) les additionne et dépasse 100 %. Voir
     * `compatibleDisplayTypesFor`.
     */
    stackable?: boolean;
    /**
     * La stat accepte le périmètre « toutes législatures confondues »
     * (`filters.legislature = "toutes"`, voir perimetre-legislature.ts). Le
     * sélecteur de législature ne propose ce choix que si le domaine a au
     * moins une stat qui l'accepte, et seules celles-là sont alors listées.
     */
    allLegislatures?: boolean;

    /** scope === "aggregate" : filtres disponibles pour restreindre la population (réutilise FilterField de FilterBarLib) */
    populationFilters?: FilterField[];
    /** scope === "entity" : libellé de la sélection d'entité (ex: "Choisir un député") */
    entityIdLabel?: string;
}
