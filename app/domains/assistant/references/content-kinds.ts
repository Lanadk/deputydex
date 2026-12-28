import type { ContentKind } from "@/app/domains/assistant/entities/content.entity";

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
}

export const CONTENT_KINDS: Record<ContentKind, ContentKindRule> = {
    debats: { label: "Intervention en séance", deputy: ["actorUids"], group: "groupCodes", legislature: true, dated: true, countable: true },
    amendements: { label: "Amendement", deputy: ["actorUids", "cosignerUids"], group: "groupCodes", dossier: "dossierUid", legislature: true, dated: true, countable: true },
    questions: { label: "Question", deputy: ["actorUids"], group: "groupCodes", legislature: true, dated: true, countable: true },
    reunions: { label: "Réunion", deputy: ["presentUids"], dossier: "dossierUids", legislature: true, dated: true, countable: true },
    scrutins: { label: "Scrutin", deputy: ["forUids", "againstUids", "abstentionUids"], dossier: "dossierUid", voted: true, legislature: true, dated: true, countable: false },
    dossiers: { label: "Dossier législatif", deputy: ["actorUids"], dossier: "dossierUid", legislature: true, dated: true, countable: false },
    deputes: { label: "Député", legislature: false, dated: false, countable: false },
    groupes: { label: "Groupe politique", legislature: false, dated: false, countable: false },
};

export const isContentKind = (value: unknown): value is ContentKind =>
    typeof value === "string" && Object.hasOwn(CONTENT_KINDS, value);
