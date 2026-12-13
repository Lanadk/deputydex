import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { LegislatureChiffresDTO } from "@/app/domains/legislatures/dto/legislature-chiffres.dto";
import { GroupeHemicycle, groupesGaucheDroite } from "@/app/(ui)/components/home/home-hemicycle.helpers";

/** Le grand chiffre d'une tuile ; `valeur` null : pas encore chargé. */
export type ChiffreVitrine = { valeur: number | null; libelle: string };

export type ChiffresVitrine = {
    /** Groupes ayant au moins un siège, de la gauche vers la droite. */
    parGroupe: GroupeHemicycle[];
    hemicycle: ChiffreVitrine;
    deputes: ChiffreVitrine;
    groupes: ChiffreVitrine;
    scrutins: ChiffreVitrine;
    gouvernements: ChiffreVitrine;
    /** « depuis N jours » (en cours) ou « N jours de législature » (terminée). */
    duree: string | null;
};

const pluriel = (n: number | null, un: string, plusieurs: string) => (n === 1 ? un : plusieurs);

/**
 * « Plus de 70 statistiques calculées » pour 78 : arrondi à la dizaine
 * inférieure, pour que la phrase reste vraie quand le catalogue grandit
 * sans qu'on la retouche. Sous 10, le nombre exact.
 */
export function libelleNombreStatistiques(total: number): string {
    if (total < 10) return `${total} ${pluriel(total, "statistique calculée", "statistiques calculées")}`;
    const arrondi = Math.floor(total / 10) * 10;
    return `${arrondi === total ? "" : "Plus de "}${arrondi} statistiques calculées`;
}

/**
 * Les chiffres de la législature en cours, un par rubrique : sièges occupés
 * (somme des effectifs des groupes), députés ayant siégé, groupes, scrutins,
 * gouvernements et durée.
 */
export function chiffresVitrine(chiffres: LegislatureChiffresDTO | null, groupes: GroupeCardDTO[]): ChiffresVitrine {
    const parGroupe = groupesGaucheDroite(groupes.map((g) => ({ code: g.groupeCode, sieges: g.groupeCountMembers, logo: g.groupeImg })));
    const sieges = parGroupe.reduce((total, g) => total + g.sieges, 0);
    const nbGroupes = parGroupe.length > 0 ? parGroupe.length : null;
    const gouvernements = chiffres?.gouvernements ?? null;
    const jours = chiffres?.dureeJours.toLocaleString("fr-FR");

    return {
        parGroupe,
        hemicycle: { valeur: sieges > 0 ? sieges : null, libelle: "sièges occupés" },
        deputes: { valeur: chiffres?.deputesAyantSiege ?? null, libelle: "députés ont siégé" },
        groupes: { valeur: nbGroupes, libelle: pluriel(nbGroupes, "groupe politique", "groupes politiques") },
        scrutins: { valeur: chiffres?.scrutins ?? null, libelle: "scrutins publics" },
        gouvernements: { valeur: gouvernements, libelle: pluriel(gouvernements, "gouvernement", "gouvernements") },
        duree: !chiffres ? null : chiffres.fin ? `${jours} jours de législature` : `depuis ${jours} jours`,
    };
}
