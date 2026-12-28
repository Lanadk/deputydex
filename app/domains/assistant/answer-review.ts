/** « le plus actif », « en tête » : un classement. « Le plus récent » n'en est pas un. */
const RANKING = /(?<!\p{L})(?:l[ea]s? (?:plus|moins)(?! (?:récent|ancien|proche|tôt|tard|vite|souvent possible))|en tête|ressort(?:ent)?|arrivent? premi[eè]re?s?)(?!\p{L})/iu;
/** « Je n'ai pas cette information », « les données ne permettent pas de… ». */
const MISSING = /pas (?:cette |l['’])information|données (?:de Députédex )?ne (?:contiennent|permettent|donnent|disent|précisent) pas/iu;

export interface AnswerFacts {
    /** Nombres de la réponse absents des résultats d'outils. */
    unverified: string[];
    /** Une statistique ou un comptage complet a été lu. */
    measured: boolean;
    /** Au moins un outil a été utilisé. */
    searched: boolean;
}

/** Ce que la réponse affirme sans l'avoir établi, dit au modèle pour qu'il la reprenne. Vide : rien à redire. */
export function reviewAnswer(answer: string, { unverified, measured, searched }: AnswerFacts): string[] {
    const remarks: string[] = [];
    if (unverified.length) {
        remarks.push(`Ces nombres ne sont dans aucun résultat d'outil : ${unverified.join(" ; ")}. Corrige-les d'après les résultats, ou retire-les. Si l'un vient d'un calcul simple (reste à 100 %, somme, différence, part), garde-le et écris les chiffres de départ dans le même paragraphe.`);
    }
    if (!measured && searched && RANKING.test(answer)) {
        remarks.push("Tu classes ou tu désignes « le plus… » à partir d'un échantillon de résultats. Établis-le avec « compter » ou « chiffrer », ou retire-le.");
    }
    if (!measured && searched && MISSING.test(answer)) {
        remarks.push("Tu écris que l'information manque sans avoir essayé « compter » ni « chiffrer ». Essaie-les, avec d'autres mots ou un autre contenu ; si elle manque vraiment, garde ta réponse.");
    }
    return remarks;
}