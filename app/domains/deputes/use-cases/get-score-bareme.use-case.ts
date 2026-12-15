import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { ScoreBaremeDTO } from "@/app/domains/deputes/dto/score-bareme.dto";
import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { GroupeScoreReferenceEntity, ScorePercentileEntity } from "@/app/domains/deputes/entities/score-bareme.entity";
import { IScoreBaremeRepository } from "@/app/domains/deputes/repositories/IScoreBaremeRepository";
import { normaliserPoids } from "@/app/domains/deputes/score-personnalise";
import { sortThemesClassement } from "@/app/domains/deputes/score-classement";

/**
 * Thèmes (du plus lourd au plus léger, poids par défaut ramenés en %),
 * percentiles regroupés par député dans l'ordre des thèmes (thème sans ligne :
 * null) et groupes classables.
 */
export function assembleScoreBareme(
    themesRef: readonly ScoreThemeRefEntity[],
    percentiles: readonly ScorePercentileEntity[],
    groupes: readonly GroupeScoreReferenceEntity[]
): ScoreBaremeDTO {
    const dixiemes = normaliserPoids(Object.fromEntries(themesRef.map((t) => [t.theme, t.poids])));
    const themes = sortThemesClassement(themesRef).map((t) => ({
        id: t.id,
        label: t.label,
        description: t.description,
        poids: (dixiemes.get(t.id) ?? 0) / 10,
    }));
    const indexTheme = new Map(themes.map((t, i) => [t.id, i]));

    const deputes = new Map<string, { uid: string; groupeUid: string | null; percentiles: (number | null)[] }>();
    for (const ligne of percentiles) {
        const i = indexTheme.get(ligne.theme);
        if (i === undefined) continue;
        const depute = deputes.get(ligne.acteur_uid)
            ?? { uid: ligne.acteur_uid, groupeUid: ligne.groupe_uid, percentiles: themes.map(() => null) };
        depute.percentiles[i] = ligne.percentile;
        deputes.set(ligne.acteur_uid, depute);
    }

    return {
        themes,
        deputes: [...deputes.values()],
        groupes: groupes.map((g) => ({ uid: g.groupe_uid, code: g.code })),
    };
}

/** De quoi recalculer les scores d'une législature avec un barème choisi ; législature sans score → listes vides. */
export async function getScoreBaremeUseCase(
    repository: IScoreBaremeRepository,
    legislature: number
): Promise<Result<ScoreBaremeDTO, "DB_ERROR">> {
    const [themes, percentiles, groupes] = await Promise.all([
        fromRepository(() => repository.getThemes()),
        fromRepository(() => repository.getPercentiles(legislature)),
        fromRepository(() => repository.getGroupesReferences(legislature)),
    ]);
    if (isErr(themes)) return themes;
    if (isErr(percentiles)) return percentiles;
    if (isErr(groupes)) return groupes;
    return ok(assembleScoreBareme(themes.data, percentiles.data, groupes.data));
}
