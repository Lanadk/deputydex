import { htmlToParagraphs, htmlToPlainText, normalizeForSearch } from "@/app/_shared/utils/string";
import { estMembreDuGouvernement } from "@/app/domains/debats/gouvernement";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import type { QuestionItemDTO } from "@/app/domains/questions/dto/questions-liste.dto";

const PRESIDENCE = /^(M\.|Mme) (le|la) présidente?$/i;

/** Découpe un compte rendu (« <strong>Orateur. </strong>texte ») en tours de parole. */
function toursDeParole(html: string): { orateur: string; texte: string }[] {
    // Avec un groupe capturant, `split` alterne : avant, orateur, texte, orateur, texte…
    const [, ...morceaux] = html.split(/<strong>([\s\S]*?)<\/strong>/i);
    const tours: { orateur: string; texte: string }[] = [];
    for (let i = 0; i < morceaux.length; i += 2) {
        let orateur = htmlToPlainText(morceaux[i] ?? "").replace(/[\s.]+$/, "");
        let suite = morceaux[i + 1] ?? "";
        // La fonction suit le nom en italique : « <strong>M. X,</strong><i> ministre de… </i> ».
        const fonction = orateur.endsWith(",") ? /^\s*<i>([\s\S]*?)<\/i>/i.exec(suite) : null;
        if (fonction) {
            orateur = `${orateur} ${htmlToPlainText(fonction[1] ?? "").replace(/[\s.]+$/, "")}`;
            suite = suite.slice(fonction[0].length).replace(/^\s*\./, "");
        }
        const texte = htmlToParagraphs(suite);
        if (orateur && texte) tours.push({ orateur, texte });
    }
    return tours;
}

/**
 * La question et sa réponse sous forme de conversation. Pour une question orale,
 * le compte rendu porte tout l'échange ; pour une question écrite, la question
 * puis la réponse. La présidence de séance n'est pas reprise.
 */
export function echangeDeQuestion(
    question: QuestionItemDTO,
    texteQuestion: string | null,
    texteReponse: string | null
): ParoleDTO[] {
    const auteur = {
        acteurUid: question.auteurUid,
        orateur: question.auteur ?? "Député",
        photo: question.auteurPhoto,
        groupeCode: question.groupeCode,
        gouvernement: false,
        rubrique: null,
    };
    const gouvernement = { acteurUid: null, photo: null, groupeCode: null, gouvernement: true, rubrique: null };
    const nomAuteur = normalizeForSearch(question.auteur ?? "");

    // Le gras d'une réponse écrite est un intertitre, pas un orateur.
    const tours = question.type === "QE" ? [] : toursDeParole(texteReponse ?? "").filter((t) => !PRESIDENCE.test(t.orateur));
    if (tours.length > 0) {
        return tours.map(({ orateur, texte }, i) => {
            const id = `tour-${i}`;
            if (nomAuteur && normalizeForSearch(orateur).includes(nomAuteur)) return { ...auteur, id, texte };
            const nom = orateur.replace(/\s*\([^)]*\)$/, "");
            return { ...gouvernement, id, orateur: nom, texte, gouvernement: estMembreDuGouvernement(orateur) };
        });
    }

    const messages: ParoleDTO[] = [];
    const posee = htmlToParagraphs(texteQuestion ?? "");
    const repondue = htmlToParagraphs(texteReponse ?? "");
    if (posee) messages.push({ ...auteur, id: "question", texte: posee });
    if (repondue) {
        const orateur = question.ministere ? `Ministère : ${question.ministere}` : "Le Gouvernement";
        messages.push({ ...gouvernement, id: "reponse", orateur, texte: repondue });
    }
    return messages;
}
