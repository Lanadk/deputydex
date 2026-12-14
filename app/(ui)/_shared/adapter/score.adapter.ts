import { ScoreUnite } from "@/app/domains/deputes/dto/depute-score.dto";
import { ScoreBreakdownItem } from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";
import { formatNombreFr } from "@/app/_shared/utils/number";

const SUFFIXE_UNITE: Record<ScoreUnite, string> = {
    pourcentage: " %",
    par_mois: " par mois",
    par_an: " par an",
};

/** Valeur brute d'un thème du score, avec son unité (ex. « 92 % », « 3,4 par mois ») ; null sans valeur. */
export function formatValeurScore(valeur: number | null, unite: ScoreUnite): string | null {
    if (valeur == null) return null;
    return `${formatNombreFr(valeur, { max: unite === "pourcentage" ? 0 : 1 })}${SUFFIXE_UNITE[unite]}`;
}

/** Rang dans un classement (ex. « 1er sur 577 », « 45e sur 577 ») ; null sans rang. */
export function formatRang(rang: number | null, effectif: number | null): string | null {
    if (rang == null || effectif == null) return null;
    return `${rang}${rang === 1 ? "er" : "e"} sur ${formatNombreFr(effectif, { max: 0 })}`;
}

type ComposanteScore = {
    label: string;
    description: string;
    poids: number;
    score: number | null;
    rang: number | null;
    effectif: number | null;
    valeur: number | null;
    unite: ScoreUnite;
};

/** Thèmes d'un score (député ou groupe) en lignes de `ScoreBreakdownCardLib`, dans l'ordre reçu. */
export function composantesToBreakdownItems(composantes: readonly ComposanteScore[]): ScoreBreakdownItem[] {
    return composantes.map((c) => ({
        label: c.label,
        description: c.description,
        poids: c.poids,
        score: c.score,
        valeur: formatValeurScore(c.valeur, c.unite) ?? undefined,
        rang: formatRang(c.rang, c.effectif) ?? undefined,
    }));
}
