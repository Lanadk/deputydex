import { err, ok, Result } from "@/app/_shared/result-pattern/result";
import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { ScoreClassementDTO, ScoreThemeOptionDTO, THEME_GLOBAL } from "@/app/domains/deputes/dto/score-classement.dto";

type LigneClassee = { rang: number | null; score: number | null };

/** Forme d'un id de thème (`THEME_GLOBAL` compris) : minuscules, chiffres et `_`. */
export function isThemeIdValide(theme: string): boolean {
    return /^[a-z0-9_]{1,40}$/.test(theme);
}

/**
 * Ordre d'un classement (députés ou groupes) : par rang, ex æquo par nom ;
 * puis les non classés (sans rang), par score décroissant (un groupe de moins
 * de 15 membres a un score sans rang), puis par nom. Ne modifie pas la liste
 * reçue.
 */
export function sortClassement<T extends LigneClassee>(lignes: readonly T[], nom: (ligne: T) => string): T[] {
    const parNom = (a: T, b: T) => nom(a).localeCompare(nom(b), "fr");
    return [...lignes].sort((a, b) => {
        if (a.rang != null && b.rang != null) return a.rang - b.rang || parNom(a, b);
        if (a.rang != null) return -1;
        if (b.rang != null) return 1;
        return (b.score ?? -1) - (a.score ?? -1) || parNom(a, b);
    });
}

/** Thèmes proposés : du plus lourd au plus léger, puis par libellé. */
export function sortThemesClassement(themes: readonly ScoreThemeRefEntity[]): ScoreThemeOptionDTO[] {
    return [...themes]
        .sort((a, b) => b.poids - a.poids || a.libelle.localeCompare(b.libelle, "fr"))
        .map((t) => ({ id: t.theme, label: t.libelle, description: t.description, unite: t.unite }));
}

/**
 * Classement sur `theme` (`THEME_GLOBAL` ou un thème actif) : lignes triées,
 * nombre de classés et thèmes proposés. Thème inconnu → `NOT_FOUND`.
 */
export function assembleClassement<T extends LigneClassee>(
    theme: string,
    themesRef: readonly ScoreThemeRefEntity[],
    lignes: readonly T[],
    nom: (ligne: T) => string
): Result<ScoreClassementDTO<T>, "NOT_FOUND"> {
    const themes = sortThemesClassement(themesRef);
    const choisi = themes.find((t) => t.id === theme);
    if (theme !== THEME_GLOBAL && choisi === undefined) return err("NOT_FOUND");
    return ok({
        theme,
        unite: choisi?.unite ?? null,
        effectif: lignes.filter((l) => l.rang != null).length,
        themes,
        lignes: sortClassement(lignes, nom),
    });
}
