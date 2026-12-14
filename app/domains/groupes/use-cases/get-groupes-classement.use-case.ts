import { isErr, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { THEME_GLOBAL } from "@/app/domains/deputes/dto/score-classement.dto";
import { GroupesClassementDTO } from "@/app/domains/groupes/dto/groupe-classement.dto";
import { IGroupesClassementRepository } from "@/app/domains/groupes/repositories/IGroupesClassementRepository";
import { mapEntityToGroupeClassementLigneDTO } from "@/app/domains/groupes/mappers/groupe-classement.mapper";
import { assembleClassement } from "@/app/domains/deputes/score-classement";

/**
 * Classement des groupes d'une législature sur le score global
 * (`THEME_GLOBAL`) ou sur un thème. Thème inconnu → `NOT_FOUND` ; législature
 * sans score → classement vide.
 */
export async function getGroupesClassementUseCase(
    repository: IGroupesClassementRepository,
    legislature: number,
    theme: string
): Promise<Result<GroupesClassementDTO, "NOT_FOUND" | "DB_ERROR">> {
    const [themes, lignes] = await Promise.all([
        fromRepository(() => repository.getThemes()),
        fromRepository(() =>
            theme === THEME_GLOBAL ? repository.getClassementGlobal(legislature) : repository.getClassementTheme(legislature, theme)
        ),
    ]);
    if (isErr(themes)) return themes;
    if (isErr(lignes)) return lignes;
    return assembleClassement(theme, themes.data, lignes.data.map(mapEntityToGroupeClassementLigneDTO), (l) => l.label);
}
