import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import { estLibelleGenerique } from "@/app/domains/debats/orateur-nom";
import { mapEntityToParoleDTO } from "@/app/domains/debats/mappers/debats.mapper";

/** Réunit les paragraphes qui se suivent d'un même orateur en une seule prise de parole. */
export function regrouperParoles(paragraphes: ParoleDTO[]): ParoleDTO[] {
    const paroles: ParoleDTO[] = [];
    for (const paragraphe of paragraphes) {
        const precedente = paroles.at(-1);
        if (precedente && precedente.orateur === paragraphe.orateur && precedente.rubrique === paragraphe.rubrique) {
            precedente.texte += `\n${paragraphe.texte}`;
            if (paragraphe.autresOrateurs) {
                precedente.autresOrateurs = [...new Set([...(precedente.autresOrateurs ?? []), ...paragraphe.autresOrateurs])];
            }
        } else {
            paroles.push({ ...paragraphe });
        }
    }
    return paroles;
}

/** Un paragraphe sans intertitre reste dans la partie du précédent. */
export function reporterRubriques(paroles: ParoleDTO[]): ParoleDTO[] {
    let courante: string | null = null;
    return paroles.map((p) => {
        courante = p.rubrique ?? courante;
        return { ...p, rubrique: courante };
    });
}

/** « M. le ministre » reprend le nom imprimé ailleurs pour la même personne. */
export function reporterNoms(paroles: ParoleDTO[]): ParoleDTO[] {
    const noms = new Map<string, string>();
    for (const p of paroles) {
        if (p.acteurUid && !noms.has(p.acteurUid) && !estLibelleGenerique(p.orateur)) noms.set(p.acteurUid, p.orateur);
    }
    return paroles.map((p) => {
        const nom = p.acteurUid && estLibelleGenerique(p.orateur) ? noms.get(p.acteurUid) : undefined;
        return nom ? { ...p, orateur: nom } : p;
    });
}

/** La qualité n'est imprimée que sur certains paragraphes : elle vaut pour tout le débat. */
export function reporterGouvernement(paroles: ParoleDTO[]): ParoleDTO[] {
    const membres = new Set(paroles.filter((p) => p.gouvernement && p.acteurUid).map((p) => p.acteurUid));
    return paroles.map((p) => (p.acteurUid && membres.has(p.acteurUid) ? { ...p, gouvernement: true } : p));
}

/**
 * Prises de parole d'un débat ; avec `uid`, seulement celles de ce député.
 * Le regroupement porte sur le débat entier, avant de filtrer.
 */
export async function getParolesUseCase(
    repository: IDebatsRepository,
    legislature: number,
    debatId: string,
    uid?: string
): Promise<Result<ParoleDTO[], "NOT_FOUND" | "DB_ERROR">> {
    const read = await fromRepository(() => repository.getParagraphes(legislature, debatId));
    if (isErr(read)) return read;
    if (read.data.length === 0) return err("NOT_FOUND");

    const paragraphes = read.data.map(mapEntityToParoleDTO);
    const paroles = regrouperParoles(reporterNoms(reporterGouvernement(reporterRubriques(paragraphes))));
    return ok(uid ? paroles.filter((p) => p.acteurUid === uid || p.autresOrateurs?.includes(uid)) : paroles);
}
