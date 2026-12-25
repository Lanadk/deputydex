import { campDe, campsDe, CritèresParoles, filtrerParoles, orateursDe } from "@/app/domains/debats/debat-paroles";
import { nomOrateur } from "@/app/domains/debats/orateur-nom";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

/** Groupes et orateurs qu'on peut encore choisir : ceux du chapitre, et pour les orateurs, du groupe. */
export function choixDisponibles(paroles: ParoleDTO[], { rubrique, camp }: Pick<CritèresParoles, "rubrique" | "camp">) {
    const duChapitre = filtrerParoles(paroles, { rubrique, camp: null, orateur: null });
    return {
        camps: campsDe(duChapitre),
        orateurs: orateursDe(filtrerParoles(duChapitre, { rubrique: null, camp, orateur: null })),
    };
}

/** Choisir un orateur choisit son groupe ; aucun pour un intervenant sans groupe. */
export function criteresPourOrateur(paroles: ParoleDTO[], criteres: CritèresParoles, orateur: string | null): CritèresParoles {
    if (orateur === null) return { ...criteres, orateur };
    const parole = filtrerParoles(paroles, { rubrique: criteres.rubrique, camp: null, orateur })
        .find((p) => nomOrateur(p.orateur) === orateur);
    return { ...criteres, orateur, camp: parole ? campDe(parole) : null };
}

/** Changer de groupe retire l'orateur qui n'en est pas ; « tout le monde » le retire aussi. */
export function criteresPourCamp(paroles: ParoleDTO[], criteres: CritèresParoles, camp: string | null): CritèresParoles {
    const garde = camp !== null && criteres.orateur !== null
        && choixDisponibles(paroles, { rubrique: criteres.rubrique, camp }).orateurs.includes(criteres.orateur);
    return { ...criteres, camp, orateur: garde ? criteres.orateur : null };
}

/** Changer de chapitre retire le groupe et l'orateur qui n'y prennent pas la parole. */
export function criteresPourChapitre(paroles: ParoleDTO[], criteres: CritèresParoles, rubrique: string | null): CritèresParoles {
    const camp = criteres.camp !== null && choixDisponibles(paroles, { rubrique, camp: null }).camps.includes(criteres.camp)
        ? criteres.camp
        : null;
    const garde = criteres.orateur !== null && choixDisponibles(paroles, { rubrique, camp }).orateurs.includes(criteres.orateur);
    return { rubrique, camp, orateur: garde ? criteres.orateur : null };
}
