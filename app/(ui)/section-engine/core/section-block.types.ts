import type {FormulaLibProps} from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import type {ChartConfig, ChartDataWrapper} from "@/app/(ui)/section-engine/blocks/chart/chart-config.types";
import type {TableConfig} from "@/app/(ui)/section-engine/blocks/table/table-config.types";
import type {CardConfig, CardDataWrapper} from "@/app/(ui)/section-engine/blocks/card/card-config.types";
import type {
    ActivityCalendarConfig, ActivityCalendarDataWrapper
} from "@/app/(ui)/section-engine/blocks/activity-calendar/activity-calendar-config.types";
import type {
    EntityChartConfig, EntityChartDataWrapper
} from "@/app/(ui)/section-engine/blocks/entity-chart/entity-chart-config.types";
import type {
    ExpandableCardListConfig
} from "@/app/(ui)/section-engine/blocks/expandable-card-list/expandable-card-list-config.types";
import type {HemicycleConfig, HemicycleDataWrapper} from "@/app/(ui)/section-engine/blocks/hemicycle/hemicycle-config.types";
import type {ParagraphItem} from "@/app/(ui)/section-engine/blocks/paragraph/paragraph-config.types";

export type ColSpan = 1 | 2 | 3 | 4;

/**
 * Types propres à une application, qu'elle déclare en complétant cette
 * interface (`declare module`, voir `site-extensions.tsx`).
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- vide ici, complétée par l'application
export interface EngineRegister {}

/** Identifiant d'une page de méthodologie : ceux que l'application déclare, sinon n'importe quel texte. */
export type ExplicationId = EngineRegister extends { explicationId: infer TId } ? TId : string;

/**
 * Un paragraphe est soit statique (`items` figés dans le registry, cas
 * `groupes/[code]`), soit dynamique (`dataId` + `render`) : `render` reçoit
 * la donnée fetchée sous `dataMap[dataId]` (posée par le `gatewayFn` de la
 * section) et produit les `ParagraphItem[]` à afficher — utile pour un récit
 * généré depuis de vraies données ("le groupe X a le taux le plus haut...",
 * voir `chiffres-cles/themes/feminisation-groupes/classement.sections.tsx`) plutôt qu'un
 * texte figé à l'avance.
 */
export type ParagraphSource =
    | { items: ParagraphItem[] }
    | { dataId: string; render: (data: BlockDataWrapper | undefined) => ParagraphItem[] };

/**
 * Commun à tous les blocs : formules de calcul affichées SOUS le bloc, dans
 * sa cellule de grille, chacune dans un panneau d'accordéon fermé
 * (« Calcul : <label> »).
 */
export type BlockFormulas = { formulas?: FormulaLibProps[] };

/**
 * Commun à tous les blocs : hauteur en rangées de grille, appliquée sur grand
 * écran seulement (4 colonnes) — ex. une carte à gauche d'un calendrier ET du
 * bloc placé dessous. Sur tablette / mobile, les blocs s'empilent.
 */
export type BlockRowSpan = { rowSpan?: 1 | 2 };

/**
 * Commun à tous les blocs : contenu à venir. Le bloc (et ses formules) est
 * flouté sous une mention (ComingSoonLib) : `true` = « Disponible bientôt »,
 * une chaîne = mention personnalisée.
 */
export type BlockBientot = { bientot?: boolean | string };

/**
 * Commun à tous les blocs : lien « Comprendre ce graphique » sous le bloc, vers
 * sa page de méthodologie (qui porte alors les formules).
 */
export type BlockComprendre = { comprendre?: ExplicationId };

export type SectionBlock<TRow = unknown> = BlockFormulas & BlockComprendre & BlockRowSpan & BlockBientot & (
    | {
    type: "chart";
    /** Occupe 2 colonnes dans la grille (défaut: 1) */
    colSpan?: ColSpan;
    config: ChartConfig;
} | ({
    type: "paragraph";
    colSpan?: ColSpan;
} & ParagraphSource) | {
    type: "card"
    colSpan?: ColSpan;
    config: CardConfig;
} | {
    type: "activity-calendar";
    colSpan?: ColSpan;
    config: ActivityCalendarConfig;
} | {
    type: "table";
    colSpan?: ColSpan;
} & TableConfig<TRow> | {
    type: "entity-chart";
    colSpan?: ColSpan;
    config: EntityChartConfig;
} | {
    type: "expandable-card-list";
    colSpan?: ColSpan;
    config: ExpandableCardListConfig<TRow>;
} | {
    type: "hemicycle";
    colSpan?: ColSpan;
    config: HemicycleConfig;
} | {
    /**
     * Formules seules, sur `colSpan` colonnes — pour une RANGÉE de petits
     * blocs (ex: 4 KPI alignés) : un seul accordéon sous toute la rangée
     * plutôt qu'un accordéon étroit sous chaque KPI.
     */
    type: "formulas";
    colSpan?: ColSpan;
    formulas: FormulaLibProps[];
});

export type BlockDataWrapper =
    | ChartDataWrapper
    | CardDataWrapper
    | ActivityCalendarDataWrapper
    | EntityChartDataWrapper
    | HemicycleDataWrapper
    | unknown[]; // table rows
