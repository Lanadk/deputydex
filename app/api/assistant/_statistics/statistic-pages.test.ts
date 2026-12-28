/** @jest-environment node */
import { DEPUTE_SECTIONS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/config";
import { GROUPES_SECTIONS } from "@/app/(ui)/(views)/(db)/groupes/[code]/config";
import { themesDisponibles } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";
import { siteStatisticRepository } from "@/app/api/assistant/_statistics/site-statistics";
import { statisticPage } from "@/app/api/assistant/_statistics/statistic-pages";

jest.mock("@/app/infrastructure/db/prisma/prisma", () => ({ prisma: {} }));

const global = siteStatisticRepository.list().filter(({ subject }) => !subject);
const pages = themesDisponibles().flatMap(({ slug, sections }) => [
    `/statistics/chiffres-cles/${slug}`,
    ...sections.map(({ id }) => `/statistics/chiffres-cles/${slug}#${id}`),
]);

it("mène chaque statistique de l'Assemblée à une page et une section qui existent", () => {
    const lost = global.filter(({ url }) => url !== "/classement" && !pages.includes(url)).map(({ id, url }) => `${id} -> ${url}`);

    expect(lost).toEqual([]);
});

it("mène chaque statistique d'un député ou d'un groupe à une section de sa fiche", () => {
    const sections = { deputes: DEPUTE_SECTIONS, groupes: GROUPES_SECTIONS };
    const lost = siteStatisticRepository.list()
        // Le score est en haut de la fiche, hors des sections.
        .filter(({ id, subject, section }) => subject && id !== "classement.score-depute" && !sections[subject].some((shown) => shown.id === section))
        .map(({ id, section }) => `${id} -> ${section}`);

    expect(lost).toEqual([]);
});

it.each([
    ["groupes.effectifs", "/statistics/chiffres-cles/effectifs-groupes"],
    ["groupes.presence", "/statistics/chiffres-cles/participation-presence#presence-groupes"],
    ["groupes.nouvelle", "/statistics/avance"],
])("page de %s", (id, page) => expect(statisticPage(id)).toBe(page));
