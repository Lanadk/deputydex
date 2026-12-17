import type {FormulaLibProps} from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import type {CalloutVariant} from "@/app/(ui)/component-library/molecules/callout/callout-lib";

export type ParagraphItem =
    | { type: "text"; content: string }
    | { type: "highlight"; content: string }
    | { type: "list"; items: string[] }
    | { type: "kpi"; label: string; value: string; trend?: "up" | "down" | "neutral"; trendLabel?: string }
    /** Petit label en gras au-dessus des items suivants — regroupe visuellement un paragraphe qui couvre plusieurs sous-sujets (ex: "Taux de féminisation" puis "Mouvements de femmes") plutôt qu'une liste plate de phrases */
    | { type: "subheading"; content: string }
    /** Lien de citation externe (ex: source INSEE d'une donnée de référence) — discret, pas une phrase du récit */
    | { type: "source"; label: string; href: string }
    /** Formule de calcul exacte d'un indicateur + légende de ses symboles — voir FormulaLib */
    | ({ type: "formula" } & FormulaLibProps)
    /** Encadré Remarque / Info / Attention (CalloutLib) — un paragraphe par entrée de `paragraphs` */
    | { type: "callout"; variant: CalloutVariant; title?: string; paragraphs: string[] }
    /** Panneaux repliables (AccordionLib), chacun contenant d'autres items de paragraphe — ex: une formule par panneau */
    | { type: "accordion"; panels: { title: string; hint?: string; items: ParagraphItem[] }[]; multiple?: boolean; defaultOpen?: number[] }
