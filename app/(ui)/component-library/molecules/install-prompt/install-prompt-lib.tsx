"use client";

import React from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { ArrowDown, X } from "lucide-react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";

export interface InstallPromptLibProps {
    /** Icône de l'application (image carrée). */
    icon: React.ReactNode;
    title: string;
    /** Ce que l'installation apporte, en une phrase. */
    description: React.ReactNode;
    /** Étapes à suivre quand l'utilisateur installe lui-même (iPhone) : liste numérotée. */
    steps?: React.ReactNode[];
    /** Bouton d'installation, quand le navigateur sait installer en un geste (Android). */
    action?: { label: string; onClick: () => void };
    /** Flèche animée sous le bandeau, vers une commande du navigateur située en bas de l'écran (Partager sur iPhone). */
    pointsDown?: boolean;
    onDismiss: () => void;
    /** Nom accessible du bouton de fermeture. */
    dismissLabel?: string;
    className?: string;
}

/**
 * Suggestion d'installer le site comme une application. Non positionnée :
 * l'appelant la place (en bas de l'écran, dans une démo…).
 * `role="region"` nommée par son titre, pas `alert` : elle ne doit pas
 * interrompre un lecteur d'écran à son apparition.
 */
export const InstallPromptLib: React.FC<InstallPromptLibProps> = ({
    icon,
    title,
    description,
    steps,
    action,
    pointsDown = false,
    onDismiss,
    dismissLabel,
    className = "",
}) => {
    const titleId = React.useId();
    const defaultDismiss = useLanaLabels().installPrompt.dismiss;
    dismissLabel ??= defaultDismiss;

    return (
        <section role="region" aria-labelledby={titleId} className={`install-prompt-lib ${className}`}>
            <div className="install-prompt-lib__card">
                <div className="install-prompt-lib__header">
                    <span className="install-prompt-lib__icon" aria-hidden="true">{icon}</span>
                    <div className="install-prompt-lib__heading">
                        <p id={titleId} className="install-prompt-lib__title">{title}</p>
                        <p className="install-prompt-lib__description">{description}</p>
                    </div>
                    <button type="button" className="install-prompt-lib__close" aria-label={dismissLabel} onClick={onDismiss}>
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                {steps && steps.length > 0 && (
                    <ol className="install-prompt-lib__steps">
                        {steps.map((step, index) => (
                            <li key={index} className="install-prompt-lib__step">
                                <span className="install-prompt-lib__step-number" aria-hidden="true">{index + 1}</span>
                                <span>{step}</span>
                            </li>
                        ))}
                    </ol>
                )}

                {action && (
                    <div className="install-prompt-lib__action">
                        <ButtonLib text={action.label} onClick={action.onClick} />
                    </div>
                )}
            </div>

            {pointsDown && (
                <span className="install-prompt-lib__pointer" aria-hidden="true">
                    <ArrowDown className="h-7 w-7" strokeWidth={2.5} />
                </span>
            )}
        </section>
    );
};
