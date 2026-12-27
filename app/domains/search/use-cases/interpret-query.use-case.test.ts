import { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";

const group = (
  id: string,
  match: "any" | "uppercase" | "cue",
  names: string[] = [],
  unless: string[] = [],
) => ({
  id,
  label: id,
  codes: [id],
  aliases: [
    { text: id, match, unless },
    ...names.map((text) => ({ text, match: "any" as const, unless })),
  ],
});

const deputy = (id: string, firstName: string, lastName: string) => ({
  id,
  firstName,
  lastName,
  currentGroup: "EPR",
  groupCodes: ["EPR"],
});

const lexicon: LexiconEntity = {
  groups: [
    group(
      "EPR",
      "any",
      ["ensemble pour la république"],
      ["flamanville", "nucléaire"],
    ),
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
};

const interpret = (query: string) => {
  const now = new Date("2026-12-27T12:00:00Z");
  const {
    groups,
    deputy: found,
    detections,
    ...rest
  } = interpretQueryUseCase(query, lexicon, now);
  return {
    ...rest,
    groups: groups.map((g) => g.id),
    deputy: found?.id ?? null,
    labels: detections.map((detection) => detection.label),
  };
};

describe("interpretQueryUseCase", () => {
  it("turns « quels députés de EPR a voté » into a group filter, and says votes are not covered", () => {
    expect(interpret("Quel députés de EPR a voté")).toEqual({
      text: "",
      groups: ["EPR"],
      deputy: null,
      wantsDeputies: true,
      notices: ["votes"],
      labels: [],
    });
  });

  it("keeps the subject of the question", () => {
    expect(
      interpret("Quels députés socialistes ont travaillé sur les pesticides ?"),
    ).toMatchObject({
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
    expect(interpret("retraites EPR et socialistes").groups.sort()).toEqual([
      "EPR",
      "SOC",
    ]);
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
    [
      "questions orales sans débat sur la ruralité",
      ["questions orales sans débat"],
      "ruralité",
    ],
    [
      "pesticides sans réponse depuis 2024",
      ["sans réponse", "depuis 2024"],
      "pesticides",
    ],
    ["les dernières questions sur l'eau", ["les plus récentes d'abord"], "eau"],
    ["logement entre 2023 et 2025", ["de 2023 à 2025"], "logement"],
    ["hôpitaux ces six derniers mois", ["depuis 6 mois"], "hôpitaux"],
    ["SNCF l'année dernière", ["en 2025"], "SNCF"],
    ["retraites XVIe législature", ["16e législature"], "retraites"],
    ["combien de questions sur les loups", [], "loups"],
  ])("reads « %s »", (query, labels, text) => {
    expect(interpret(query)).toMatchObject({ labels, text });
  });

  it.each([
    ["logement en mars 2025", ["en mars 2025"], "logement"],
    ["logement depuis janvier 2025", ["depuis janvier 2025"], "logement"],
    ["logement avant juin 2024", ["avant juin 2024"], "logement"],
    ["logement après 2024", ["après 2024"], "logement"],
    ["logement jusqu'en 2023", ["jusqu'à 2023"], "logement"],
    [
      "logement entre mars et juin 2025",
      ["de mars 2025 à juin 2025"],
      "logement",
    ],
    [
      "logement de janvier 2024 à mars 2025",
      ["de janvier 2024 à mars 2025"],
      "logement",
    ],
    [
      "logement au second semestre 2025",
      ["au second semestre 2025"],
      "logement",
    ],
    ["logement durant 2025", ["en 2025"], "logement"],
    ["logement les 30 derniers jours", ["depuis 30 jours"], "logement"],
    ["logement ces deux dernières années", ["depuis 2 ans"], "logement"],
    ["logement cette semaine", ["depuis une semaine"], "logement"],
    ["logement cette année", ["cette année"], "logement"],
    [
      "logement depuis la dissolution",
      ["depuis la dissolution de 2024"],
      "logement",
    ],
    ["logement cette législature", ["17e législature"], "logement"],
    ["logement dernière législature", ["16e législature"], "logement"],
    [
      "questions d'actualité inflation",
      ["questions au Gouvernement"],
      "inflation",
    ],
    [
      "inflation auxquelles le gouvernement n'a pas répondu",
      ["sans réponse"],
      "inflation",
    ],
    ["inflation en attente de réponse", ["sans réponse"], "inflation"],
    ["inflation qui ont obtenu une réponse", ["avec réponse"], "inflation"],
    ["inflation récemment", ["les plus récentes d'abord"], "inflation"],
    [
      "inflation par ordre chronologique",
      ["les plus anciennes d'abord"],
      "inflation",
    ],
    ["montre-moi les questions sur les loups", [], "loups"],
    ["je voudrais savoir qui parle des loups", [], "loups"],
    [
      "liste des questions écrites sur les loups",
      ["questions écrites"],
      "loups",
    ],
    ["y a-t-il des questions sur les loups ?", [], "loups"],
  ])("reads the phrasing « %s »", (query, labels, text) => {
    expect(interpret(query)).toMatchObject({ labels, text });
  });

  it.each([
    "budget 2030",
    "les accords de 1968",
    "le train de 14 h",
    "la recherche médicale",
    "réforme de mars",
  ])("keeps « %s » as typed", (query) => {
    expect(interpret(query)).toMatchObject({ text: query, labels: [] });
  });

  it("sees a ranking in « le plus »", () => {
    expect(
      interpret("députés les plus actifs sur les pesticides en 2025"),
    ).toMatchObject({
      wantsDeputies: true,
      text: "pesticides",
      labels: ["en 2025"],
    });
  });

  it.each([
    ["les amendements sur le logement", "amendments"],
    ["qui a dit pouvoir d'achat", "debates"],
    ["quelle est la participation des députés", "statistics"],
    ["où en est la proposition de loi sur les loups", "texts"],
    ["quels députés ont voté la motion de censure", "votes"],
  ])("says what is not covered in « %s »", (query, notice) => {
    expect(interpret(query).notices).toContain(notice);
  });

  it("does not interpret what is between quotes", () => {
    expect(interpret('"les socialistes" EPR')).toMatchObject({
      groups: ["EPR"],
      text: '"les socialistes"',
    });
  });
});
