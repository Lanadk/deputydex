/** « le plus actif », « en tête » : un classement. « Le plus récent » n'en est pas un. */
const RANKING = /(?<!\p{L})(?:l[ea]s? (?:plus|moins)(?! (?:récent|ancien|proche|tôt|tard|vite|souvent possible))|en tête|ressort(?:ent)?|arrivent? premi[eè]re?s?)(?!\p{L})/iu;
/** « Je n'ai pas cette information », « les données ne permettent pas de… ». */
const MISSING = /pas (?:cette |l['’])information|données (?:de Députédex )?ne (?:contiennent|permettent|donnent|disent|précisent) pas/iu;

/** « Pas de déclaration vérifiée », « aucune position trouvée ». */
const SILENT = /(?<!\p{L})(?:pas|aucune?)(?!\p{L})[^.]{0,40}(?:déclaration|position|propos|prise de parole|intervention|information)/iu;
/** « Je retire les chiffres », « ces identifiants n'existent pas », « je dois corriger ma réponse ». */
const DISOWNED = /(?<!\p{L})je (?:les |la |le )?retire|corrige[rz]? ma réponse|je ne (?:les|la|le) retiens pas|(?:identifiant|source|référence|document)s?(?!\p{L})[^.]{0,80}n['’]existe(?:nt)? pas/iu;
/** « Je n'ai pas cherché les positions des autres groupes. » */
const NOT_SEARCHED = /je n['’]ai pas (?:re)?cherché/iu;
const GROUP_MARK = /\{\{groupe ([^{}]+)\}\}/g;

/** « Quelle position », « que défend », « quels arguments » ; la position sur un scrutin précis se lit dans ce scrutin. */
const POSITION_ASKED = /position|défend|pense|arguments?|favorable|opposé|soutien|pour ou contre/iu;
const ONE_BALLOT = /scrutins? (?:public )?n/iu;
export const asksPosition = (question: string) => POSITION_ASKED.test(question) && !ONE_BALLOT.test(question);

/** Les groupes que la réponse dit silencieux sans les avoir cherchés, eux. */
function unsearchedGroups(answer: string, searchedGroups: string[]): string[] {
    const silent = answer.split(/(?<=[.!?])\s+|\n+/).filter((sentence) => SILENT.test(sentence));
    const codes = silent.flatMap((sentence) => [...sentence.matchAll(GROUP_MARK)].map(([, code = ""]) => code.trim()));
    return [...new Set(codes)].filter((code) => !searchedGroups.includes(code));
}

/** À partir de là, le lecteur compare : il lui faut un tableau. */
const MIN_COMPARED = 4;
const codesIn = (text: string) => [...new Set([...text.matchAll(GROUP_MARK)].map(([, code = ""]) => code.trim()))];

/** Les groupes comparés qui n'ont pas leur ligne dans le tableau final. */
function groupsWithoutRow(answer: string): string[] {
    const compared = codesIn(answer);
    const rows = codesIn(answer.split("\n").filter((line) => line.trim().startsWith("|")).join("\n"));
    return compared.length < MIN_COMPARED ? [] : compared.filter((code) => !rows.includes(code));
}

export interface AnswerFacts {
    /** Nombres de la réponse absents des résultats d'outils. */
    unverified: string[];
    /** Une statistique ou un comptage complet a été lu. */
    measured: boolean;
    /** Au moins un outil a été utilisé. */
    searched: boolean;
    /** Les groupes dont les documents ont été cherchés, par leur filtre. */
    searchedGroups: string[];
    /** Des documents des réponses précédentes ont été retrouvés : ils existent. */
    recalled: boolean;
    /** Une position est demandée, et tous les contenus n'ont pas été croisés. */
    uncrossed: boolean;
    positionAsked: boolean;
    /** Personnes nommées et citations absentes des textes lus. */
    unseenNames: string[];
    unseenQuotes: string[];
}

/** Ce que la réponse affirme sans l'avoir établi, dit au modèle pour qu'il la reprenne. Vide : rien à redire. */
export function reviewAnswer(answer: string, { unverified, measured, searched, searchedGroups, recalled, uncrossed, positionAsked, unseenNames, unseenQuotes }: AnswerFacts): string[] {
    const remarks: string[] = [];
    if (searched && uncrossed) {
        remarks.push("On te demande une position, et tu n'as pas croisé les contenus. Utilise « croiser », avec des expressions propres au sujet, puis complète ta réponse avec les amendements, les questions et les votes.");
    }
    if (unverified.length) {
        remarks.push(`Ces nombres ne sont dans aucun résultat d'outil : ${unverified.join(" ; ")}. Corrige-les d'après les résultats, ou retire-les. Si l'un vient d'un calcul simple (reste à 100 %, somme, différence, part), garde-le et écris les chiffres de départ dans le même paragraphe.`);
    }
    if (unseenNames.length) {
        remarks.push(`Aucun document lu ne nomme ces personnes : ${unseenNames.join(" ; ")}. Relis l'auteur de chaque document cité et recopie son nom, ou retire la phrase.`);
    }
    if (unseenQuotes.length) {
        remarks.push(`Ces passages ne sont pas mot pour mot dans les documents lus : ${unseenQuotes.map((quote) => `« ${quote} »`).join(" ; ")}. Recopie le texte exact, marque une coupe par […], ou enlève les guillemets et reformule.`);
    }
    if (!measured && searched && RANKING.test(answer)) {
        remarks.push("Tu classes ou tu désignes « le plus… » à partir d'un échantillon de résultats. Établis-le avec « compter » ou « chiffrer », ou retire-le.");
    }
    if (!measured && searched && MISSING.test(answer)) {
        remarks.push("Tu écris que l'information manque sans avoir essayé « compter » ni « chiffrer ». Essaie-les, avec d'autres mots ou un autre contenu ; si elle manque vraiment, garde ta réponse.");
    }
    const unsearched = searched ? unsearchedGroups(answer, searchedGroups) : [];
    if (unsearched.length) {
        remarks.push(`Tu écris que ces groupes n'ont rien dit, sans avoir cherché dans leurs documents : ${unsearched.join(", ")}. Cherche-les avec « croiser » et d'autres expressions.`);
    }
    const withoutRow = searched && positionAsked ? groupsWithoutRow(answer) : [];
    if (withoutRow.length) {
        remarks.push(`Tu compares des groupes : termine par le tableau « Groupe | Camp | Position | Vote clé ». Il y manque : ${withoutRow.join(", ")}.`);
    }
    if (searched && NOT_SEARCHED.test(answer)) {
        remarks.push("Tu écris que tu n'as pas cherché une partie de ce qui est demandé. Cherche-la maintenant, puis complète ta réponse. Pour des groupes, « compter » par groupe donne la liste de ceux qui en ont parlé.");
    }
    if (recalled && DISOWNED.test(answer)) {
        remarks.push("Tu reviens sur ta réponse précédente, alors que ses documents existent : ils sont rappelés à la fin de tes consignes. Ne la corrige que si un résultat obtenu maintenant dit le contraire, et cite-le ; sinon, retire ce désaveu.");
    }
    return remarks;
}