import { err, ok, Result } from "@/app/_shared/result-pattern/result";
import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { THEME_GLOBAL } from "@/app/domains/deputes/constants/score-theme.constants";
import type { ScoreClassementDTO, ScoreThemeOptionDTO } from "@lanadk/deputydex-contracts";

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

/** Sens de lecture d'un classement : du plus haut score au plus bas, ou l'inverse. */
export type OrdreClassement = "meilleurs" | "moins-bons";

export function parseOrdreClassement(value: string | null): OrdreClassement {
    return value === "moins-bons" ? "moins-bons" : "meilleurs";
}

/**
 * Classement (trié par `sortClassement`) lu dans l'ordre demandé. « moins-bons » :
 * les classés du dernier rang au premier (ex æquo toujours par nom), les non
 * classés restent à la fin. Ne modifie pas la liste reçue.
 */
export function ordonnerClassement<T extends LigneClassee>(lignes: readonly T[], ordre: OrdreClassement): T[] {
    if (ordre === "meilleurs") return [...lignes];
    const classees = lignes.filter((l) => l.rang != null);
    const nonClassees = lignes.filter((l) => l.rang == null);
    return [...classees.sort((a, b) => (b.rang ?? 0) - (a.rang ?? 0)), ...nonClassees];
}

/** Nom de tri d'un député dans le classement : nom puis prénom. */
export function nomTriDepute(ligne: { nom: string | null; prenom: string | null }): string {
    return `${ligne.nom ?? ""} ${ligne.prenom ?? ""}`;
}

/** Le même classement avec des scores et rangs remplacés (ex. barème choisi) : effectif recompté, lignes retriées. */
export function reclasserClassement<T extends LigneClassee>(
    classement: ScoreClassementDTO<T>,
    lignes: readonly T[],
    nom: (ligne: T) => string
): ScoreClassementDTO<T> {
    return { ...classement, effectif: lignes.filter((l) => l.rang != null).length, lignes: sortClassement(lignes, nom) };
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
