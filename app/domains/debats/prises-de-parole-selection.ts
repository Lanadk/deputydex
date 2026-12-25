import type { OrateurParoleDTO, PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

/** Groupe (ou Gouvernement) et orateur choisis ; null : pas de filtre. */
export type SelectionParole = { camp: string | null; orateur: { nom: string; acteurUid: string | null } | null };

/** Les orateurs retenus, leurs totaux et la part de l'ensemble (en %) qu'ils représentent. */
export function selectionnerParole({ camps, orateurs }: PrisesDeParoleDTO, { camp, orateur }: SelectionParole) {
    const estChoisi = (o: OrateurParoleDTO) =>
        !orateur || (orateur.acteurUid ? o.acteurUid === orateur.acteurUid : o.nom === orateur.nom);
    const lignes = orateurs.filter((o) => (camp === null || o.camp === camp) && estChoisi(o));
    const mesurer = (cle: "prisesDeParole" | "mots") => {
        const total = lignes.reduce((somme, l) => somme + l[cle], 0);
        const ensemble = camps.reduce((somme, c) => somme + c[cle], 0);
        return { total, part: ensemble > 0 ? Math.round((100 * total) / ensemble) : 0 };
    };
    return { lignes, prisesDeParole: mesurer("prisesDeParole"), mots: mesurer("mots") };
}
