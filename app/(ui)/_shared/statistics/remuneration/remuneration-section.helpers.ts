import type { ParagraphItem } from "@/app/(ui)/section-engine";
import { DeputeRemunerationDTO, RemunerationMensuelleDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import {
    palierRetenueLabel,
    SEUIL_RETENUE_DEUX_TIERS,
    SEUIL_RETENUE_TIERS,
    seuilsParticipation,
} from "@/app/domains/remuneration/remuneration-rules";
import { formatNombreFr } from "@/app/_shared/utils/number";

/**
 * Mise en forme de la rémunération estimée des députés, partagée par la fiche
 * député (onglet Profil), les Chiffres clés et l'hémicycle.
 */

/** « 7 637 € », ou « 7 637,39 € » avec les centimes. */
export function euros(montant: number, { centimes = false }: { centimes?: boolean } = {}): string {
    return `${formatNombreFr(montant, centimes ? { min: 2, max: 2 } : { max: 0 })} €`;
}

/**
 * 15e législature : la retenue de l'été 2017 est prévue par le Règlement mais
 * la sanction n'était pas appliquée à l'époque. L'estimation est conservée,
 * le lecteur est prévenu.
 */
export function alerteRetenuesNonAppliquees(legislature?: number): ParagraphItem[] {
    if (legislature !== 15) return [];
    return [
        {
            type: "callout",
            variant: "warning",
            title: "Été 2017 : des retenues prévues, mais pas appliquées",
            paragraphs: [
                "Pour la session comptée ici comme « 2016-2017 » (les premières semaines de la législature, à l'été 2017), " +
                    "beaucoup de député·es passent sous les seuils de participation. En février 2018, le président de " +
                    "l'Assemblée, François de Rugy, indiquait que ces sanctions étaient jusque-là « restées lettre morte » : " +
                    "ces sommes n'ont donc pas été retirées aux député·es.",
                "Nous conservons l'estimation de ce que prévoyait le Règlement : elle reste comptée dans les montants affichés.",
            ],
        },
        {
            type: "source",
            label: "Courrier de François de Rugy aux député·es, février 2018 (Journal des communes)",
            href: "https://journal-des-communes.fr/absenteisme-francois-de-rugy-ecrit-aux-deputes/",
        },
    ];
}

/** Encadré d'avertissement : ce qui est compté, ce qui ne l'est pas. */
export function avertissementRemuneration(legislature?: number): ParagraphItem[] {
    return [
        ...alerteRetenuesNonAppliquees(legislature),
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
                    "qui ne sont pas un salaire, sont exclus. Pour la session en cours, le palier est indicatif " +
                    "et aucune retenue n'est déduite avant la fin de la session.",
            ],
        },
    ];
}

const pourcent = (fraction: number) => `${formatNombreFr(fraction * 100, { max: 1 })} %`;

/**
 * Comment se calcule la retenue (art. 159) : les deux seuils, le montant, ce
 * qui compte comme une participation, et un exemple sur une session réelle.
 * `indemniteFonction` : montants en euros quand on les connaît (fiche député).
 */
export function explicationRetenues({ exemple, indemniteFonction }: {
    exemple?: { session: string; votes: number };
    indemniteFonction?: number;
} = {}): ParagraphItem[] {
    const montant = (fraction: number) => (indemniteFonction ? `, soit ${euros(indemniteFonction * fraction, { centimes: true })} par mois` : "");
    const items: ParagraphItem[] = [
        {
            type: "text",
            content: "Le seuil n'est pas un pourcentage fixe de présence : la retenue dépend de la part des votes solennels de chaque " +
                "session (1er octobre → 30 septembre) auxquels le député a pris part. Elle ne touche que l'indemnité de fonction, " +
                "jamais l'indemnité de base ni celle de résidence, et s'applique chaque mois de la session.",
        },
        {
            type: "list",
            items: [
                `${pourcent(SEUIL_RETENUE_TIERS)} des votes solennels ou plus (2/3) : aucune retenue.`,
                `Moins de 2/3 : retenue d'un tiers de l'indemnité de fonction${montant(1 / 3)}.`,
                `Moins de la moitié (${pourcent(SEUIL_RETENUE_DEUX_TIERS)}) : retenue de deux tiers${montant(2 / 3)}.`,
                "Compte comme une participation : voter pour, contre ou s'abstenir, y compris par délégation. Les votes où il ne " +
                    "pouvait pas voter (membre du Gouvernement, présidence de l'Assemblée ou de la séance) sont retirés du compte.",
            ],
        },
    ];
    if (exemple && exemple.votes > 0) {
        const { sansRetenue, retenueTiers } = seuilsParticipation(exemple.votes);
        items.push({
            type: "highlight",
            content: `Exemple, session ${exemple.session} (${exemple.votes} votes solennels) : ${sansRetenue} votes ou plus, pas de retenue ; ` +
                `de ${retenueTiers} à ${sansRetenue - 1}, retenue d'un tiers ; ${retenueTiers - 1} ou moins, retenue de deux tiers. ` +
                "Atteindre exactement 2/3 ou la moitié suffit à éviter le palier.",
        });
    }
    return items;
}

/** Session d'exemple : la dernière terminée qui a des votes solennels, sinon la dernière qui en a. */
export function sessionExemple<T extends { session: string; enCours: boolean }>(sessions: T[], votes: (s: T) => number): { session: string; votes: number } | undefined {
    const avecVotes = sessions.filter((s) => votes(s) > 0);
    const choisie = [...avecVotes].reverse().find((s) => !s.enCours) ?? avecVotes[avecVotes.length - 1];
    return choisie ? { session: choisie.session, votes: votes(choisie) } : undefined;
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
