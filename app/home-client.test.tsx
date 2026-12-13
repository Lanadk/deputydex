import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";

jest.mock("@/app/(ui)/gateways/legislatures/legislatures.gateway", () => ({
    legislaturesGateway: { getCurrent: jest.fn(), getAll: jest.fn(), getChiffres: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/deputes/deputes.gateway", () => ({
    deputesGateway: { getDeputesTendances: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/statistics/statistics.gateway", () => ({
    statisticsGateway: { fetchStat: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/scrutins/scrutins.gateway", () => ({
    scrutinsGateway: { getScrutinsList: jest.fn(), getScrutinPlusSerre: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/groupes/groupes.gateway", () => ({
    groupesGateway: { getGroupesCards: jest.fn() },
}));

import HomeClient from "@/app/home-client";
import type { HomeData } from "@/app/home-data";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { ScrutinListItemDTO } from "@/app/domains/scrutins/dto/scrutin-list.dto";

const L16 = { id: 16, number: 16, startDate: "2022-06-28", endDate: "2024-06-09" };
const L17 = { id: 17, number: 17, startDate: "2024-07-18", endDate: null };
const CHIFFRES = {
    legislature: 17, debut: "2024-07-18", fin: null, dureeJours: 493,
    scrutins: 4321, deputesAyantSiege: 612, gouvernements: 4, entreesEnCours: 35, entreesParMotif: [],
};
const SCRUTIN: ScrutinListItemDTO = {
    uid: "VOTE1", numero: "10001", date: "2026-11-18T00:00:00.000Z", titre: "l'ensemble du projet de loi de finances",
    type: { code: "SPS", libelle: "scrutin public solennel" }, resultat: { isAdopte: true, libelle: "adopté" },
    objet: { code: "ensemble", libelle: "Ensemble d'un texte" }, pour: 300, contre: 200, abstentions: 50,
};
const PRECEDENT: ScrutinListItemDTO = { ...SCRUTIN, uid: "VOTE0", titre: "la motion de censure", resultat: { isAdopte: false, libelle: "rejeté" } };
const depute = (uid: string, nom: string) => ({ deputeUID: uid, deputeFullName: nom, deputeGroupeCode: "RN", deputeImage: `/img/${uid}.png`, deputeRole: null });
const groupe = (code: string, membres: number): GroupeCardDTO => ({
    groupeId: code, groupeCode: code, groupeLabel: code, groupePresidentFullName: "", groupeQualitySexLabel: "",
    groupeCountMembers: membres, groupeImg: null, groupeHref: `/groupes/${code}`, groupePosition: null,
});

/** Le haut de l'accueil, tel que le serveur le fournit. */
const SERVEUR: HomeData = {
    legislature: L17,
    legislatures: [L17, L16],
    groupes: [groupe("RN", 120), groupe("LFI-NFP", 71)],
    chiffres: CHIFFRES,
};

/** Le reste, chargé par le client à l'approche de chaque section. */
const CLIENT = {
    derniers: { items: [SCRUTIN, PRECEDENT], total: 2, page: 1, pageSize: 4, pageCount: 1 },
    tendances: {
        periode: { debut: "2026-10-21", fin: "2026-11-19" },
        scrutins: 1134,
        assidu: { depute: depute("PA1", "Julien Guibert"), valeur: 850 },
        rebelle: { depute: depute("PA2", "Félicie Gérard"), valeur: 212 },
        amendements: null,
    },
    plusSerre: {
        periode: { debut: "2026-10-21", fin: "2026-11-19" },
        scrutin: { ...SCRUTIN, uid: "SERRE", titre: "l'amendement n° 2617", pour: 72, contre: 72, resultat: { isAdopte: false, libelle: "rejeté" } },
        ecart: 0,
    },
    presence: { shape: "timeseries", points: [{ label: "2026-11-18", value: 420 }, { label: "2026-11-19", value: 380 }] },
    positions: { shape: "distribution", items: [{ label: "Pour", value: 300 }, { label: "Contre", value: 100 }] },
    participation: {
        shape: "timeseries",
        points: [{ label: "2024-06", value: 50 }, { label: "2024-08", value: 60 }, { label: "2024-09", value: 62.5 }],
    },
};
const STATS: Record<string, unknown> = {
    "votes/positions": CLIENT.positions,
    "scrutins/participation": CLIENT.participation,
    "legislatures/presence-moyenne-deputes-presents": CLIENT.presence,
};

/** Rendu, puis réponses des chargements client (sans IntersectionObserver, toutes les sections sont « proches »). */
async function rendre(initial: HomeData = SERVEUR) {
    const vue = render(<HomeClient initial={initial} />);
    await act(async () => {});
    return vue;
}

const appelsDuHaut = () => [
    legislaturesGateway.getCurrent, legislaturesGateway.getAll, legislaturesGateway.getChiffres, groupesGateway.getGroupesCards,
] as jest.Mock[];
const appelsDuBas = () => [
    deputesGateway.getDeputesTendances, scrutinsGateway.getScrutinsList, scrutinsGateway.getScrutinPlusSerre, statisticsGateway.fetchStat,
] as jest.Mock[];

describe("HomeClient", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (scrutinsGateway.getScrutinsList as jest.Mock).mockResolvedValue(CLIENT.derniers);
        (scrutinsGateway.getScrutinPlusSerre as jest.Mock).mockResolvedValue(CLIENT.plusSerre);
        (deputesGateway.getDeputesTendances as jest.Mock).mockResolvedValue(CLIENT.tendances);
        (statisticsGateway.fetchStat as jest.Mock).mockImplementation((domain: string, statId: string) => Promise.resolve(STATS[`${domain}/${statId}`]));
    });

    it("haut de page du serveur : rendu d'emblée, sans appel API pour lui", async () => {
        render(<HomeClient initial={SERVEUR} />);

        expect(screen.getByText("17ᵉ législature en cours")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /^Scrutins.*4\s?321.*scrutins publics/ })).toHaveAttribute("href", "/scrutins");
        await act(async () => {});
        for (const appel of appelsDuHaut()) expect(appel).not.toHaveBeenCalled();
    });

    it("bloc indisponible côté serveur : rechargé par le client, et seulement lui", async () => {
        (legislaturesGateway.getChiffres as jest.Mock).mockResolvedValue(CHIFFRES);

        render(<HomeClient initial={{ ...SERVEUR, chiffres: null }} />);

        expect(await screen.findByRole("link", { name: /^Scrutins.*4\s?321.*scrutins publics/ })).toHaveAttribute("href", "/scrutins");
        expect(legislaturesGateway.getChiffres).toHaveBeenCalledWith(17);
        expect(groupesGateway.getGroupesCards).not.toHaveBeenCalled();
        expect(legislaturesGateway.getCurrent).not.toHaveBeenCalled();
    });

    it("héros : le logo, deux accès directs, sièges, groupes et scrutins vers l'hémicycle, sans photo ni dernier vote", async () => {
        const { container } = await rendre();

        const heros = within(screen.getByRole("region", { name: "Bienvenue sur Députédex" }));
        expect(heros.getByRole("link", { name: "Trouver un député" })).toHaveAttribute("href", "/deputydex");
        expect(heros.getByRole("link", { name: "Voir les derniers votes" })).toHaveAttribute("href", "/scrutins");
        expect(heros.getByRole("link", { name: /191 sièges, 2 groupes politiques, 4\s321 scrutins publics.*Explorer l'hémicycle/ }))
            .toHaveAttribute("href", "/hemicycle");
        expect(heros.queryByRole("link", { name: /^Dernier vote/ })).toBeNull();
        expect(container.querySelectorAll(".home__hero img:not([src*='ASS_DEX'])")).toHaveLength(0);
        expect(container.querySelector(".home__logo img[alt^='Députédex']")).not.toBeNull();
    });

    it("l'Assemblée en chiffres : une tuile par rubrique, chiffre clé et aperçu tirés des données", async () => {
        const { container } = await rendre();

        const section = within(screen.getByRole("region", { name: "L'Assemblée en chiffres" }));
        const tuiles = within(section.getByRole("navigation", { name: "Explorer Députédex" })).getAllByRole("link");
        expect(tuiles.map((a) => a.getAttribute("href"))).toEqual([
            "/hemicycle", "/deputydex", "/groupes", "/statistics", "/statistics", "/scrutins", "/legislatures",
        ]);
        expect(tuiles.map((a) => a.textContent)).toEqual([
            "Hémicycle191sièges occupésRN, premier groupe avec 120 siègesRN 120LFI-NFP 71",
            "Députédex612députés ont siégéRNLFI-NFP",
            "Groupes2groupes politiquesLFI71LFI-NFPRN120RN",
            "StatistiquesPlus de 70 statistiques calculéesSièges par groupe2 groupes politiquesPositions de vote75 % de « pour »Participation aux scrutins62,5 % le dernier mois",
            "Activité2jours de séance en 6 moisen moyenne 400 députés présents",
            expect.stringMatching(/^Scrutins4\s321scrutins publicsDernier vote : adopté.*L'ensemble du projet de loi de finances$/),
            "Législatures4gouvernementsdepuis 493 jours",
        ]);
        expect(container.querySelectorAll(".home-vitrine__barres > span")).toHaveLength(2);
        expect(container.querySelectorAll(".home-vitrine__anneau-arc")).toHaveLength(2);
        expect(container.querySelector(".home-vitrine__courbe polyline")).toHaveAttribute("points", "0,56 160,0");
        expect(container.querySelectorAll(".home-vitrine__semaine")).toHaveLength(26);
        expect(container.querySelectorAll(".home-vitrine__frise > span")).toHaveLength(4);
    });

    it("chiffres en erreur : « Réessayer » sous les tuiles, qui restent cliquables", async () => {
        (legislaturesGateway.getChiffres as jest.Mock).mockRejectedValueOnce(new Error("boom")).mockResolvedValueOnce(CHIFFRES);

        render(<HomeClient initial={{ ...SERVEUR, chiffres: null }} />);

        fireEvent.click(await screen.findByRole("button", { name: "Réessayer" }));
        expect(await screen.findByRole("link", { name: /^Scrutins.*4\s?321.*scrutins publics/ })).toHaveAttribute("href", "/scrutins");
        expect(screen.queryByRole("button", { name: "Réessayer" })).not.toBeInTheDocument();
    });

    it("indicateur de défilement : l'accueil, les chiffres, puis l'actu", async () => {
        await rendre();

        const nav = within(screen.getByRole("navigation", { name: "Sections de l'accueil" }));
        expect(nav.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["#home-accueil", "#home-chiffres", "#home-actu"]);
        expect(nav.getAllByRole("link").map((a) => a.textContent)).toEqual(["Accueil", "En chiffres", "L'actu"]);
    });

    it("sous le héros : l'Assemblée en chiffres, puis l'actu du mois", async () => {
        await rendre();

        const titres = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
        expect(titres).toEqual(["L'Assemblée en chiffres", "Ce mois-ci à l'Assemblée"]);
    });
    it("l'actu : à la une, le plus serré, juste avant, les députés du mois", async () => {
        await rendre();

        expect(screen.getByText(/21 oct\. → 19 nov\. 2026/)).toHaveTextContent(/1\s?134 scrutins publics/);
        expect(screen.getByRole("heading", { level: 3, name: "L'ensemble du projet de loi de finances" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "L'ensemble du projet de loi de finances" })).toHaveAttribute("href", "/scrutins/VOTE1");
        expect(screen.getByRole("link", { name: "L'amendement n° 2617" })).toHaveAttribute("href", "/scrutins/SERRE");
        expect(screen.getByText("Rejeté à égalité parfaite")).toBeInTheDocument();
        expect(within(screen.getByRole("region", { name: "Juste avant" })).getByRole("link", { name: "La motion de censure" }))
            .toHaveAttribute("href", "/scrutins/VOTE0");
        expect(screen.getByRole("link", { name: "Julien Guibert" })).toHaveAttribute("href", "/deputes/PA1");
        expect(screen.getByRole("link", { name: "Félicie Gérard" })).toHaveAttribute("href", "/deputes/PA2");
        expect(screen.getByText("Pas de données sur la période.")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Tous les scrutins/ })).toHaveAttribute("href", "/scrutins");
    });

    it("indique les législatures couvertes", async () => {
        await rendre();

        expect(screen.getByText("2 législatures couvertes : la 16ᵉ (2022 – 2024) et la 17ᵉ (depuis 2024)")).toBeInTheDocument();
    });
});

describe("HomeClient — chargement à l'approche de chaque section", () => {
    const observes = new Map<Element, IntersectionObserverCallback>();
    const approcher = (element: Element | null | undefined) => act(async () => {
        const cb = element ? observes.get(element) : undefined;
        if (!cb) throw new Error("élément non observé");
        cb([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });

    beforeEach(() => {
        jest.clearAllMocks();
        observes.clear();
        globalThis.IntersectionObserver = jest.fn((cb: IntersectionObserverCallback) => ({
            observe: (element: Element) => observes.set(element, cb),
            disconnect: jest.fn(),
        })) as unknown as typeof IntersectionObserver;
        (scrutinsGateway.getScrutinsList as jest.Mock).mockResolvedValue(CLIENT.derniers);
        (scrutinsGateway.getScrutinPlusSerre as jest.Mock).mockResolvedValue(CLIENT.plusSerre);
        (deputesGateway.getDeputesTendances as jest.Mock).mockResolvedValue(CLIENT.tendances);
        (statisticsGateway.fetchStat as jest.Mock).mockImplementation((domain: string, statId: string) => Promise.resolve(STATS[`${domain}/${statId}`]));
    });
    afterEach(() => {
        Reflect.deleteProperty(globalThis, "IntersectionObserver");
    });

    it("hors de l'écran, rien n'est demandé ; chaque section charge ses données à son approche", async () => {
        const { container } = render(<HomeClient initial={SERVEUR} />);
        for (const appel of appelsDuBas()) expect(appel).not.toHaveBeenCalled();

        await approcher(container.querySelector("#home-chiffres")?.parentElement);

        expect(statisticsGateway.fetchStat).toHaveBeenCalledWith("legislatures", "presence-moyenne-deputes-presents", { filters: { legislature: 17 } });
        expect(statisticsGateway.fetchStat).toHaveBeenCalledWith("votes", "positions", { filters: { legislature: 17 } });
        expect(statisticsGateway.fetchStat).toHaveBeenCalledWith("scrutins", "participation", {});
        expect(scrutinsGateway.getScrutinsList).toHaveBeenCalledTimes(1);
        expect(await screen.findByText(/en moyenne 400 députés présents/)).toBeInTheDocument();
        expect(deputesGateway.getDeputesTendances).not.toHaveBeenCalled();
        expect(scrutinsGateway.getScrutinPlusSerre).not.toHaveBeenCalled();

        await approcher(container.querySelector("#home-actu")?.parentElement);

        expect(deputesGateway.getDeputesTendances).toHaveBeenCalledWith(17);
        expect(scrutinsGateway.getScrutinPlusSerre).toHaveBeenCalledWith(17);
        expect(scrutinsGateway.getScrutinsList).toHaveBeenCalledTimes(1);
        expect(await screen.findByText("Rejeté à égalité parfaite")).toBeInTheDocument();
    });
});
