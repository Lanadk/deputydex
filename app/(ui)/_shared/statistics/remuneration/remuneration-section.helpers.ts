import { ParagraphItem } from "@/app/(ui)/component-library/template/sections/block-section/block-section-renderer";
import { DeputeRemunerationDTO, RemunerationMensuelleDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { palierRetenueLabel } from "@/app/domains/remuneration/remuneration-rules";
import { formatNombreFr } from "@/app/_shared/utils/number";

/**
 * Mise en forme de la rémunération estimée des députés, partagée par la fiche
 * député (onglet Profil), les Chiffres clés et l'hémicycle.
 */

/** « 7 637 € », ou « 7 637,39 € » avec les centimes. */
export function euros(montant: number, { centimes = false }: { centimes?: boolean } = {}): string {
    return `${formatNombreFr(montant, centimes ? { min: 2, max: 2 } : { max: 0 })} €`;
}

/** Encadré d'avertissement : ce qui est compté, ce qui ne l'est pas. */
export function avertissementRemuneration(): ParagraphItem[] {
    return [
        {
            type: "callout",
            variant: "warning",
            title: "Une estimation, pas une fiche de paie",
            paragraphs: [
                "Montants bruts reconstitués à partir du barème officiel de l'indemnité parlementaire (base, résidence, " +
                    "fonction), des fonctions rémunérées (Bureau, présidences de commission, rapporteurs généraux, OPECST) " +
                    "et des retenues prévues par l'article 159 du Règlement : un tiers de l'indemnité de fonction sous " +
                    "2/3 de participation aux scrutins solennels d'une session, deux tiers sous la moitié.",
                "L'Assemblée ne publie pas les retenues réellement appliquées : ce sont des retenues maximales théoriques. " +
                    "Les absences excusées (maladie, mission…) ne figurent pas dans les données ouvertes, et les retenues " +
                    "en commission (article 42) ne sont pas comptées. Les frais de mandat et le crédit collaborateurs, " +
                    "qui ne sont pas un salaire, sont exclus. La session en cours est provisoire : son palier peut changer " +
                    "d'ici sa fin.",
            ],
        },
    ];
}

/** Barres « composition du brut mensuel » (kpi-bar-card). */
export function compositionMensuelle(mensuel: RemunerationMensuelleDTO) {
    const items = [
        { label: "Indemnité de base", value: mensuel.indemniteBase, displayValue: euros(mensuel.indemniteBase, { centimes: true }) },
        { label: "Indemnité de résidence", value: mensuel.indemniteResidence, displayValue: euros(mensuel.indemniteResidence, { centimes: true }) },
        { label: "Indemnité de fonction", value: mensuel.indemniteFonction, displayValue: euros(mensuel.indemniteFonction, { centimes: true }) },
        ...(mensuel.indemnitesSpeciales > 0
            ? [{ label: "Indemnités spéciales (fonctions)", value: mensuel.indemnitesSpeciales, displayValue: euros(mensuel.indemnitesSpeciales, { centimes: true }) }]
            : []),
        ...(mensuel.retenue > 0
            ? [{ label: "Retenue (votes solennels)", value: mensuel.retenue, displayValue: `− ${euros(mensuel.retenue, { centimes: true })}` }]
            : []),
    ];
    return {
        title: "Composition du brut mensuel",
        maxValue: Math.max(...items.map((i) => i.value), 1),
        items,
        footer: `${euros(mensuel.brut, { centimes: true })} brut par mois`,
    };
}

/** Libellé de la retenue de la dernière session (palier), « provisoire » si elle est en cours. */
export function retenueSessionCourante(remuneration: DeputeRemunerationDTO): string {
    const derniere = remuneration.sessions[remuneration.sessions.length - 1];
    if (!derniere || derniere.scrutinsSolennels === 0) return "pas de scrutin solennel sur la session";
    const palier = palierRetenueLabel(derniere.palier).toLowerCase();
    return `session ${derniere.session}${derniere.enCours ? " (en cours, provisoire)" : ""} : ${palier}`;
}
