import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

// StatViewer fetch/render une vraie stat — hors-sujet pour ce test, qui
// porte sur la visibilité du bouton "Quitter la comparaison" dans le hub.
jest.mock("@/app/(ui)/components/statistics/stat-viewer", () => ({
    StatViewer: ({ definition }: { definition: { title: string } }) => <div>{definition.title}</div>,
}));

// ActeurEntityResolver (réel dans ce test) tape legislaturesGateway pour lister
// les législatures disponibles — mocké pour ne pas dépendre du réseau.
jest.mock("@/app/(ui)/gateways/legislatures/legislatures.gateway", () => ({
    legislaturesGateway: {
        getAll: jest.fn().mockResolvedValue([
            { id: 1, number: 16, startDate: null, endDate: null },
            { id: 2, number: 17, startDate: null, endDate: null },
        ]),
        getCurrent: jest.fn().mockResolvedValue(null),
    },
}));

// GroupeEntityResolver (réel dans ce test) tape groupesGateways dès qu'une
// législature est choisie, quel que soit le scope — mocké pour ne pas
// dépendre du réseau.
jest.mock("@/app/(ui)/gateways/groupes/groupes.gateway", () => ({
    groupesGateways: {
        getGroupesCards: jest.fn().mockResolvedValue([]),
    },
}));

jest.mock("@/app/(ui)/_shared/statistics/catalog/stats-catalog", () => {
    const { Users } = jest.requireActual("lucide-react");

    const AGE_DISTRIBUTION = {
        id: "acteurs.age-distribution",
        slug: "age-distribution",
        domain: "acteurs",
        scope: "aggregate",
        title: "Répartition par âge",
        category: "Démographie",
        keywords: [],
        methodology: "",
        dataShape: "distribution",
    };

    // Accepte le périmètre « toutes législatures » (allLegislatures) — pour le
    // bouton « Toutes (16ᵉ + 17ᵉ) » et le blocage de la comparaison.
    const PRESENCE_MOYENNE = {
        id: "acteurs.presence-moyenne-evolution",
        slug: "presence-moyenne-evolution",
        domain: "acteurs",
        scope: "aggregate",
        title: "Taux de présence moyen, mois par mois",
        category: "Présence",
        keywords: [],
        methodology: "",
        dataShape: "timeseries",
        allLegislatures: true,
    };

    const VOTE_POSITIONS = {
        id: "votes.positions",
        slug: "positions",
        domain: "votes",
        scope: "aggregate",
        title: "Répartition des positions de vote",
        category: "Positions de vote",
        keywords: [],
        methodology: "",
        dataShape: "distribution",
    };

    // "scrutins" a lui aussi un filtre législature désormais
    // (ScrutinsEntityResolver) — effet de bord assumé sur cette stat en
    // particulier, qui l'ignore complètement (voir ENTITY_RESOLVERS).
    const SCRUTINS_PARTICIPATION = {
        id: "scrutins.participation",
        slug: "participation",
        domain: "scrutins",
        scope: "aggregate",
        title: "Évolution du taux de participation",
        category: "Participation",
        keywords: [],
        methodology: "",
        dataShape: "timeseries",
    };

    // Tous les domaines réels ont désormais un EntityResolver ; pour couvrir
    // le cas « aucune entité ni filtre à faire varier », le registre est
    // mocké plus bas sans celui de "legislatures".
    const LEGISLATURES_PARITE = {
        id: "legislatures.parite",
        slug: "parite",
        domain: "legislatures",
        scope: "aggregate",
        title: "Évolution de la parité",
        category: "Composition",
        keywords: [],
        methodology: "",
        dataShape: "timeseries",
    };

    const GROUPES_EFFECTIFS = {
        id: "groupes.effectifs",
        slug: "effectifs",
        domain: "groupes",
        scope: "aggregate",
        title: "Effectifs par groupe",
        category: "Composition",
        keywords: [],
        methodology: "",
        dataShape: "distribution",
    };

    return {
        STATS_CATALOG: [
            { id: "acteurs", label: "Députés", icon: Users, stats: [AGE_DISTRIBUTION, PRESENCE_MOYENNE] },
            { id: "groupes", label: "Groupes", icon: Users, stats: [GROUPES_EFFECTIFS] },
            { id: "votes", label: "Votes", icon: Users, stats: [VOTE_POSITIONS] },
            { id: "scrutins", label: "Scrutins", icon: Users, stats: [SCRUTINS_PARTICIPATION] },
            { id: "legislatures", label: "Législatures", icon: Users, stats: [LEGISLATURES_PARITE] },
        ],
    };
});

// Registre réel, moins "legislatures" : garde un domaine sans résolveur pour
// le test « Comparaison indisponible » (LegislaturesEntityResolver lui-même
// n'est que VotesEntityResolver, déjà couvert ici).
jest.mock("@/app/(ui)/components/statistics/entity-resolvers/entity-resolvers.registry", () => {
    const actual = jest.requireActual("@/app/(ui)/components/statistics/entity-resolvers/entity-resolvers.registry");
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { legislatures, ...rest } = actual.ENTITY_RESOLVERS;
    return { ...actual, ENTITY_RESOLVERS: rest };
});

import AvancePageClient from "@/app/(ui)/(views)/(db)/statistics/avance/avance-page-client";

describe("AvancePageClient", () => {
    it("keeps 'Quitter la comparaison' visible after deselecting every stat while in split mode", async () => {
        render(<AvancePageClient />);

        // Sélectionne une stat, dans le premier (et seul, pour l'instant) picker
        // — il faut d'abord choisir une législature pour que la catégorie apparaisse.
        fireEvent.click(screen.getAllByText("Députés")[0]!);
        fireEvent.click(await screen.findByText("17ᵉ législature"));
        fireEvent.click(await screen.findByText("Répartition par âge"));

        // Entre en comparaison.
        fireEvent.click(screen.getByText("Comparer"));
        expect(screen.getByText("Quitter la comparaison")).toBeInTheDocument();

        // Décoche la stat (sélection partagée entre les deux colonnes) : plus
        // rien à comparer, mais on doit pouvoir sortir du mode comparaison.
        fireEvent.click(screen.getAllByText("Répartition par âge")[0]!);

        expect(screen.getByText("Quitter la comparaison")).toBeInTheDocument();

        fireEvent.click(screen.getByText("Quitter la comparaison"));
        expect(screen.queryByText("Quitter la comparaison")).not.toBeInTheDocument();
    });

    it("resetting one context's picker does not clear the shared stat selection (nor the other context's chart)", async () => {
        render(<AvancePageClient />);

        fireEvent.click(screen.getAllByText("Députés")[0]!);
        fireEvent.click(await screen.findByText("17ᵉ législature"));
        fireEvent.click(await screen.findByText("Répartition par âge"));
        fireEvent.click(screen.getByText("Comparer"));

        expect(screen.getByText("1 statistique sélectionnée")).toBeInTheDocument();

        // Réinitialise seulement le 2ᵉ contexte (celui-ci frais, jamais rempli).
        fireEvent.click(screen.getAllByText("Réinitialiser ce contexte")[1]!);

        // selectedStatIds est partagé : réinitialiser un seul contexte ne doit
        // jamais le vider, sinon l'autre colonne perdrait aussi son graphe.
        expect(screen.getByText("1 statistique sélectionnée")).toBeInTheDocument();
        expect(
            screen.queryByText("Sélectionne une ou plusieurs statistiques ci-dessus pour commencer.")
        ).not.toBeInTheDocument();
    });

    it("follows the domain established by the OTHER context's pick, not a stale locally-opened domain", async () => {
        render(<AvancePageClient />);

        // Contexte A : ouvre "Députés" (openDomain local du picker A =
        // "acteurs") puis sélectionne une stat -> comparaison.
        fireEvent.click(screen.getAllByText("Députés")[0]!);
        fireEvent.click(await screen.findByText("17ᵉ législature"));
        fireEvent.click(await screen.findByText("Répartition par âge"));
        fireEvent.click(screen.getByText("Comparer"));

        // Désélectionne la stat côté A : selectedStatIds redevient vide des
        // deux côtés, mais le picker A garde "acteurs" comme openDomain
        // local (jamais réinitialisé par un simple décochage).
        fireEvent.click(screen.getAllByText("Répartition par âge")[0]!);

        // Contexte B choisit "Groupes" et sélectionne sa propre stat — ça
        // établit selectedStatIds (partagé) sur le domaine "groupes". 16ᵉ
        // (pas 17ᵉ, déjà pris par le contexte A — voir otherContext) pour ne
        // pas se heurter au grisage testé par ailleurs.
        fireEvent.click(screen.getAllByText("Groupes")[1]!);
        await waitFor(() => expect(screen.getAllByText("16ᵉ législature")).toHaveLength(2));
        fireEvent.click(screen.getAllByText("16ᵉ législature")[1]!);
        fireEvent.click(await screen.findByText("Effectifs par groupe"));

        // Le picker A doit désormais suivre la contrainte partagée
        // (« groupes ») plutôt que son openDomain local périmé (« acteurs »)
        // — sans qu'on ait besoin de recliquer sur "Groupes" côté A.
        expect(screen.queryByText("Tous les députés")).not.toBeInTheDocument();
        expect(screen.queryByText("Un député précis")).not.toBeInTheDocument();
        expect(screen.getAllByText("Tous les groupes")).toHaveLength(2);
    });

    it("resetting one context's picker closes only that picker — the other keeps its filters/categories untouched", async () => {
        render(<AvancePageClient />);

        // Contexte A : Groupes -> 16ᵉ législature -> Effectifs par groupe.
        fireEvent.click(screen.getAllByText("Groupes")[0]!);
        fireEvent.click(await screen.findByText("16ᵉ législature"));
        fireEvent.click(await screen.findByText("Effectifs par groupe"));
        fireEvent.click(screen.getByText("Comparer"));

        // Contexte B : même domaine (auto-ouvert via la sélection partagée),
        // une législature différente (17ᵉ, 16ᵉ déjà prise par A).
        await waitFor(() => expect(screen.getAllByText("17ᵉ législature")).toHaveLength(2));
        fireEvent.click(screen.getAllByText("17ᵉ législature")[1]!);

        // Les deux pickers affichent le resolver "Groupes" à ce stade.
        expect(screen.getAllByText("Tous les groupes")).toHaveLength(2);

        // Réinitialise SEULEMENT le contexte A.
        fireEvent.click(screen.getAllByText("Réinitialiser ce contexte")[0]!);

        // Le picker A revient au choix de domaine (plus de resolver ni de
        // catégories pour lui) — celui de B reste inchangé.
        expect(screen.getAllByText("Tous les groupes")).toHaveLength(1);
        expect(screen.getByText("17ᵉ législature")).toBeInTheDocument();
    });

    it("resetting BOTH contexts clears the shared selection too, unlocking domain choice again", async () => {
        render(<AvancePageClient />);

        // Contexte A : Groupes -> 16ᵉ législature -> Effectifs par groupe.
        fireEvent.click(screen.getAllByText("Groupes")[0]!);
        fireEvent.click(await screen.findByText("16ᵉ législature"));
        fireEvent.click(await screen.findByText("Effectifs par groupe"));
        fireEvent.click(screen.getByText("Comparer"));

        // Contexte B : même domaine (auto-ouvert), 17ᵉ (16 déjà pris par A).
        await waitFor(() => expect(screen.getAllByText("17ᵉ législature")).toHaveLength(2));
        fireEvent.click(screen.getAllByText("17ᵉ législature")[1]!);

        // La sélection active verrouille le domaine : "Votes" indisponible
        // des deux côtés.
        expect(screen.getAllByText("Votes")[0]!.closest("button")).toBeDisabled();
        expect(screen.getAllByText("Votes")[1]!.closest("button")).toBeDisabled();

        // Réinitialise A seul : B garde encore ses filtres, la contrainte
        // domaine/scope doit donc persister.
        fireEvent.click(screen.getAllByText("Réinitialiser ce contexte")[0]!);
        expect(screen.getAllByText("Votes")[0]!.closest("button")).toBeDisabled();

        // Réinitialise aussi B : plus aucun contexte n'a de filtre nulle
        // part, la contrainte tombe et "Votes" redevient choisissable.
        fireEvent.click(screen.getAllByText("Réinitialiser ce contexte")[1]!);

        expect(screen.getAllByText("Votes")[0]!.closest("button")).not.toBeDisabled();
        expect(screen.getAllByText("Votes")[1]!.closest("button")).not.toBeDisabled();
        expect(screen.queryByText("1 statistique sélectionnée")).not.toBeInTheDocument();
    });

    it("hides 'Comparer' for a domain with no entity/population to vary between contexts", () => {
        render(<AvancePageClient />);

        fireEvent.click(screen.getAllByText("Législatures")[0]!);
        fireEvent.click(screen.getAllByText("Évolution de la parité")[0]!);

        expect(screen.queryByText("Comparer")).not.toBeInTheDocument();
        expect(
            screen.getByText("Comparaison indisponible : ce domaine n'a pas d'entité ni de filtre à faire varier.")
        ).toBeInTheDocument();
    });

    describe("« Toutes les législatures » : pas de comparaison possible", () => {
        it("« Toutes » : seules les stats compatibles sont listées, et Comparer est désactivé avec son explication", async () => {
            render(<AvancePageClient />);

            fireEvent.click(screen.getAllByText("Députés")[0]!);
            fireEvent.click(await screen.findByRole("button", { name: "Toutes (16ᵉ + 17ᵉ)" }));

            // La stat par législature n'est pas proposée en « Toutes ».
            fireEvent.click(await screen.findByText("Présence"));
            expect(screen.queryByText("Répartition par âge")).not.toBeInTheDocument();
            fireEvent.click(screen.getByText("Taux de présence moyen, mois par mois"));

            const comparer = screen.getByRole("button", { name: "Comparer" });
            expect(comparer).toBeDisabled();
            expect(
                screen.getByText("Comparaison indisponible : « Toutes » réunit déjà toutes les législatures. Choisis une législature pour comparer.")
            ).toBeInTheDocument();

            // Revenir à une législature précise réactive la comparaison.
            fireEvent.click(screen.getByRole("button", { name: "17ᵉ législature" }));
            expect(screen.getByRole("button", { name: "Comparer" })).not.toBeDisabled();
        });

        it("en comparaison, « Toutes » n'est proposé dans aucune des deux colonnes", async () => {
            render(<AvancePageClient />);

            fireEvent.click(screen.getAllByText("Députés")[0]!);
            // Proposé hors comparaison…
            expect(await screen.findByRole("button", { name: "Toutes (16ᵉ + 17ᵉ)" })).toBeInTheDocument();

            fireEvent.click(screen.getByRole("button", { name: "17ᵉ législature" }));
            fireEvent.click(await screen.findByText("Présence"));
            fireEvent.click(screen.getByText("Taux de présence moyen, mois par mois"));
            fireEvent.click(screen.getByRole("button", { name: "Comparer" }));

            // …plus du tout une fois la comparaison ouverte.
            await waitFor(() => expect(screen.getAllByRole("button", { name: "16ᵉ législature" })).toHaveLength(2));
            expect(screen.queryByRole("button", { name: /Toutes/ })).not.toBeInTheDocument();
        });
    });

    it("requires a legislature for 'votes' (VotesEntityResolver, filtre législature seul — pas de portée entité/population)", async () => {
        render(<AvancePageClient />);

        fireEvent.click(screen.getAllByText("Votes")[0]!);

        // Pas encore prêt : la catégorie ne doit pas apparaître avant le choix
        // d'une législature (même règle que groupes/acteurs).
        expect(screen.queryByText("Répartition des positions de vote")).not.toBeInTheDocument();
        expect(screen.queryByText("Un groupe précis")).not.toBeInTheDocument();
        expect(screen.queryByText("Tous les groupes")).not.toBeInTheDocument();

        fireEvent.click(await screen.findByText("17ᵉ législature"));
        fireEvent.click(await screen.findByText("Répartition des positions de vote"));

        // Deux occurrences désormais : la checkbox du picker + le mock
        // StatViewer qui rend le titre de la définition sélectionnée.
        expect(screen.getAllByText("Répartition des positions de vote").length).toBeGreaterThan(0);
    });

    it("requires a legislature for 'scrutins' too (ScrutinsEntityResolver) — even for a stat that ignores it", async () => {
        render(<AvancePageClient />);

        fireEvent.click(screen.getAllByText("Scrutins")[0]!);

        // Pas encore prêt : la catégorie ne doit pas apparaître avant le choix
        // d'une législature, même si `scrutins.participation` (la seule stat
        // du mock ici) l'ignore complètement une fois affichée — c'est le
        // domaine entier qui est gated, pas la stat (voir ENTITY_RESOLVERS).
        expect(screen.queryByText("Évolution du taux de participation")).not.toBeInTheDocument();

        fireEvent.click(await screen.findByText("17ᵉ législature"));
        fireEvent.click(await screen.findByText("Évolution du taux de participation"));

        expect(screen.getAllByText("Évolution du taux de participation").length).toBeGreaterThan(0);
    });
});
