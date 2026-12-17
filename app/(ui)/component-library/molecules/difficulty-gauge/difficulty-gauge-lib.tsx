"use client";

import React from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

// Hauteurs croissantes en px, façon égaliseur — évite le cliché des étoiles.
const BAR_HEIGHTS = [6, 10, 14, 18, 22];

function colorForLevel(level: DifficultyLevel): string {
    if (level <= 2) return "var(--lana-accent)";
    if (level === 3) return "var(--lana-accent-warm)";
    return "var(--lana-accent-danger)";
}

export interface DifficultyGaugeLibProps {
    /** Niveau de difficulté, de 1 (facile) à 5 (expert) */
    level: DifficultyLevel;
    /** Libellé affiché à côté de la jauge (déduit du niveau par défaut) */
    label?: string;
    /** Masquer le libellé texte à côté des barres */
    showLabel?: boolean;
    /** Taille de la jauge */
    size?: "small" | "medium";
    className?: string;
}

export const DifficultyGaugeLib: React.FC<DifficultyGaugeLibProps> = ({
                                                                            level,
                                                                            label,
                                                                            showLabel = true,
                                                                            size = "medium",
                                                                            className,
                                                                        }) => {
    const l = useLanaLabels().difficulty;
    const color = colorForLevel(level);
    const displayLabel = label ?? l.levels[level - 1];
    const scale = size === "small" ? 0.7 : 1;
    const barWidth = size === "small" ? 3 : 4;

    return (
        <div
            className={cn("difficulty-gauge", className)}
            role="img"
            aria-label={l.ariaLabel(displayLabel ?? "", level)}
        >
            <div className="difficulty-gauge__bars">
                {BAR_HEIGHTS.map((height, i) => {
                    const filled = i < level;
                    return (
                        <span
                            key={i}
                            className="difficulty-gauge__bar"
                            style={{
                                height: height * scale,
                                width: barWidth,
                                backgroundColor: filled ? color : "var(--lana-border-main)",
                                opacity: filled ? 1 : 0.4,
                            }}
                        />
                    );
                })}
            </div>

            {showLabel && (
                <span className="difficulty-gauge__label">
                    {displayLabel}
                </span>
            )}
        </div>
    );
};
