import { ScrutinSiegeEntity } from "@/app/domains/scrutins/entities/scrutin-siege.entity";
import { ScrutinHemicycleDTO, ScrutinSiegeDTO, ScrutinSiegePosition } from "@/app/domains/scrutins/dto/scrutin-hemicycle.dto";
import { votePositionLabel } from "@/app/domains/votes/vote-position";

const POSITIONS: readonly ScrutinSiegePosition[] = ["pour", "contre", "abstention", "non_votant", "absent"];

// [etape:position-affichee]
function siegePosition(position: string | null): ScrutinSiegePosition {
    if (position === null) return "absent";
    return (POSITIONS as readonly string[]).includes(position) ? (position as ScrutinSiegePosition) : "non_votant";
}
// [/etape:position-affichee]

const MILIEU_DE_LA_SALLE = 325;

/** Le siège du milieu de chaque groupe : la place d'un député dont l'AN a effacé le siège. */
function placeParGroupe(entities: ScrutinSiegeEntity[]): Map<string | null, number> {
    const places = new Map<string | null, number[]>();
    for (const { place, groupe_code } of entities) {
        if (place !== null) places.set(groupe_code, [...(places.get(groupe_code) ?? []), place]);
    }
    return new Map([...places].map(([code, list]) => {
        const ranges = list.toSorted((a, b) => a - b);
        return [code, ranges[Math.floor(ranges.length / 2)] ?? MILIEU_DE_LA_SALLE];
    }));
}

/**
 * Hémicycle d'un scrutin, à partir des députés en mandat ce jour-là :
 *
 * - un député par siège : quand deux mandats se chevauchent sur le même siège (jour de
 *   renouvellement), on garde celui qui a voté, à défaut le premier par uid. Tout votant est
 *   gardé : les totaux sont ceux du scrutin ;
 * - sièges rangés de la gauche vers la droite de la salle : dans la numérotation de l'AN,
 *   les numéros élevés sont à gauche ;
 * - un député sans vote enregistré est « absent ».
 */
export function buildScrutinHemicycle(entities: ScrutinSiegeEntity[]): ScrutinHemicycleDTO {
    // [etape:un-siege-par-numero]
    const parDepute = new Map<string, ScrutinSiegeEntity>();
    const placesPrises = new Set<number>();
    const votantsDabord = entities.toSorted((a, b) =>
        Number(a.position === null) - Number(b.position === null) || (a.depute_uid < b.depute_uid ? -1 : 1));
    for (const entity of votantsDabord) {
        const siegePris = entity.place !== null && placesPrises.has(entity.place);
        if (parDepute.has(entity.depute_uid) || (siegePris && entity.position === null)) continue;
        parDepute.set(entity.depute_uid, entity);
        if (entity.place !== null) placesPrises.add(entity.place);
    }
    // [/etape:un-siege-par-numero]

    // [etape:ordre-dans-la-salle]
    const placeDuGroupe = placeParGroupe(entities);
    const retenus = [...parDepute.values()]
        .map((entity) => ({ ...entity, place: entity.place ?? placeDuGroupe.get(entity.groupe_code) ?? MILIEU_DE_LA_SALLE }))
        .sort((a, b) => b.place - a.place);
    // [/etape:ordre-dans-la-salle]

    const sieges: ScrutinSiegeDTO[] = retenus.map((e) => {
        const position = siegePosition(e.position);
        return {
            place: e.place,
            deputeUid: e.depute_uid,
            nomComplet: [e.prenom, e.nom].filter(Boolean).join(" ") || e.depute_uid,
            groupeCode: e.groupe_code,
            position,
            positionLabel: position === "absent" ? "Absent" : votePositionLabel(position),
            photoUrl: e.photo_path,
        };
    });

    // Libellés des groupes envoyés une seule fois (et non sur chacun des ~577 sièges).
    const groupes: Record<string, string> = {};
    for (const e of retenus) {
        if (e.groupe_code && !groupes[e.groupe_code]) groupes[e.groupe_code] = e.groupe_label ?? e.groupe_code;
    }

    const totaux = Object.fromEntries(POSITIONS.map((p) => [p, 0])) as Record<ScrutinSiegePosition, number>;
    for (const siege of sieges) totaux[siege.position]++;

    return { sieges, groupes, totaux };
}
