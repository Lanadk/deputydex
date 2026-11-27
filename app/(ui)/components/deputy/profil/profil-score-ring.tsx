import React from "react";
import { PROFIL_TIER_LABELS, profilTier } from "@/app/domains/deputes/profil/depute-profil-score";
import { profilTierColor } from "@/app/(ui)/_shared/adapter/profil-tier.adapter";

const R = 42;
const CIRCUMFERENCE = 2 * Math.PI * R;

export type ProfilScoreRingProps = {
    score: number | null;
    /** Libellé sous le chiffre (défaut : « Score ») */
    label?: string;
};

/** Anneau de score sur 100, à la couleur du rang, avec ce rang en bandeau. */
export function ProfilScoreRing({ score, label = "Score" }: ProfilScoreRingProps) {
    const tier = profilTier(score);
    const color = profilTierColor(tier);
    const filled = score === null ? 0 : (score / 100) * CIRCUMFERENCE;

    return (
        <div className={`profil-score-ring profil-score-ring--${tier}`} style={{ '--tier-color': color } as React.CSSProperties}>
            <svg viewBox="0 0 100 100" role="img" aria-label={score === null ? `${label} : non calculé` : `${label} : ${score} sur 100, rang ${PROFIL_TIER_LABELS[tier]}`}>
                <circle cx="50" cy="50" r="48" className="profil-score-ring__ticks" />
                <circle cx="50" cy="50" r={R} className="profil-score-ring__track" />
                <circle
                    cx="50" cy="50" r={R}
                    className="profil-score-ring__value"
                    strokeDasharray={`${filled} ${CIRCUMFERENCE}`}
                    transform="rotate(-90 50 50)"
                />
            </svg>
            <div className="profil-score-ring__center" aria-hidden="true">
                <span className="profil-score-ring__number">{score ?? '—'}</span>
                <span className="profil-score-ring__label">{label}</span>
            </div>
            <span className="profil-score-ring__tier" aria-hidden="true">{PROFIL_TIER_LABELS[tier]}</span>
        </div>
    );
}
