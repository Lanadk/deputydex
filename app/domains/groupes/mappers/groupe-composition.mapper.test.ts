import { mapEntityToGroupeCompositionDTO } from "@/app/domains/groupes/mappers/groupe-composition.mapper";
import { GroupeCompositionEntity } from "@/app/domains/groupes/entities/groupe-composition.entity";

function makeEntity(overrides: Partial<GroupeCompositionEntity> = {}): GroupeCompositionEntity {
    return {
        groupeCountMembers: 88,
        averageAge: 47.5,
        averageCumulatedYears: 3.2,
        parite: { nb_hommes: 44, nb_femmes: 44, nb_total: 88, pct_hommes: 50, pct_femmes: 50 },
        topDepartementsElection: [{ election_departement: "Paris", nb_acteurs: 5, pct_dans_groupe: 5.6 }],
        topPaysNaissance: [{ pays: "France", nb_acteurs: 80, pct_dans_groupe: 90.9 }],
        topDepartementsNaissance: [{ departement: "Rhône", nb_acteurs: 4, pct_dans_groupe: 4.5 }],
        professionFamilles: [
            { profession_famille: "Enseignants", nb_acteurs: 10, nb_total_groupe: 88, pct_dans_groupe: 11.4 },
        ],
        professionCategories: [
            { profession_categorie: "Parlementaire", nb_acteurs: 70, nb_total_groupe: 88, pct_dans_groupe: 79.5 },
        ],
        trancheAge: [{ tranche_age: "40-49", nb_acteurs: 30, pourcentage: 34.1 }],
        extremes: {
            plusAge: { nom: "Dupont", prenom: "Jean", age: 75 },
            plusJeune: { nom: "Martin", prenom: "Alice", age: 25 },
        },
        ...overrides,
    };
}

describe("mapEntityToGroupeCompositionDTO", () => {
    it("maps parite, breakdowns and extremes into the DTO shape", () => {
        const dto = mapEntityToGroupeCompositionDTO(makeEntity());

        expect(dto.countActifMembers).toBe(88);
        expect(dto.averageMemberAge).toBe(47.5);
        expect(dto.averageCumulatedMandat).toBe(3.2);
        expect(dto.averageFemmePercent).toBe(50);
        expect(dto.parite).toEqual({ homme: 50, femme: 50 });
        expect(dto.topDepartementsElection).toEqual([{ label: "Paris", count: 5 }]);
        expect(dto.topPaysNaissance).toEqual([{ label: "France", count: 80 }]);
        expect(dto.topDepartementsNaissance).toEqual([{ label: "Rhône", count: 4 }]);
        expect(dto.extremes).toEqual({
            plusAge: { nom: "Jean Dupont", age: 75 },
            plusJeune: { nom: "Alice Martin", age: 25 },
        });
    });

    it("coerces string numeric fields from profession/tranche age rows via Number()", () => {
        const dto = mapEntityToGroupeCompositionDTO(
            makeEntity({
                professionFamilles: [
                    {
                        profession_famille: "Enseignants",
                        nb_acteurs: "10" as unknown as number,
                        nb_total_groupe: "88" as unknown as number,
                        pct_dans_groupe: "11.4" as unknown as number,
                    },
                ],
            })
        );

        expect(dto.professionFamilles).toEqual({
            totalActeursCount: 88,
            data: [{ label: "Enseignants", acteursCount: 10, percentInGroupe: 11.4 }],
        });
    });

    it("maps missing aggregates to null, never to 0", () => {
        const dto = mapEntityToGroupeCompositionDTO(
            makeEntity({ groupeCountMembers: null, averageAge: null, averageCumulatedYears: null, parite: null })
        );

        expect(dto.countActifMembers).toBeNull();
        expect(dto.averageMemberAge).toBeNull();
        expect(dto.averageCumulatedMandat).toBeNull();
        expect(dto.averageFemmePercent).toBeNull();
        expect(dto.parite).toBeNull();
    });

    it("keeps a real 0 apart from a missing value", () => {
        const dto = mapEntityToGroupeCompositionDTO(
            makeEntity({ parite: { nb_hommes: 10, nb_femmes: 0, nb_total: 10, pct_hommes: 100, pct_femmes: 0 } })
        );

        expect(dto.averageFemmePercent).toBe(0);
        expect(dto.parite).toEqual({ homme: 100, femme: 0 });
    });

    it("maps each missing extreme to null", () => {
        const dto = mapEntityToGroupeCompositionDTO(makeEntity({ extremes: { plusAge: null, plusJeune: null } }));

        expect(dto.extremes).toEqual({ plusAge: null, plusJeune: null });
    });

    it("defaults totalActeursCount to 0 for empty breakdown lists", () => {
        const dto = mapEntityToGroupeCompositionDTO(
            makeEntity({ professionFamilles: [], professionCategories: [] })
        );

        expect(dto.professionFamilles).toEqual({ totalActeursCount: 0, data: [] });
        expect(dto.professionCategories).toEqual({ totalActeursCount: 0, data: [] });
    });
});
