import type { ContentKind } from "@/app/domains/assistant/entities/content.entity";

export interface Grouping {
    field: string;
    /** Ses valeurs sont des identifiants de ce contenu, à nommer. */
    names?: ContentKind;
}

interface ContentKindRule {
    label: string;
    /** Champs qui portent un député, un groupe, un dossier ; absent : ce filtre n'existe pas ici. */
    deputy?: string[];
    group?: string;
    dossier?: string;
    /** On y vote : les filtres par position s'appliquent. */
    voted?: boolean;
    legislature: boolean;
    dated: boolean;
    /** Le texte entier est indexé : une expression exacte s'y compte. */
    countable: boolean;
    /** Ce par quoi ses documents se comptent. */
    groupings: Record<string, Grouping>;
    /** Documents écartés d'un comptage. */
    countFilters?: string[];
    /** Ce qu'un nombre de ces documents dit, ou ne dit pas. */
    countNote?: string;
}

const DEPUTE: Grouping = { field: "actorUids", names: "deputes" };
const DOSSIER: Grouping = { field: "dossierUid", names: "dossiers" };
const PERIOD = { annee: { field: "year" }, legislature: { field: "legislature" } };
const AUTHORS = { depute: DEPUTE, groupe: { field: "groupCodes" } };

export const CONTENT_KINDS: Record<ContentKind, ContentKindRule> = {
    debats: { label: "Intervention en séance", deputy: ["actorUids"], group: "groupCodes", legislature: true, dated: true, countable: true,
        groupings: { ...AUTHORS, ...PERIOD }, countFilters: ["isChair = false"],
        countNote: "Interventions, interruptions comprises ; les paroles de qui préside la séance sont écartées. Un ministre peut y figurer.",
    },
    amendements: { label: "Amendement", deputy: ["actorUids", "cosignerUids"], group: "groupCodes", dossier: "dossierUid", legislature: true, dated: true, countable: true,
        groupings: { ...AUTHORS, cosignataire: { field: "cosignerUids", names: "deputes" }, sort: { field: "result" }, etape: { field: "stage" }, dossier: DOSSIER, ...PERIOD },
        countNote: "Un même amendement peut être déposé plusieurs fois, en commission puis en séance. « depute » : son auteur, sans les cosignataires.",
    },
    questions: { label: "Question", deputy: ["actorUids"], group: "groupCodes", legislature: true, dated: true, countable: true,
        groupings: { ...AUTHORS, ministere: { field: "ministry" }, theme: { field: "topic" }, type: { field: "category" }, repondue: { field: "answered" }, ...PERIOD },
        countNote: "Questions écrites (QE), au Gouvernement (QG) et orales sans débat (QOSD) ensemble, sauf « par » type.",
    },
    reunions: { label: "Réunion", deputy: ["presentUids"], dossier: "dossierUids", legislature: true, dated: true, countable: true,
        groupings: { depute_present: { field: "presentUids", names: "deputes" }, type: { field: "category" }, etat: { field: "state" }, ...PERIOD },
        countNote: "Réunions annulées ou supprimées comprises : voir « par » etat.",
    },
    scrutins: { label: "Scrutin", deputy: ["forUids", "againstUids", "abstentionUids"], dossier: "dossierUid", voted: true, legislature: true, dated: true, countable: false,
        groupings: {
            groupe_pour: { field: "forGroups" }, groupe_contre: { field: "againstGroups" }, groupe_abstention: { field: "abstentionGroups" },
            depute_pour: { field: "forUids", names: "deputes" }, depute_contre: { field: "againstUids", names: "deputes" }, depute_abstention: { field: "abstentionUids", names: "deputes" },
            resultat: { field: "category" }, dossier: DOSSIER, ...PERIOD,
        },
        countNote: "L'expression est cherchée dans le titre du scrutin. Un groupe est compté selon la majorité de ses votants. Une motion de censure n'enregistre que les votes pour.",
    },
    dossiers: { label: "Dossier législatif", deputy: ["actorUids"], dossier: "dossierUid", legislature: true, dated: true, countable: false,
        groupings: { depute: DEPUTE, type: { field: "category" }, ...PERIOD },
        countNote: "L'expression est cherchée dans le titre du dossier : les textes de loi ne sont pas indexés.",
    },
    deputes: { label: "Député", legislature: false, dated: false, countable: false, groupings: {} },
    groupes: { label: "Groupe politique", legislature: false, dated: false, countable: false, groupings: {} },
};

export const isContentKind = (value: unknown): value is ContentKind =>
    typeof value === "string" && Object.hasOwn(CONTENT_KINDS, value);
