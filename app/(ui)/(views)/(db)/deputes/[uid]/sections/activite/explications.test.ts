import { DEPUTE_ONGLETS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/config";

it("chaque graphique de l'onglet Activité et présence a son explication", () => {
    const sections = DEPUTE_ONGLETS.find((onglet) => onglet.id === "activite")?.sections ?? [];
    const graphiques = sections.flatMap((section) => section.blocks).filter((bloc) => bloc.type === "chart");

    expect(graphiques.length).toBeGreaterThan(0);
    expect(graphiques.filter((bloc) => !bloc.comprendre).map((bloc) => bloc.config.id)).toEqual([]);
});
