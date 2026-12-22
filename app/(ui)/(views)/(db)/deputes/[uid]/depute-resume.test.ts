import { buildDeputeResume, DeputeResumeData } from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-resume";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";

const identity: DeputeIdentityDTO = {
    uid: "PA1",
    prenom: "Jeanne",
    nom: "Dupont",
    civilite: "Mme",
    dateNaissance: null,
    age: null,
    professionLibelle: null,
    professionCategorie: null,
    professionFamille: null,
    photoUrl: null,
    groupeCode: "EPR",
    groupeLabel: "Ensemble pour la République",
    groupeActif: true,
    region: "Nouvelle-Aquitaine",
    departement: "Gironde",
    numCirco: "3",
    legislature: 17,
    lienAN: "",
    lienHatvp: null,
};

const full: DeputeResumeData = {
    voteStats: {
        totalVotes: 1200, totalPour: 800, totalContre: 350, totalAbstentions: 50, totalNonVotants: 10,
        rebelVotesCount: 12, tauxFidelite: 94, tauxParticipation: 85.3, scrutinsVotables: 10040,
        votesExprimes: 1200, votesParDelegation: 0,
    },
    amendementStats: { totalDepose: 40, totalAdopte: 1, tauxAdoption: 3 },
    score: { score: 72.4, rang: 45, effectif: 566, composantes: [], presideAssemblee: false },
};

const none: DeputeResumeData = { voteStats: null, amendementStats: null, score: null };

describe("buildDeputeResume", () => {
    it("résume identité, votes, amendements et score", () => {
        const phrases = buildDeputeResume(identity, full);
        expect(phrases).toEqual([
            "Jeanne Dupont est députée du groupe Ensemble pour la République à l'Assemblée nationale (17e législature). Circonscription : Gironde (3e).",
            "Jeanne Dupont a participé à 85,3 % des scrutins de la 17e législature, sur 10\u202f040 scrutins votables.",
            "Ses votes : 800 votes pour, 350 votes contre, 50 abstentions.",
            "Fidélité au groupe : 94 %, 12 votes rebelles.",
            "Jeanne Dupont a déposé 40 amendements, dont 1 adopté (3 %).",
            "Score d'activité : 72 sur 100, 45e sur 566 députés classés.",
        ]);
    });

    it("garde l'identité quand aucune donnée n'a pu être lue", () => {
        expect(buildDeputeResume(identity, none)).toHaveLength(1);
    });

    it("omet les amendements d'un député qui n'en a déposé aucun", () => {
        const phrases = buildDeputeResume(identity, { ...none, amendementStats: { totalDepose: 0, totalAdopte: 0, tauxAdoption: 0 } });
        expect(phrases.some((p) => p.includes("amendement"))).toBe(false);
    });

    it("omet le score d'un député sans score, et le « vote rebelle » à zéro", () => {
        const phrases = buildDeputeResume(identity, {
            ...full,
            score: { score: null, rang: null, effectif: null, composantes: [], presideAssemblee: true },
            voteStats: { ...full.voteStats!, rebelVotesCount: 0 },
        });
        expect(phrases.some((p) => p.startsWith("Score"))).toBe(false);
        expect(phrases).toContain("Fidélité au groupe : 94 %.");
    });

    it("n'écrit rien sans nom", () => {
        expect(buildDeputeResume({ ...identity, prenom: null, nom: null }, full)).toEqual([]);
    });
});
