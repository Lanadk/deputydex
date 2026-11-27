import React from "react";
import { ExternalLink } from "lucide-react";
import { BadgeLib } from "@/app/(ui)/component-library/atoms/badge/badge-lib";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";
import { getCanonicalGroupCode, getGroupCardTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { profilTier } from "@/app/domains/deputes/profil/depute-profil-score";
import { profilTierColor } from "@/app/(ui)/_shared/adapter/profil-tier.adapter";
import { ProfilFrame } from "@/app/(ui)/components/deputy/profil/profil-frame";
import { ProfilScoreRing } from "@/app/(ui)/components/deputy/profil/profil-score-ring";

export type ProfilHeroProps = {
    identity: DeputeIdentityDTO;
    score: number | null;
    earnedCount: number;
    achievementCount: number;
};

/** En-tête du profil : portrait cerclé à la couleur du rang, identité, score. */
export function ProfilHero({ identity, score, earnedCount, achievementCount }: ProfilHeroProps) {
    const theme = getGroupCardTheme(getCanonicalGroupCode(identity.groupeCode ?? ""));
    const name = [identity.prenom, identity.nom].filter(Boolean).join(" ");
    const initials = (identity.prenom?.[0] ?? "") + (identity.nom?.[0] ?? "");
    const circo = [identity.numCirco ? `${identity.numCirco}e circ.` : null, identity.departement].filter(Boolean).join(" ");

    return (
        <ProfilFrame tone="dark" title={`${identity.legislature}e législature`}>
            <div className="profil-hero">
                <div
                    className="profil-hero__portrait"
                    style={{ '--tier-color': profilTierColor(profilTier(score)) } as React.CSSProperties}
                >
                    {identity.photoUrl
                        ? <img src={identity.photoUrl} alt={name} />
                        : <span className="profil-hero__initials" aria-hidden="true">{initials}</span>}
                </div>

                <div className="profil-hero__identity">
                    <h1 className="profil-hero__name">{name}</h1>
                    <p className="profil-hero__sub">
                        {[identity.groupeLabel, circo, identity.region].filter(Boolean).join(" · ")}
                    </p>
                    <div className="profil-hero__chips">
                        {identity.groupeCode && (
                            <BadgeLib text={identity.groupeCode} style={{ color: theme.badgeText, backgroundColor: theme.badgeBg }} />
                        )}
                        {identity.professionLibelle && <BadgeLib text={identity.professionLibelle} variant="tertiary" />}
                        {identity.age && <BadgeLib text={`${identity.age} ans`} variant="tertiary" />}
                    </div>
                    <div className="profil-hero__links">
                        <a href={`/deputes/${identity.uid}`} className="profil-hero__link">Fiche DeputyDex</a>
                        <a href={identity.lienAN} target="_blank" rel="noopener noreferrer" className="profil-hero__link">
                            Assemblée nationale <ExternalLink size={14} aria-hidden="true" />
                        </a>
                    </div>
                    <p className="profil-hero__count">
                        <strong>{earnedCount}</strong> / {achievementCount} badges obtenus
                    </p>
                </div>

                <ProfilScoreRing score={score} />
            </div>
        </ProfilFrame>
    );
}
