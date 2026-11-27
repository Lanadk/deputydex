import React from "react";
import { FolderOpen, Hourglass, Info, PenLine, Target, Users, Vote } from "lucide-react";
import { TooltipLib } from "@/app/(ui)/component-library/molecules/tooltip/tooltip-lib";
import {
    computeProfilScore,
    ProfilAxis,
    ProfilAxisId,
    profilTier,
    sortAxesByScore,
} from "@/app/domains/deputes/profil/depute-profil-score";
import { profilTierColor } from "@/app/(ui)/_shared/adapter/profil-tier.adapter";

const AXIS_ICONS: Record<ProfilAxisId, React.ElementType> = {
    assiduite: Vote,
    cohesion: Users,
    amendements: PenLine,
    efficacite: Target,
    dossiers: FolderOpen,
    experience: Hourglass,
};

function AxisTile({ axis }: { axis: ProfilAxis }) {
    const Icon = AXIS_ICONS[axis.id];
    const color = profilTierColor(profilTier(axis.score));

    return (
        <li className="profil-axis" style={{ '--tier-color': color } as React.CSSProperties}>
            <div className="profil-axis__head">
                <span className="profil-axis__icon"><Icon size={20} aria-hidden="true" /></span>
                <span className="profil-axis__label">{axis.label}</span>
                <TooltipLib content={axis.method}>
                    <button type="button" className="profil-axis__info" aria-label={`Calcul : ${axis.label}`}>
                        <Info size={14} aria-hidden="true" />
                    </button>
                </TooltipLib>
            </div>
            <p className="profil-axis__score">
                {axis.score ?? '—'}
                {axis.score !== null && <span className="profil-axis__max">/100</span>}
            </p>
            <div className="profil-axis__bar" aria-hidden="true">
                <span style={{ width: `${axis.score ?? 0}%` }} />
            </div>
            <p className="profil-axis__detail">{axis.detail}</p>
        </li>
    );
}

/** Phrase de synthèse : score, points forts, point faible. */
export function ProfilSummary({ axes }: { axes: ProfilAxis[] }) {
    const score = computeProfilScore(axes);
    const sorted = sortAxesByScore(axes);
    if (score === null || sorted.length === 0) {
        return <p className="profil-summary">Pas encore assez de données pour calculer un score.</p>;
    }
    const [first, second] = sorted;
    const last = sorted[sorted.length - 1];
    const strong = (a: ProfilAxis) => <strong>{a.label.toLowerCase()} ({a.score})</strong>;

    return (
        <p className="profil-summary">
            <strong>{score}/100</strong> de score de profil sur {sorted.length} axes notés.
            Points forts : {strong(first)}{second && <> et {strong(second)}</>}.
            {sorted.length > 2 && <> À travailler : {strong(last)}.</>}
        </p>
    );
}

export function ProfilAxes({ axes }: { axes: ProfilAxis[] }) {
    return (
        <ul className="profil-axes">
            {axes.map((axis) => <AxisTile key={axis.id} axis={axis} />)}
        </ul>
    );
}
