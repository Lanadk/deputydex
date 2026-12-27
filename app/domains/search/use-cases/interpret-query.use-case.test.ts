import { DeputyEntity, LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";

const group = (id: string, match: "any" | "uppercase" | "cue", names: string[] = [], unless: string[] = []) => ({
    id,
    label: id,
    codes: [id],
    currentCode: id,
    aliases: [{ text: id, match, unless }, ...names.map((text) => ({ text, match: "any" as const, unless }))],
});

const deputy = (id: string, firstName: string, lastName: string, more: Partial<DeputyEntity> = {}): DeputyEntity => ({
    id,
    firstName,
    lastName,
    currentGroup: "EPR",
    groupCodes: ["EPR"],
    gender: "M",
    birthDate: "1975-01-01",
    jobs: [],
    departments: [],
    ...more,
});

const lexicon: LexiconEntity = {
    groups: [
        group("EPR", "any", ["ensemble pour la république"], ["flamanville", "nucléaire"]),
        group("NI", "uppercase", ["non inscrits"]),
        group("SOC", "uppercase", ["socialistes"]),
        group("HOR", "cue"),
    ],
    deputies: [
        deputy("PA1", "Gabriel", "Attal"),
        deputy("PA2", "Yaël", "Braun-Pivet"),
        deputy("PA3", "Jean", "Petit"),
        deputy("PA4", "Anne", "Martin"),
        deputy("PA5", "Paul", "Martin"),
    ],
    ministries: [
        "Santé et prévention",
        "Santé et accès aux soins",
        "Intérieur",
        "Transition écologique",
        "Économie et finances",
        "Mer et pêche",
    ],
};

const now = new Date("2026-12-27T12:00:00Z");

const interpret = (query: string) => {
    const read = interpretQueryUseCase(query, lexicon, now);
    return {
        text: read.text,
        groups: read.groups.map((g) => g.id),
        deputy: read.deputy?.id ?? null,
        wantsDeputies: read.wantsDeputies,
        notices: read.notices,
        labels: read.detections.map((detection) => detection.label),
    };
};

describe("interpretQueryUseCase", () => {
    it("turns « quels députés de EPR a voté » into a group filter, and says votes are not covered", () => {
        expect(interpret("Quel députés de EPR a voté")).toEqual({
            text: "",
            groups: ["EPR"],
            deputy: null,
            wantsDeputies: true,
            notices: ["les votes"],
            labels: [],
        });
    });

    it("keeps the subject of the question", () => {
        expect(interpret("Quels députés socialistes ont travaillé sur les pesticides ?")).toMatchObject({
            text: "pesticides",
            groups: ["SOC"],
            wantsDeputies: true,
            notices: [],
        });
    });

    it.each([
        ["Gabriel Attal retraites", "PA1", "retraites"],
        ["attal gabriel", "PA1", ""],
        ["questions de Yaël Braun Pivet sur l'école", "PA2", "école"],
        ["députée Braun-Pivet", "PA2", ""],
    ])("recognises the deputy in « %s »", (query, uid, text) => {
        expect(interpret(query)).toMatchObject({ deputy: uid, text });
    });

    it("reads several groups", () => {
        expect(interpret("retraites EPR et socialistes").groups.sort()).toEqual(["EPR", "SOC"]);
    });

    it.each([
        "réacteur EPR de Flamanville",
        "le petit commerce",
        "Attal",
        "ni les communes ni les départements",
        "les nouveaux horizons de la filière",
        "député Martin",
        "droit de vote des étrangers",
        "amendement constitutionnel",
        "neutralité carbone en 2050",
        "la question orale au brevet",
    ])("leaves « %s » as typed", (query) => {
        expect(interpret(query)).toEqual({
            text: query,
            groups: [],
            deputy: null,
            wantsDeputies: false,
            notices: [],
            labels: [],
        });
    });

    it("accepts an ambiguous code written in capitals or announced", () => {
        expect(interpret("NI agriculture").groups).toEqual(["NI"]);
        expect(interpret("députés hor agriculture").groups).toEqual(["HOR"]);
    });

    it.each([
        ["questions écrites sur le logement", ["questions écrites"], "logement"],
        ["QAG retraites", ["questions au Gouvernement"], "retraites"],
        ["questions orales sans débat sur la ruralité", ["questions orales sans débat"], "ruralité"],
        ["pesticides sans réponse depuis 2024", ["sans réponse", "depuis 2024"], "pesticides"],
        ["les dernières questions sur l'eau", ["les plus récentes d'abord"], "eau"],
        ["logement entre 2023 et 2025", ["de 2023 à 2025"], "logement"],
        ["hôpitaux ces six derniers mois", ["depuis 6 mois"], "hôpitaux"],
        ["SNCF l'année dernière", ["en 2025"], "SNCF"],
        ["retraites XVIe législature", ["16e législature"], "retraites"],
        ["combien de questions sur les loups", ["questions"], "loups"],
    ])("reads « %s »", (query, labels, text) => {
        expect(interpret(query)).toMatchObject({ labels, text });
    });

    it.each([
        ["logement en mars 2025", ["en mars 2025"], "logement"],
        ["logement depuis janvier 2025", ["depuis janvier 2025"], "logement"],
        ["logement avant juin 2024", ["avant juin 2024"], "logement"],
        ["logement après 2024", ["après 2024"], "logement"],
        ["logement jusqu'en 2023", ["jusqu'à 2023"], "logement"],
        ["logement entre mars et juin 2025", ["de mars 2025 à juin 2025"], "logement"],
        ["logement de janvier 2024 à mars 2025", ["de janvier 2024 à mars 2025"], "logement"],
        ["logement au second semestre 2025", ["au second semestre 2025"], "logement"],
        ["logement durant 2025", ["en 2025"], "logement"],
        ["logement les 30 derniers jours", ["depuis 30 jours"], "logement"],
        ["logement ces deux dernières années", ["depuis 2 ans"], "logement"],
        ["logement cette semaine", ["depuis une semaine"], "logement"],
        ["logement cette année", ["cette année"], "logement"],
        ["logement depuis la dissolution", ["depuis la dissolution de 2024"], "logement"],
        ["logement cette législature", ["17e législature"], "logement"],
        ["logement dernière législature", ["16e législature"], "logement"],
        ["questions d'actualité inflation", ["questions au Gouvernement"], "inflation"],
        ["inflation auxquelles le gouvernement n'a pas répondu", ["sans réponse"], "inflation"],
        ["inflation en attente de réponse", ["sans réponse"], "inflation"],
        ["inflation qui ont obtenu une réponse", ["avec réponse"], "inflation"],
        ["inflation récemment", ["les plus récentes d'abord"], "inflation"],
        ["inflation par ordre chronologique", ["les plus anciennes d'abord"], "inflation"],
        ["montre-moi les questions sur les loups", ["questions"], "loups"],
        ["je voudrais savoir qui parle des loups", [], "loups"],
        ["liste des questions écrites sur les loups", ["questions écrites"], "loups"],
        ["y a-t-il des questions sur les loups ?", ["questions"], "loups"],
    ])("reads the phrasing « %s »", (query, labels, text) => {
        expect(interpret(query)).toMatchObject({ labels, text });
    });

    it.each(["budget 2030", "les accords de 1968", "le train de 14 h", "la recherche médicale", "réforme de mars"])(
        "keeps « %s » as typed",
        (query) => {
            expect(interpret(query)).toMatchObject({ text: query, labels: [] });
        },
    );

    it("sees a ranking in « le plus »", () => {
        expect(interpret("députés les plus actifs sur les pesticides en 2025")).toMatchObject({
            wantsDeputies: true,
            text: "pesticides",
            labels: ["en 2025"],
        });
    });

    it.each([
        ["quelle est la participation des députés", "la participation aux votes"],
        ["quels députés ont voté la motion de censure", "les votes"],
    ])("says what is not covered in « %s »", (query, notice) => {
        expect(interpret(query).notices).toContain(notice);
    });

    it.each([
        ["les amendements sur le logement", "amendments", undefined],
        ["amendements adoptés sur le logement", "amendments", "adopted"],
        ["scrutins rejetés sur le logement", "ballots", "rejected"],
        ["prises de parole sur le logement", "speeches", undefined],
        ["où en est la proposition de loi sur le logement", "dossiers", undefined],
        ["les dernières questions sur le logement", "questions", undefined],
    ])("looks for the content named in « %s »", (query, kind, outcome) => {
        const [first, ...others] = interpretQueryUseCase(query, lexicon, now).detections;
        const criteria = Object.assign({}, first?.criteria, ...others.map((detection) => detection.criteria));

        expect(criteria.kind).toBe(kind);
        expect(criteria.outcome).toBe(outcome);
    });

    it("does not interpret what is between quotes", () => {
        expect(interpret('"les socialistes" EPR')).toMatchObject({
            groups: ["EPR"],
            text: '"les socialistes"',
        });
    });
});

describe("interpretQueryUseCase, who", () => {
    const people: LexiconEntity = {
        ...lexicon,
        deputies: [
            deputy("PA10", "Ada", "Roux", {
                gender: "F",
                birthDate: "1996-03-01",
                jobs: ["Agricultrice"],
                departments: ["Nord"],
            }),
            deputy("PA11", "Marc", "Blanc", { birthDate: "1955-03-01", jobs: ["Avocat"], departments: ["Paris"] }),
            deputy("PA12", "Lise", "Noir", {
                gender: "F",
                birthDate: "1980-12-30",
                jobs: ["Médecin"],
                departments: ["Somme"],
            }),
        ],
    };
    const authors = (query: string) => {
        const read = interpretQueryUseCase(query, people, now);
        const matching = people.deputies.filter((one) => read.criteria.every((criterion) => criterion.accepts(one)));
        return {
            uids: matching.map((one) => one.id),
            labels: read.criteria.map((criterion) => criterion.label),
            text: read.text,
        };
    };

    it.each([
        ["les femmes députées et le logement", ["PA10", "PA12"], ["femmes"]],
        ["quels hommes parlent du logement", ["PA11"], ["hommes"]],
        ["députés de moins de 35 ans logement", ["PA10"], ["de moins de 35 ans"]],
        ["jeunes députés logement", ["PA10"], ["de moins de 35 ans"]],
        ["députés de plus de 60 ans logement", ["PA11"], ["de plus de 60 ans"]],
        ["députés quadragénaires logement", ["PA12"], ["de 40 à 49 ans"]],
        ["députés agriculteurs logement", ["PA10"], ["agriculteurs"]],
        ["quels avocats parlent du logement", ["PA11"], ["avocats"]],
        ["députés médecins logement", ["PA12"], ["médecins"]],
        ["députés du Nord logement", ["PA10"], ["Nord"]],
        ["députés des Hauts-de-France logement", ["PA10", "PA12"], ["Hauts-de-France"]],
        ["députés du département de la Somme logement", ["PA12"], ["Somme"]],
        ["femmes députées agricultrices du Nord logement", ["PA10"], ["femmes", "agriculteurs", "Nord"]],
    ])("reads « %s »", (query, uids, labels) => {
        expect(authors(query)).toMatchObject({ uids, labels, text: "logement" });
    });

    it.each([
        "les droits des femmes",
        "les agriculteurs du Nord",
        "départ à la retraite à moins de 64 ans",
        "inondations à Paris",
    ])("does not see authors in « %s »", (query) => {
        expect(authors(query).labels).toEqual([]);
    });

    it.each([
        ["questions au ministre de la Santé sur les loups", ["Santé et prévention", "Santé et accès aux soins"]],
        ["les loups ministère de l'Intérieur", ["Intérieur"]],
        ["les loups à Bercy", ["Économie et finances"]],
        ["les loups ministre de la mer", ["Mer et pêche"]],
    ])("targets the ministries in « %s »", (query, ministries) => {
        const read = interpretQueryUseCase(query, lexicon, now);

        expect(read.ministries).toEqual(ministries);
        expect(read.text).toBe("loups");
    });
});

describe("interpretQueryUseCase, what and how much", () => {
    const read = (query: string) => interpretQueryUseCase(query, lexicon, now);

    it.each([
        ["logement sous le gouvernement Bayrou", "gouvernement Bayrou"],
        ["logement gouvernement Attal", "gouvernement Attal"],
        ["logement sous Borne", "gouvernement Borne"],
    ])("turns a government into a period: « %s »", (query, label) => {
        expect(read(query)).toMatchObject({ text: "logement", deputy: null });
        expect(read(query).detections[0]?.label).toBe(label);
    });

    it("sends to the page of the deputy and of the measure", () => {
        const found = read("participation de Gabriel Attal");

        expect(found.text).toBe("");
        expect(found.notices).toEqual([]);
        expect(found.charts).toMatchObject([{ scope: "deputy", id: "PA1", sections: ["participation-scrutins"] }]);
        expect(found.destinations.map((destination) => destination.href)).toEqual([
            "/deputes/PA1",
            "/statistics/chiffres-cles/participation-presence",
            "/classement",
        ]);
    });

    it("shows the chart when the words name one, with the page", () => {
        const found = read("cohésion des groupes");

        expect(found.charts.length).toBeGreaterThan(0);
        expect(found.text).toBe("");
    });
    it.each([
        ["la rémunération des députés", "/statistics/chiffres-cles/remuneration-deputes"],
        ["amendement constitutionnel", undefined],
        ["âge de départ à la retraite", undefined],
    ])("suggests a page for « %s » without changing the words", (query, href) => {
        const found = read(query);

        expect(found.text).toBe(query);
        expect(found.destinations[0]?.href).toBe(href);
    });

    it.each([
        ["évolution du nombre de questions sur les loups", ["years"]],
        ["loups par année", []],
        ["comparer EPR et les socialistes sur les loups", ["groups"]],
        ["quels groupes parlent des loups", ["groups"]],
        ["quels ministères sont interrogés sur les loups", ["ministries"]],
    ])("reads the breakdown of « %s »", (query, breakdowns) => {
        expect(read(query).breakdowns).toEqual(breakdowns);
    });

    it("reads a top and the least active", () => {
        expect(read("top 15 des députés sur les loups")).toMatchObject({ top: 15, wantsDeputies: true, text: "loups" });
        expect(read("députés les moins actifs").destinations.map((d) => d.href)).toContain(
            "/classement?ordre=moins-bons",
        );
    });
});
