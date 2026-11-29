import React from "react";
import { ArenaBadgeTooltipLib } from "@/app/(ui)/component-library/organisms/arena-badge-tooltip/arena-badge-tooltip-lib";
import { ArenaBadgeVariant } from "@/app/(ui)/component-library/molecules/arena-badge/arena-badge-lib.variants";
import { ProfilAchievement, ProfilAchievementId } from "@/app/domains/deputes/profil/depute-profil-score";

/** Badge d'arène de chaque succès. */
const ACHIEVEMENT_BADGES: Record<ProfilAchievementId, ArenaBadgeVariant> = {
    pilier: 'hemicycle',
    frondeur: 'eclair',
    fidele: 'bouclier',
    efficace: 'etoile',
    plume: 'feuille',
    veteran: 'octogone',
    rouage: 'engrenage',
    rapporteur: 'cristal',
    tribun: 'micro',
    interpellateur: 'bulle',
};

/** Étui à badges : obtenus en couleur, les autres grisés ; la bulle donne la règle. */
export function ProfilBadges({ achievements }: { achievements: ProfilAchievement[] }) {
    return (
        <div className="profil-badges">
            {achievements.map((a) => (
                <ArenaBadgeTooltipLib
                    key={a.id}
                    variant={ACHIEVEMENT_BADGES[a.id]}
                    label={a.label}
                    description={a.rule}
                    locked={!a.earned}
                    size={76}
                />
            ))}
        </div>
    );
}
