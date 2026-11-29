import { StatDataShape } from "@/app/_shared/statistics/raw-stat-data.types";
import { StatDomain, StatScope } from "@/app/_shared/statistics/stat-scope.types";
import { FilterField } from "@/app/_shared/filtering/filter-bar.types";
import { ChartColorVariant } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { ChartConfig } from "@/app/(ui)/component-library/template/sections/block-section/chart-config.types";

/**
 * Descripteur d'UNE stat du catalogue Statistiques. Volontairement sans
 * fonction (fetch générique commun, voir fetch-stat-data.ts) : chaque entrée
 * est un objet pur, sérialisable — une future migration vers un catalogue
 * data-driven (défini en base plutôt que dans le code) n'a besoin de changer
 * que la SOURCE de ce tableau, pas ce contrat.
 *
 * À ne pas confondre avec ChartConfig/CardConfig/TableConfig
 * (block-section/*.types.ts) : ceux-là décrivent un block figé dans une page
 * précise (ex: groupes/[code]). StatDefinition décrit une stat adressable
 * indépendamment — recherchable, comparable, exportable — consommée par le
 * hub Statistiques. Voir app/5.STATS-CATALOG_client_side.md.
 */
export interface StatDefinition {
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
     * "parliament-group" colore le chart avec la couleur du groupe politique
     * plutôt que la palette générique — voir `getCanonicalGroupTheme`
     * (group-theme.helpers.ts). N'a de sens QUE si le label de chaque item
     * (distribution) ou l'entité sélectionnée (timeseries à une série) est
     * un vrai code/libellé de groupe — ex: `groupes.effectifs` (un item par
     * groupe) ou `groupes.cohesion` (une entité = un groupe). À NE PAS mettre
     * sur une stat dont les labels ne sont pas des groupes (ex: `groupes.parite`,
     * dont les items sont "Hommes"/"Femmes" — le variant retomberait sur la
     * couleur par défaut pour les deux, ce qui est pire que sans variant).
     */
    chartVariant?: ChartColorVariant;
    /**
     * Formats retirés du format-switcher pour cette stat, parmi ceux de sa
     * forme de donnée (`DISPLAY_TYPE_COMPATIBILITY`) — ex: `["pie", "donut"]`
     * pour une distribution dont les valeurs ne sont pas les parts d'un tout
     * (taux par groupe : un camembert de taux n'a pas de sens). Voir
     * `compatibleDisplayTypesFor`.
     */
    excludedDisplayTypes?: ChartConfig["displayType"][];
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
