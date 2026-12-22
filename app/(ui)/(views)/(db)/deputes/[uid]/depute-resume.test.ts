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
    amendementStats: { totalDepose: 40, totalAdopte: 3, tauxAdoption: 8 },
};

const none: DeputeResumeData = { voteStats: null, amendementStats: null };

describe("buildDeputeResume", () => {
    it("rédige l'identité, les votes et les amendements en trois paragraphes", () => {
        expect(buildDeputeResume(identity, full)).toEqual([
            "Jeanne Dupont est députée à l'Assemblée nationale au sein du groupe Ensemble pour la République, pour la 17e législature. Elle a été élue dans la 3e circonscription (Gironde).",
            "Sous la 17e législature, Jeanne Dupont a participé à 85,3 % des scrutins où elle pouvait voter, sur 10\u202f040 scrutins au total. Elle compte 800 votes pour, 350 votes contre et 50 abstentions. Sa fidélité au groupe atteint 94 %, avec 12 votes rebelles.",
            "Elle a déposé 40 amendements : 3 ont été adoptés (8 %).",
        ]);
    });

    it("accorde au masculin", () => {
        const [paragraphe] = buildDeputeResume({ ...identity, civilite: "M.", prenom: "Jean" }, none);
        expect(paragraphe).toContain("Jean Dupont est député");
        expect(paragraphe).toContain("Il a été élu");
    });

    it("sans donnée de vote ni d'amendement : l'identité seule", () => {
        expect(buildDeputeResume(identity, none)).toHaveLength(1);
    });

    it("sans numéro de circonscription : le territoire seul", () => {
        const [paragraphe] = buildDeputeResume({ ...identity, numCirco: null }, none);
        expect(paragraphe).toContain("Elle a été élue en Gironde.");
    });

    it("sans territoire : pas de phrase sur l'élection", () => {
        const [paragraphe] = buildDeputeResume({ ...identity, departement: null, region: null }, none);
        expect(paragraphe).not.toContain("élue");
    });

    it("accorde les amendements adoptés et gère aucun / un seul", () => {
        const resume = (totalAdopte: number, totalDepose = 10) =>
            buildDeputeResume(identity, { ...none, amendementStats: { totalDepose, totalAdopte, tauxAdoption: 0 } })[1];
        expect(resume(0)).toBe("Elle a déposé 10 amendements : aucun n'a été adopté.");
        expect(resume(1)).toBe("Elle a déposé 10 amendements : un a été adopté (0 %).");
        expect(resume(0, 0)).toBeUndefined();
    });

    it("n'écrit que les phrases de vote dont la donnée existe", () => {
        const [, votes] = buildDeputeResume(identity, {
            ...none,
            voteStats: { ...full.voteStats!, tauxParticipation: null, rebelVotesCount: 0 },
        });
        expect(votes).not.toContain("participé");
        expect(votes).toContain("Sa fidélité au groupe atteint 94 %.");
    });

    it("n'écrit rien sans nom", () => {
        expect(buildDeputeResume({ ...identity, prenom: null, nom: null }, full)).toEqual([]);
    });
});
