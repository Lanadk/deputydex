import { echangeDeQuestion } from "@/app/domains/questions/echange";
import type { QuestionItemDTO } from "@/app/domains/questions/dto/questions-liste.dto";

const question: QuestionItemDTO = {
    uid: "Q1", type: "QG", numero: 1, date: null, rubrique: null, sujet: null, ministere: "Intérieur",
    auteurUid: "PA1", auteur: "Jeanne Martin", auteurPhoto: "/a.png", groupeCode: "SOC", dateReponse: null, repondue: true,
};

describe("echangeDeQuestion", () => {
    it("découpe le compte rendu par orateur, sans la présidence", () => {
        const html = '<p align="CENTER">TITRE</p><strong>Mme la présidente . </strong>La parole est à Mme Martin.<br>'
            + "<strong>Mme Jeanne Martin (SOC). </strong>Ma question.<br><br>Sa suite.<br>"
            + "<strong>M. Paul Durand,</strong><i> ministre de l’intérieur. </i>Ma réponse.";

        expect(echangeDeQuestion(question, null, html)).toMatchObject([
            { orateur: "Jeanne Martin", photo: "/a.png", gouvernement: false, texte: "Ma question.\nSa suite." },
            { orateur: "M. Paul Durand, ministre de l’intérieur", gouvernement: true, texte: "Ma réponse." },
        ]);
    });

    it("question écrite : la question puis la réponse du ministère", () => {
        expect(echangeDeQuestion(question, "<p>Pourquoi ?</p>", "<p>Parce que.</p>")).toMatchObject([
            { id: "question", orateur: "Jeanne Martin", gouvernement: false, texte: "Pourquoi ?" },
            { id: "reponse", orateur: "Ministère : Intérieur", gouvernement: true, texte: "Parce que." },
        ]);
    });

    it("sans réponse : la question seule", () => {
        expect(echangeDeQuestion(question, "Pourquoi ?", null)).toHaveLength(1);
    });
});
