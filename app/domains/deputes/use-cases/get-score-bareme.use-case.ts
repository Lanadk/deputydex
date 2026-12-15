import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { ScoreBaremeDTO, ScoreBaremeScenarioDTO, ScoreBaremeThemeDTO } from "@/app/domains/deputes/dto/score-bareme.dto";
import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { GroupeScoreReferenceEntity, ScorePercentileEntity, ScoreScenarioRefEntity } from "@/app/domains/deputes/entities/score-bareme.entity";
import { IScoreBaremeRepository } from "@/app/domains/deputes/repositories/IScoreBaremeRepository";
import { normaliserPoids } from "@/app/domains/deputes/score-personnalise";
import { sortThemesClassement } from "@/app/domains/deputes/score-classement";

type ScenarioRef = Omit<ScoreScenarioRefEntity, "theme" | "poids"> & { poids: Record<string, number> };

/** Scénarios dans l'ordre d'affichage (`ordre`, puis id). */
export function sortScenariosBareme<T extends { ordre: number; scenario: string }>(scenarios: readonly T[]): T[] {
    return [...scenarios].sort((a, b) => a.ordre - b.ordre || a.scenario.localeCompare(b.scenario));
}

const SCENARIO_DEFAUT_DE_SECOURS: ScenarioRef = {
    scenario: "defaut",
    libelle: "Barème par défaut",
    description: "Le barème proposé par DeputyDex.",
    ordre: 0,
    par_defaut: true,
    poids: {},
};

/**
 * Scénarios proposés pour les thèmes du barème. Le scénario par défaut prend
 * les poids par défaut des thèmes (sans scénario par défaut en base, un est
 * ajouté en tête). Les autres sont ramenés en % au dixième et ne sont proposés
 * que si tous leurs thèmes sont actifs et que leurs parts font 100 % pile,
 * comme un barème réglé à la main.
 */
export function assembleScenarios(
    themes: readonly ScoreBaremeThemeDTO[],
    lignes: readonly ScoreScenarioRefEntity[]
): ScoreBaremeScenarioDTO[] {
    const parScenario = new Map<string, ScenarioRef>();
    for (const { theme, poids, ...scenario } of lignes) {
        const courant = parScenario.get(scenario.scenario) ?? { ...scenario, poids: {} };
        if (theme !== null && poids !== null) courant.poids[theme] = poids;
        parScenario.set(scenario.scenario, courant);
    }
    const scenarios = sortScenariosBareme([...parScenario.values()]);
    if (!scenarios.some((s) => s.par_defaut)) scenarios.unshift(SCENARIO_DEFAUT_DE_SECOURS);

    const ids = themes.map((t) => t.id);
    const complet = (parts: (id: string) => number) => Object.fromEntries(ids.map((id) => [id, parts(id)]));
    const poidsDefaut = new Map(themes.map((t) => [t.id, t.poids]));

    return scenarios.flatMap((s) => {
        const base = { id: s.scenario, label: s.libelle, description: s.description, parDefaut: s.par_defaut };
        if (s.par_defaut) return [{ ...base, poids: complet((id) => poidsDefaut.get(id) ?? 0) }];

        if (Object.keys(s.poids).some((theme) => !poidsDefaut.has(theme))) return [];
        const dixiemes = normaliserPoids(s.poids);
        const total = [...dixiemes.values()].reduce((somme, d) => somme + d, 0);
        return total === 1000 ? [{ ...base, poids: complet((id) => (dixiemes.get(id) ?? 0) / 10) }] : [];
    });
}

/**
 * Thèmes (du plus lourd au plus léger, poids par défaut ramenés en %),
 * scénarios, percentiles regroupés par député dans l'ordre des thèmes (thème
 * sans ligne : null) et groupes classables.
 */
export function assembleScoreBareme(
    themesRef: readonly ScoreThemeRefEntity[],
    percentiles: readonly ScorePercentileEntity[],
    groupes: readonly GroupeScoreReferenceEntity[],
    scenarios: readonly ScoreScenarioRefEntity[]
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
        scenarios: assembleScenarios(themes, scenarios),
        deputes: [...deputes.values()],
        groupes: groupes.map((g) => ({ uid: g.groupe_uid, code: g.code })),
    };
}

/** De quoi recalculer les scores d'une législature avec un barème choisi ; législature sans score → listes vides. */
export async function getScoreBaremeUseCase(
    repository: IScoreBaremeRepository,
    legislature: number
): Promise<Result<ScoreBaremeDTO, "DB_ERROR">> {
    const [themes, scenarios, percentiles, groupes] = await Promise.all([
        fromRepository(() => repository.getThemes()),
        fromRepository(() => repository.getScenarios()),
        fromRepository(() => repository.getPercentiles(legislature)),
        fromRepository(() => repository.getGroupesReferences(legislature)),
    ]);
    if (isErr(themes)) return themes;
    if (isErr(scenarios)) return scenarios;
    if (isErr(percentiles)) return percentiles;
    if (isErr(groupes)) return groupes;
    return ok(assembleScoreBareme(themes.data, percentiles.data, groupes.data, scenarios.data));
}
