import React from "react";
import { InfoTipLib } from "@/app/(ui)/component-library/molecules/info-tip/info-tip-lib";
import { IconLibType } from "@/app/(ui)/component-library/types/icons.types";

export interface HeadingInfoLibProps {
    title: string;
    /** Contenu de la bulle « i », à droite du titre. */
    info: React.ReactNode;
    /** Nom accessible du bouton de la bulle (ex. « Pourquoi choisir son barème ? »). */
    infoLabel: string;
    /** Icône devant le titre. */
    icon?: IconLibType;
    /** Id du titre, pour qu'une section s'étiquette avec lui (`aria-labelledby`). */
    id?: string;
    /** Niveau du titre (défaut : 3). */
    level?: 2 | 3 | 4;
    className?: string;
}

/**
 * HeadingInfoLib
 * Titre de bloc en petites capitales, avec une bulle d'information alignée à
 * droite pour expliquer le bloc sans l'alourdir.
 */
export function HeadingInfoLib({ title, info, infoLabel, icon: Icon, id, level = 3, className = "" }: HeadingInfoLibProps) {
    const Titre = `h${level}` as const;
    return (
        <header className={`heading-info ${className}`}>
            <Titre id={id} className="heading-info__titre">
                {Icon && <Icon aria-hidden="true" size={16} />}
                {title}
            </Titre>
            <InfoTipLib ariaLabel={infoLabel} align="end">
                {info}
            </InfoTipLib>
        </header>
    );
}
