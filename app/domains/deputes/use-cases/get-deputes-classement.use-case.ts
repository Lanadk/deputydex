import { isErr, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { DeputesClassementDTO, THEME_GLOBAL } from "@/app/domains/deputes/dto/score-classement.dto";
import { IDeputesClassementRepository } from "@/app/domains/deputes/repositories/IDeputesClassementRepository";
import { mapEntityToDeputeClassementLigneDTO } from "@/app/domains/deputes/mappers/depute-classement.mapper";
import { assembleClassement } from "@/app/domains/deputes/score-classement";

/**
 * Classement des députés d'une législature sur le score global
 * (`THEME_GLOBAL`) ou sur un thème. Thème inconnu → `NOT_FOUND` ; législature
 * sans score → classement vide.
 */
export async function getDeputesClassementUseCase(
    repository: IDeputesClassementRepository,
    legislature: number,
    theme: string
): Promise<Result<DeputesClassementDTO, "NOT_FOUND" | "DB_ERROR">> {
    const [themes, lignes] = await Promise.all([
        fromRepository(() => repository.getThemes()),
        fromRepository(() =>
            theme === THEME_GLOBAL ? repository.getClassementGlobal(legislature) : repository.getClassementTheme(legislature, theme)
        ),
    ]);
    if (isErr(themes)) return themes;
    if (isErr(lignes)) return lignes;
    return assembleClassement(
        theme,
        themes.data,
        lignes.data.map(mapEntityToDeputeClassementLigneDTO),
        (l) => `${l.nom ?? ""} ${l.prenom ?? ""}`
    );
}
