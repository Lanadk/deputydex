import { CAMP_AUTRES } from "@/app/domains/debats/camp";
import { campDe } from "@/app/domains/debats/debat-paroles";
import { compterMots } from "@/app/domains/debats/compter-mots";
import { nomOrateur } from "@/app/domains/debats/orateur-nom";
import { sortParMots } from "@/app/domains/debats/sort-prises-de-parole";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import type { CampParoleDTO, OrateurParoleDTO, PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

const ajouter = <T extends CampParoleDTO | OrateurParoleDTO>(lignes: Map<string, T>, cle: string, vide: T, mots: number) => {
    const ligne = lignes.get(cle) ?? vide;
    lignes.set(cle, { ...ligne, prisesDeParole: ligne.prisesDeParole + 1, mots: ligne.mots + mots });
};

/**
 * Les mêmes mesures qu'un débat, pour l'échange d'une question, déjà chargé avec
 * sa page. Pas de temps de parole : une question écrite n'en a pas.
 */
export function prisesDeParoleDepuisEchange(paroles: ParoleDTO[]): PrisesDeParoleDTO {
    const camps = new Map<string, CampParoleDTO>();
    const orateurs = new Map<string, OrateurParoleDTO>();
    for (const parole of paroles) {
        const camp = campDe(parole) ?? CAMP_AUTRES;
        const nom = nomOrateur(parole.orateur);
        const key = `${camp}|${parole.acteurUid ?? nom}`;
        const mots = compterMots(parole.texte);
        const vide = { camp, prisesDeParole: 0, mots: 0, tempsSecondes: null };
        ajouter(camps, camp, { ...vide, orateurs: 0 }, mots);
        ajouter(orateurs, key, { ...vide, key, acteurUid: parole.acteurUid, nom }, mots);
    }
    const lignes = [...orateurs.values()];
    return {
        camps: sortParMots([...camps.values()].map((c) => ({ ...c, orateurs: lignes.filter((o) => o.camp === c.camp).length }))),
        orateurs: sortParMots(lignes),
        partChronometree: null,
    };
}
