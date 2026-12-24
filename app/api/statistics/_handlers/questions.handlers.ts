import { err, isErr, ok } from "@/app/_shared/result-pattern/result";
import { getQuestionsUseCase } from "@/app/domains/questions/use-cases/get-questions.use-case";
import { getDeputeQuestionsUseCase } from "@/app/domains/questions/use-cases/get-depute-questions.use-case";
import { parEntiteEtLegislature } from "@/app/api/statistics/_handlers/presence-handlers.helpers";
import { partsThemes } from "@/app/domains/questions/parts-themes";
import { DeputeQuestionsDTO, QuestionsDeputeDTO, QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";
import { prismaQuestionsRepository } from "@/app/infrastructure/questions/repositories/prisma-questions.repository";
import { getQuestionsSuiviUseCase } from "@/app/domains/questions/use-cases/get-questions-suivi.use-case";
import { QuestionsSuiviDTO } from "@/app/domains/questions/dto/questions-reponses.dto";
import { etatsReponses, libelleMinistereAvecTaux, tranchesDelais } from "@/app/domains/questions/reponses-repartitions";
import { prismaQuestionsReponsesRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-reponses.repository";
import { StatHandler } from "@/app/api/statistics/_handlers/stat-handler.types";
import { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";

const NB_DEPUTES = 15;
const NB_MINISTERES = 15;

/** Une stat lue dans les questions de la législature choisie, qui est obligatoire. */
function questions(versStat: (dto: QuestionsDTO) => RawStatData): StatHandler {
    return async ({ filters }) => {
        const legislature = Number(filters?.legislature);
        if (!Number.isInteger(legislature) || legislature <= 0) return err("INVALID_INPUT");
        const result = await getQuestionsUseCase(prismaQuestionsRepository, legislature);
        return isErr(result) ? result : ok(versStat(result.data));
    };
}

/** Une stat lue dans le suivi des réponses de la législature choisie, qui est obligatoire. */
function suivi(versStat: (dto: QuestionsSuiviDTO) => RawStatData): StatHandler {
    return async ({ filters }) => {
        const legislature = Number(filters?.legislature);
        if (!Number.isInteger(legislature) || legislature <= 0) return err("INVALID_INPUT");
        const result = await getQuestionsSuiviUseCase(prismaQuestionsReponsesRepository, legislature);
        return isErr(result) ? result : ok(versStat(result.data));
    };
}

const barre = (d: QuestionsDeputeDTO) => ({
    label: `${d.prenom ?? ""} ${d.nom ?? ""}`.trim() + (d.groupeCode ? ` (${d.groupeCode})` : ""),
    value: d.questionsParMois,
});

export const QUESTIONS_STAT_HANDLERS: Record<string, StatHandler> = {
    "questions-types": questions(({ total }) => ({
        shape: "distribution",
        items: total
            ? [
                { label: "Écrites", value: total.qe },
                { label: "Au Gouvernement", value: total.qg },
                { label: "Orales sans débat", value: total.qosd },
            ]
            : [],
    })),
    "questions-themes": questions(({ themes }) => ({
        shape: "distribution",
        items: themes.map((t) => ({ label: t.theme, value: t.questions })),
    })),
    "questions-parts-themes": questions(({ themes }) => ({ shape: "distribution", items: partsThemes(themes) })),
    "questions-reponses-etats": suivi(({ reponses }) => ({ shape: "distribution", items: reponses ? etatsReponses(reponses) : [] })),
    "questions-reponses-delais": suivi(({ reponses }) => ({ shape: "distribution", items: reponses ? tranchesDelais(reponses) : [] })),
    "questions-delai-median": suivi(({ reponses }) => ({
        shape: "scalar",
        value: reponses?.delaiMedianJours ?? "—",
        label: "jours entre la question et la réponse (médiane)",
    })),
    "questions-attente": suivi(({ reponses }) => ({
        shape: "scalar",
        value: reponses?.enAttente2Mois ?? "—",
        label: "questions écrites en attente depuis plus de 2 mois",
    })),
    "questions-ministeres": suivi(({ ministeres }) => ({
        shape: "distribution",
        items: ministeres.slice(0, NB_MINISTERES).map((m) => ({ label: libelleMinistereAvecTaux(m), value: m.questions })),
    })),
    "questions-deputes-plus": questions(({ deputes }) => ({
        shape: "distribution",
        items: deputes.slice(0, NB_DEPUTES).map(barre),
    })),
    // Ceux à zéro question feraient des barres vides : ils sont comptés dans la note.
    "questions-deputes-moins": questions(({ deputes }) => {
        const auteurs = deputes.filter((d) => d.questions > 0);
        return {
            shape: "distribution",
            items: auteurs.slice(-NB_DEPUTES).reverse().map(barre),
            note: `Députés classés sans aucune question, non affichés : ${deputes.length - auteurs.length}.`,
        };
    }),
};

const questionsDepute = (toRaw: (data: DeputeQuestionsDTO) => RawStatData) =>
    parEntiteEtLegislature((uid, legislature) => getDeputeQuestionsUseCase(prismaQuestionsRepository, uid, legislature), toRaw);

export const QUESTIONS_DEPUTE_STAT_HANDLERS: Record<string, StatHandler> = {
    "questions-depute-types": questionsDepute(({ qe, qg, qosd }) => ({
        shape: "distribution",
        items: [
            { label: "Écrites", value: qe },
            { label: "Au Gouvernement", value: qg },
            { label: "Orales sans débat", value: qosd },
        ],
    })),
    "questions-depute-themes": questionsDepute(({ themes }) => ({
        shape: "distribution",
        items: themes.map((t) => ({ label: t.theme, value: t.questions })),
    })),
};
