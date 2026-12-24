import { AMENDEMENTS_SECTIONS } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/config";
import { buildAmendementsRecit } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/vue-ensemble.sections";
import { buildCosignaturesRadar } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/collaborations.sections";
import { AmendementsDTO } from "@/app/domains/amendements/dto/amendements.dto";

const issues = { deposes: 1000, adoptes: 100, rejetes: 0, tombes: 0, nonSoutenus: 0, retires: 0, irrecevables: 0, enCours: 0, tauxAdoption: 10 };
const dto: AmendementsDTO = {
    legislature: 17,
    total: {
        ...issues, parDeputes: 900, parRapporteurs: 80, parGouvernement: 20,
        tauxAdoptionDeputes: 12.8, tauxAdoptionRapporteurs: 62.5, tauxAdoptionGouvernement: 56.3,
    },
    groupes: { enSonNom: [{ ...issues, groupeUid: "PO1", groupeCode: "SOC" }], rapporteurs: [] },
    deputes: { enSonNom: [], rapporteurs: [] },
    dossiers: [],
    cosignatures: [],
};

const charger = async (reponse: AmendementsDTO) => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => reponse });
    const data = await Promise.all(AMENDEMENTS_SECTIONS.map((s) => s.gatewayFn!({ legislature: reponse.legislature })));
    return Object.assign({}, ...data) as Record<string, unknown>;
};

describe("thème des amendements", () => {
    it("alimente toutes les sections avec une seule requête", async () => {
        const data = await charger(dto);

        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(data).toMatchObject({
            "kpi-amendements-taux-rapporteurs": { data: { value: "62,5 %" } },
            "table-amendements-groupes": [{ groupeCode: "SOC" }],
            "table-amendements-groupes-rapporteurs": [],
        });
        expect(JSON.stringify(buildAmendementsRecit(dto))).toContain("rapporteur");
    });

    it("trace un radar des co-signatures, à l'échelle de la plus forte part", () => {
        const radar = buildCosignaturesRadar([{ groupeCode: "A", cosignataireCode: "B", amendements: 3, part: 21 }], ["A", "B"]);

        expect(radar).toMatchObject({ axes: ["A", "B"], max: 25, startAngle: 270, series: [{ id: "A", data: [0, 21] }, { id: "B", data: [0, 0] }] });
    });

    it("le dit quand il n'y a aucun amendement", async () => {
        const vide = { ...dto, total: null };
        const data = await charger(vide);

        expect(data).toMatchObject({ "kpi-amendements-deposes": { data: { value: "—" } }, "chart-amendements-issues": { data: [] } });
        expect(JSON.stringify(buildAmendementsRecit(vide))).toContain("indisponibles");
    });
});
