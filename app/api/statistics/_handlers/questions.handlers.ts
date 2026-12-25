import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { getQuestionsUseCase } from "@/app/domains/questions/use-cases/get-questions.use-case";
import { getDeputeQuestionsUseCase } from "@/app/domains/questions/use-cases/get-depute-questions.use-case";
import { parEntiteEtLegislature } from "@/app/api/statistics/_handlers/presence-handlers.helpers";
import { partsThemes } from "@/app/domains/questions/parts-themes";
import { serieParGroupe } from "@/app/domains/questions/groupes-repartitions";
import { DeputeQuestionsDTO, QuestionsDeputeDTO, QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";
import { prismaQuestionsRepository } from "@/app/infrastructure/questions/repositories/prisma-questions.repository";
import { getQuestionsSuiviUseCase } from "@/app/domains/questions/use-cases/get-questions-suivi.use-case";
import { QuestionsSuiviDTO } from "@/app/domains/questions/dto/questions-reponses.dto";
import { etatsReponses, libelleMinistereAvecTaux, tranchesDelais } from "@/app/domains/questions/reponses-repartitions";
import { prismaQuestionsReponsesRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-reponses.repository";
import { AppError } from "@/app/_shared/result-pattern/app-error";
import { parLegislature } from "@/app/api/statistics/_handlers/par-legislature";
import { StatHandler } from "@/app/api/statistics/_handlers/stat-handler.types";
import { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";

const NB_DEPUTES = 15;
const NB_MINISTERES = 15;

const questions = parLegislature<QuestionsDTO>((l) => getQuestionsUseCase(prismaQuestionsRepository, l));
const suivi = parLegislature<QuestionsSuiviDTO>((l) => getQuestionsSuiviUseCase(prismaQuestionsReponsesRepository, l));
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
    "questions-groupes": questions(({ groupes }) => ({ shape: "distribution", items: serieParGroupe(groupes, (g) => g.questions) })),
    "questions-groupes-reponses": questions(({ groupes }) => ({ shape: "distribution", items: serieParGroupe(groupes, (g) => g.reponses) })),
    "questions-groupes-mots": questions(({ groupes }) => ({
        shape: "distribution",
        items: serieParGroupe(groupes, (g) => g.motsQuestionsEcrites),
    })),
    "questions-groupes-mots-reponses": questions(({ groupes }) => ({
        shape: "distribution",
        items: serieParGroupe(groupes, (g) => g.motsReponsesEcrites),
    })),
    "questions-deputes-reponses": questions(({ deputes }) => ({
        shape: "distribution",
        items: [...deputes]
            .sort((a, b) => b.reponses - a.reponses)
            .slice(0, NB_DEPUTES)
            .map((d) => ({ label: barre(d).label, value: d.reponses })),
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
