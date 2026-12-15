import { useMemo } from "react";
import { useAsyncData, type AsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { useScoreBaremeChoisi } from "@/app/(ui)/providers/score-bareme-provider";
import { ScoreBaremeDTO } from "@/app/domains/deputes/dto/score-bareme.dto";
import { calculerScoresBareme, memeBareme, poidsApplicables, poidsParDefaut, type ScoresBareme } from "@/app/domains/deputes/score-bareme";
import type { PoidsThemes } from "@/app/domains/deputes/score-personnalise";

export type ScoreBareme = {
    bareme: AsyncData<ScoreBaremeDTO>;
    /**
     * Un barème choisi est enregistré : les scores globaux affichés doivent
     * venir de `scores` (null tant qu'ils ne sont pas calculés).
     */
    personnalise: boolean;
    /** Barème appliqué, en % ; null tant que les thèmes ne sont pas chargés. */
    poids: Record<string, number> | null;
    /** Scores avec le barème choisi ; null avec le barème par défaut ou en chargement. */
    scores: ScoresBareme | null;
    /** Applique un barème (le barème par défaut revient à ne rien enregistrer). */
    appliquer: (poids: PoidsThemes) => void;
};

/**
 * Barème du score de l'utilisateur sur une législature. Les percentiles ne
 * sont chargés que s'il a choisi un barème, ou avec `toujours` (page qui
 * affiche le réglage).
 */
export function useScoreBareme(legislature: number | null, { toujours = false }: { toujours?: boolean } = {}): ScoreBareme {
    const { poidsChoisis, choisir } = useScoreBaremeChoisi();
    const charger = legislature !== null && (toujours || poidsChoisis !== null);
    const bareme = useAsyncData<ScoreBaremeDTO>(
        charger ? () => deputesGateway.getScoreBareme(legislature) : null,
        `score-bareme|${legislature}|${charger}`
    );
    const dto = bareme.data;

    const poids = useMemo(() => {
        if (!dto) return null;
        const defaut = poidsParDefaut(dto);
        const choisis = poidsChoisis === null ? null : poidsApplicables(dto, poidsChoisis);
        return choisis === null || memeBareme(choisis, defaut) ? { defaut, applique: defaut, personnalise: false } : { defaut, applique: choisis, personnalise: true };
    }, [dto, poidsChoisis]);

    const scores = useMemo(
        () => (dto && poids?.personnalise ? calculerScoresBareme(dto, poids.applique) : null),
        [dto, poids]
    );

    const appliquer = (nouveaux: PoidsThemes) => {
        choisir(poids && memeBareme(nouveaux, poids.defaut) ? null : nouveaux);
    };

    return {
        bareme,
        // Avant le chargement, un barème enregistré est réputé personnalisé : on
        // n'affiche pas le score par défaut pour le remplacer un instant après.
        personnalise: poids ? poids.personnalise : poidsChoisis !== null,
        poids: poids?.applique ?? null,
        scores,
        appliquer,
    };
}

export type ScoreGlobal = { score: number | null; rang: number | null; effectif: number | null };

/**
 * Score global à afficher sur une fiche : celui du barème choisi s'il y en a
 * un (`choisir` le trouve dans les scores calculés), sinon `recu`. undefined :
 * en chargement.
 */
export function scoreGlobalAffiche(
    bareme: ScoreBareme,
    recu: ScoreGlobal | undefined,
    choisir: (scores: ScoresBareme) => ScoreGlobal | undefined
): ScoreGlobal | undefined {
    if (!bareme.personnalise) return recu;
    if (bareme.scores === null) return undefined;
    return choisir(bareme.scores) ?? { score: null, rang: null, effectif: null };
}

/** Thèmes d'un score avec les poids du barème choisi (thème absent : 0) ; tels quels sans barème choisi. */
export function composantesDuBareme<C extends { id: string; poids: number }>(bareme: ScoreBareme, composantes: readonly C[]): C[] {
    const { poids } = bareme;
    if (!bareme.personnalise || poids === null) return [...composantes];
    return composantes.map((c) => ({ ...c, poids: poids[c.id] ?? 0 }));
}