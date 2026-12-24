import React from "react";
import { AvatarLib } from "@/app/(ui)/component-library/atoms/badge-avatar/avatar-picture-lib";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface PersonLibProps {
    name: string;
    /** Nom dont tirer les initiales quand `name` porte aussi une civilité ou une fonction. */
    avatarName?: string;
    avatarSrc?: string | null;
    /** Appartenance, sous le nom (équipe, service…). */
    tag?: string | null;
    /** Couleur de la pastille de `tag`. */
    tagColor?: string;
    className?: string;
}

/** Photo (ou initiales), nom et appartenance d'une personne. */
export function PersonLib({ name, avatarName, avatarSrc, tag, tagColor, className }: Readonly<PersonLibProps>) {
    return (
        <span className={cn("person-lib", className)}>
            {/* Décoratif : le nom est écrit à côté. */}
            <span aria-hidden="true">
                <AvatarLib src={avatarSrc ?? undefined} name={avatarName ?? name} size="medium" />
            </span>
            <span className="person-lib__identity">
                <span className="person-lib__name">{name}</span>
                {tag && (
                    <span className="person-lib__tag" style={{ "--person-tag-color": tagColor } as React.CSSProperties}>{tag}</span>
                )}
            </span>
        </span>
    );
}

export interface PersonListLibProps {
    people: (PersonLibProps & { id: string })[];
    /** Personnes non montrées, ex. « +4 ». */
    more?: string;
    /** Nom accessible de la liste. */
    ariaLabel: string;
    className?: string;
}

/** Des personnes côte à côte, à la ligne quand la place manque. */
export function PersonListLib({ people, more, ariaLabel, className }: Readonly<PersonListLibProps>) {
    return (
        <span className={cn("person-list-lib", className)} role="list" aria-label={ariaLabel}>
            {people.map(({ id, ...person }) => (
                <span key={id} role="listitem">
                    <PersonLib {...person} />
                </span>
            ))}
            {more && <span role="listitem" className="person-list-lib__more">{more}</span>}
        </span>
    );
}
