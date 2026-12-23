import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import { mapEntityToParoleDTO } from "@/app/domains/debats/mappers/debats.mapper";

/** Réunit les paragraphes qui se suivent d'un même orateur en une seule prise de parole. */
export function regrouperParoles(paragraphes: ParoleDTO[]): ParoleDTO[] {
    const paroles: ParoleDTO[] = [];
    for (const paragraphe of paragraphes) {
        const precedente = paroles.at(-1);
        if (precedente && precedente.orateur === paragraphe.orateur) {
            precedente.texte += `\n${paragraphe.texte}`;
        } else {
            paroles.push({ ...paragraphe });
        }
    }
    return paroles;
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

    const paroles = regrouperParoles(reporterGouvernement(read.data.map(mapEntityToParoleDTO)));
    return ok(uid ? paroles.filter((p) => p.acteurUid === uid) : paroles);
}
