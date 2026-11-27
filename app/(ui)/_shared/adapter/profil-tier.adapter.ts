import { ProfilTier } from "@/app/domains/deputes/profil/depute-profil-score";

/**
 * Couleur d'un rang de profil (POC), du commun au légendaire, tirée de la
 * palette (`--p1-*`, `--p2-*`, définie pour les trois thèmes).
 */
const TIER_TOKENS: Record<ProfilTier, string> = {
    commun: "var(--p1-steel-2)",
    "peu-commun": "var(--p1-green-3)",
    rare: "var(--p1-blue-3)",
    epique: "var(--p2-3)",
    legendaire: "var(--p2-4)",
};

export function profilTierColor(tier: ProfilTier): string {
    return TIER_TOKENS[tier];
}
