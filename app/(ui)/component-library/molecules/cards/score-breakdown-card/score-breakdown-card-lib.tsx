import React from "react";
import { couleurScore, styleChiffreScore } from "@/app/(ui)/component-library/molecules/cards/score-card/score-card-lib";
import { ScoreBreakdownItem } from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";
import { formatNombreFr } from "@/app/_shared/utils/number";

type ScoreBreakdownCardLibProps = {
    title?: string;
    items: ScoreBreakdownItem[];
    footer?: string;
    /** Sous le détail, à droite (ex. un lien vers le classement complet). */
    action?: React.ReactNode;
    /** Sans cadre (bordure, fond, marge) : pour la poser dans un conteneur qui a le sien. */
    bare?: boolean;
    /**
     * Version resserrée : une tuile par composante (thème, sous-score, barre,
     * rang et valeur) sur deux colonnes, en petit ; poids et description en
     * info-bulle. Pour un résumé posé à côté de la carte de score.
     */
    compact?: boolean;
    className?: string;
};

const formatPoints = (v: number) => formatNombreFr(v, { max: 1 });

/** Sous le sous-score : le rang s'il est donné, sinon les points apportés au score. */
function sousLigne(item: ScoreBreakdownItem): string {
    if (item.score == null) return "non compté";
    if (item.rang) return item.rang;
    return `+${formatPoints((item.poids * item.score) / 100)} pts`;
}

/**
 * Détail d'un score : une ligne par composante — son poids, sa valeur mesurée
 * (facultative), son sous-score sur 100 (barre) et, dessous, son rang dans un
 * classement ou, à défaut, les points qu'elle apporte au score (poids ×
 * sous-score).
 */
export const ScoreBreakdownCardLib: React.FC<ScoreBreakdownCardLibProps> = ({ title, items, footer, action, bare = false, compact = false, className = "" }) =>
    compact ? (
        <ScoreBreakdownCompact title={title} items={items} footer={footer} action={action} bare={bare} className={className} />
    ) : (
    <div className={`${bare ? "" : "border border-main rounded-lg bg-surface-2 p-5"} ${className}`}>
        {title && <h3 className="text-sm font-bold uppercase tracking-wide mb-5">{title}</h3>}

        <ul className="flex flex-col gap-4">
            {items.map((item) => (
                <li key={item.label} className="score-breakdown__ligne">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-sm font-semibold">{item.label}</span>
                            {item.valeur && <span className="score-breakdown__valeur">{item.valeur}</span>}
                            <span className="text-xs text-subtitle-accent">poids {item.poids} %</span>
                        </div>
                        {item.description && <p className="text-xs text-subtitle-accent mt-0.5">{item.description}</p>}
                    </div>

                    <div className="h-2 w-full rounded-full bg-surface-3 overflow-hidden" aria-hidden="true">
                        <div
                            className="h-full rounded-full"
                            style={{ width: `${item.score ?? 0}%`, backgroundColor: couleurScore(item.score) }}
                        />
                    </div>

                    <span className="text-sm font-semibold tabular-nums text-right whitespace-nowrap">
                        {item.score == null ? "—" : `${item.score}/100`}
                        <span className="block text-xs font-normal text-subtitle-accent">{sousLigne(item)}</span>
                    </span>
                </li>
            ))}
        </ul>

        {footer && (
            <>
                <div className="my-5 border-t border-main" />
                <p className="text-sm text-subtitle-accent">{footer}</p>
            </>
        )}
        {action && <div className="score-breakdown__action">{action}</div>}
    </div>
    );

/** Info-bulle d'une tuile : ce que la version compacte n'affiche pas. */
function infoBulle(item: ScoreBreakdownItem): string {
    return [`${item.label} : poids ${item.poids} %`, item.description].filter(Boolean).join(". ");
}

const ScoreBreakdownCompact: React.FC<Omit<ScoreBreakdownCardLibProps, "compact">> = ({ title, items, footer, action, bare = false, className = "" }) => (
    <div className={`score-breakdown--compact ${bare ? "" : "border border-main rounded-lg bg-surface-2 p-4"} ${className}`}>
        {title && <h3 className="score-breakdown__titre-compact">{title}</h3>}

        <ul className="score-breakdown__tuiles">
            {items.map((item) => (
                <li key={item.label} className="score-breakdown__tuile" title={infoBulle(item)}>
                    <div className="score-breakdown__tuile-tete">
                        <span className="score-breakdown__tuile-label">{item.label}</span>
                        <span className={`score-breakdown__tuile-score ${item.score == null ? "" : "score-chiffre"}`} style={styleChiffreScore(item.score)}>
                            {item.score ?? "—"}
                        </span>
                    </div>
                    <div className="score-breakdown__tuile-barre" aria-hidden="true" style={styleChiffreScore(item.score)}>
                        <div style={{ width: `${item.score ?? 0}%`, backgroundColor: couleurScore(item.score) }} />
                    </div>
                    <div className="score-breakdown__tuile-pied">
                        <span>{item.score == null ? "non compté" : item.rang}</span>
                        {item.score != null && item.valeur && <span className="score-breakdown__valeur">{item.valeur}</span>}
                    </div>
                </li>
            ))}
        </ul>

        {footer && <p className="score-breakdown__note-compact">{footer}</p>}
        {action && <div className="score-breakdown__action">{action}</div>}
    </div>
);
