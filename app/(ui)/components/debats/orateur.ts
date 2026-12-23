import { getCanonicalGroupTheme, getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

/** Propriétés d'affichage (`PersonLib`) d'un orateur ou de l'auteur d'une question. */
export function personneProps(orateur: { nom: string; photo: string | null; groupeCode?: string | null }) {
    const code = orateur.groupeCode;
    return {
        name: orateur.nom,
        avatarName: orateur.nom.replace(/^(M\.|Mme) |,.*$/g, ""),
        avatarSrc: orateur.photo,
        tag: code ? getGroupFullLabel(code) : null,
        tagColor: code ? getCanonicalGroupTheme(code).chart : undefined,
    };
}
