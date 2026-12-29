import type { StatDisplay } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";

/** Les valeurs ne sont pas les parts d'un tout (taux, classement) : ni camembert ni donut. */
const NOT_PARTS: StatDisplay["excludedDisplayTypes"] = ["pie", "donut"];

/**
 * L'affichage des stats qui ne prennent pas les réglages par défaut, par id.
 * Pas de variant "parliament-group" pour `groupes.parite` ni les positions de
 * vote : leurs items (« Hommes », « Pour »…) ne sont pas des groupes, ils
 * tomberaient tous sur le gris par défaut.
 */
export const STAT_DISPLAY: Readonly<Record<string, StatDisplay>> = {
    // ── Députés ──
    "acteurs.remuneration-simulation-retenues": { excludedDisplayTypes: NOT_PARTS },
    "acteurs.questions-depute-themes": { excludedDisplayTypes: NOT_PARTS },

    // ── Groupes parlementaires ──
    // Un item par groupe (label = code/libellé du groupe) : le cas d'usage exact du variant.
    "groupes.effectifs": { chartVariant: "parliament-group" },
    "groupes.cumul-mandats": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.cohesion": { chartVariant: "parliament-group" },
    "groupes.cohesion-legislature": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.cohesion-hix-legislature": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.cohesion-evolution-groupes": { chartVariant: "parliament-group" },
    "groupes.positions-de-vote": { chartVariant: "parliament-group" },
    "groupes.expression-votes": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.bilan-votes": { chartVariant: "parliament-group" },
    "groupes.presents-absents": { chartVariant: "parliament-group" },
    "groupes.presents-absents-pct": { chartVariant: "parliament-group" },
    "groupes.scrutins-participes": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.participation": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.participation-evolution": { chartVariant: "parliament-group" },
    "groupes.participation-evolution-groupes": { chartVariant: "parliament-group" },
    "groupes.remuneration": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.remuneration-retenues": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence-seance": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence-commission": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence-excuses-commission": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence-scrutins": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence-jours-par-mois": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence-evolution": { chartVariant: "parliament-group" },
    "groupes.presence-scrutins-evolution": { chartVariant: "parliament-group" },
    "groupes.presence-composantes-groupe": { excludedDisplayTypes: NOT_PARTS },
    "groupes.presence-annee-parlementaire-groupe": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence-annee-civile-groupe": { excludedDisplayTypes: NOT_PARTS, chartVariant: "parliament-group" },
    "groupes.presence-evolution-groupes": { chartVariant: "parliament-group" },
    "groupes.presence-annee-civile": { chartVariant: "parliament-group" },
    "groupes.presence-annee-parlementaire": { chartVariant: "parliament-group" },

    // ── Législatures ──
    "legislatures.questions-themes": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.questions-reponses-delais": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.questions-ministeres": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.amendements-adoption-auteurs": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.amendements-groupes-adoption": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.amendements-groupes-rapporteurs": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.amendements-deputes-plus": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.amendements-deputes-adoptes": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.amendements-rapporteurs-adoptes": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.amendements-dossiers": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.amendements-cosignatures": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.questions-deputes-plus": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.questions-deputes-moins": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.paroles-orateurs-mots": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.paroles-orateurs-prises": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.paroles-gouvernement": { excludedDisplayTypes: NOT_PARTS },
    "legislatures.questions-deputes-reponses": { excludedDisplayTypes: NOT_PARTS },
};
