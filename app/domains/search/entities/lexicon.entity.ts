/** Les noms que la recherche reconnaît, tels que `deputydex-search` les indexe. */
export interface AliasEntity {
    text: string;
    /** `any` : suffit seul ; `uppercase` : en capitales ou après « groupe »… ; `cue` : seulement après. */
    match: "any" | "uppercase" | "cue";
    /** Mots qui montrent que le texte désigne autre chose (l'EPR de Flamanville). */
    unless: string[];
}

export interface GroupEntity {
    /** Famille : le code commun à travers les législatures. */
    id: string;
    label: string;
    codes: string[];
    /** Code de la législature la plus récente : celui de la fiche du groupe. */
    currentCode: string;
    aliases: AliasEntity[];
}

export interface DeputyEntity {
    id: string;
    firstName: string;
    lastName: string;
    currentGroup: string | null;
    groupCodes: string[];
    gender: "F" | "M" | null;
    /** `AAAA-MM-JJ`. */
    birthDate: string | null;
    /** Profession déclarée, puis catégorie et famille INSEE. */
    jobs: string[];
    departments: string[];
}

export interface LexiconEntity {
    groups: GroupEntity[];
    deputies: DeputyEntity[];
    /** Intitulés des ministères interrogés, tels qu'ils figurent dans les questions. */
    ministries: string[];
}
