import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ecransDisponibles, HOME_TABLET_SCREEN_MS, HomeTablet } from "@/app/(ui)/components/home/home-tablet";
import {
    deputesVitrine,
    groupesGaucheDroite,
    HOME_TABLET_DEPUTES,
    HomeTabletFiche,
} from "@/app/(ui)/components/home/home-tablet-ecrans";
import { ScrutinListItemDTO } from "@/app/domains/scrutins/dto/scrutin-list.dto";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";

const SCRUTIN: ScrutinListItemDTO = {
    uid: "VTANR5L17V1",
    numero: "1234",
    date: "2026-11-18T00:00:00.000Z",
    titre: "l'ensemble du projet de loi de finances",
    type: { code: "SPS", libelle: "Scrutin public solennel" },
    resultat: { isAdopte: true, libelle: "adopté" },
    objet: { code: "ensemble", libelle: "Ensemble d'un texte" },
    pour: 300,
    contre: 200,
    abstentions: 50,
};

const groupe = (code: string, membres: number): GroupeCardDTO => ({
    groupeId: code, groupeCode: code, groupeLabel: code, groupePresidentFullName: `Président ${code}`,
    groupeQualitySexLabel: "Président du", groupeCountMembers: membres, groupeHref: `/groupes/${code}`, groupeImg: null, groupePosition: null,
});
const GROUPES = [groupe("RN", 123), groupe("LFI-NFP", 71), groupe("VIDE", 0)];

const FICHE: HomeTabletFiche = {
    depute: { deputeUID: "PA794954", deputeFullName: "Emeric Salmon", deputeGroupeCode: "RN", deputeImage: "/img/salmon.png", deputeRole: null },
    stats: {
        totalVotes: 9000, totalPour: 3000, totalContre: 4000, totalAbstentions: 1400, totalNonVotants: 600,
        rebelVotesCount: 40, tauxFidelite: 88.4, tauxParticipation: 93.3,
        scrutinsVotables: 9000, votesExprimes: 8400, votesParDelegation: 120,
    },
    activite: [{ date: "2026-11-18", count: 40, level: 4 }, { date: "2026-11-10", count: 3, level: 1 }],
};

const legende = () => screen.getByTestId("home-tablet-caption");
const finDeBarre = () => fireEvent.animationEnd(screen.getByTestId("home-tablet-progress"));
const ecranActif = (container: HTMLElement) => container.querySelector(".home-tablet__screen.is-active")?.getAttribute("data-screen");

describe("HomeTablet", () => {
    it("chaque écran dure 10 s : la barre de progression de la légende dure autant", () => {
        render(<HomeTablet cards={[]} legislature={null} />);

        expect(HOME_TABLET_SCREEN_MS).toBe(10_000);
        expect(screen.getByTestId("home-tablet-progress")).toHaveStyle({ animationDuration: "10000ms" });
    });

    it("boutons ‹ › : sujet précédent / suivant, en boucle, avec la position", () => {
        const { container } = render(<HomeTablet cards={[]} legislature={null} scrutin={SCRUTIN} />);

        expect(legende()).toHaveTextContent("1 / 3");
        fireEvent.click(screen.getByRole("button", { name: "Sujet précédent" }));
        expect(ecranActif(container)).toBe("scrutin");
        expect(legende()).toHaveTextContent("3 / 3");
        fireEvent.click(screen.getByRole("button", { name: "Sujet suivant" }));
        expect(ecranActif(container)).toBe("deputes");
    });

    it("glisser la tablette vers la gauche : sujet suivant ; vers la droite : précédent ; un geste vertical ne change rien", () => {
        // jsdom n'a pas PointerEvent : sans lui, les coordonnées du pointeur sont perdues.
        if (!("PointerEvent" in window)) {
            class PointerEventJsdom extends MouseEvent {
                isPrimary: boolean;
                constructor(type: string, init: PointerEventInit = {}) {
                    super(type, init);
                    this.isPrimary = init.isPrimary ?? true;
                }
            }
            Object.defineProperty(window, "PointerEvent", { value: PointerEventJsdom, configurable: true });
        }
        const { container } = render(<HomeTablet cards={[]} legislature={null} scrutin={SCRUTIN} />);
        const zone = screen.getByTestId("home-tablet-swipe");
        const glisser = (dx: number, dy = 0) => {
            fireEvent.pointerDown(zone, { clientX: 300, clientY: 300, isPrimary: true });
            fireEvent.pointerUp(zone, { clientX: 300 + dx, clientY: 300 + dy });
        };

        glisser(-120);
        expect(ecranActif(container)).toBe("stats");
        glisser(120);
        expect(ecranActif(container)).toBe("deputes");
        glisser(-80, 200);
        expect(ecranActif(container)).toBe("deputes");
        glisser(-20);
        expect(ecranActif(container)).toBe("deputes");
    });

    it("défilement horizontal (trackpad) : un sujet par geste", () => {
        const { container } = render(<HomeTablet cards={[]} legislature={null} scrutin={SCRUTIN} />);
        const zone = screen.getByTestId("home-tablet-swipe");

        fireEvent.wheel(zone, { deltaX: 40, deltaY: 0 });
        expect(ecranActif(container)).toBe("deputes");
        fireEvent.wheel(zone, { deltaX: 40, deltaY: 0 });
        expect(ecranActif(container)).toBe("stats");
        // Suite du même geste : ignorée.
        fireEvent.wheel(zone, { deltaX: 200, deltaY: 0 });
        expect(ecranActif(container)).toBe("stats");
        // Défilement surtout vertical : laissé à la page.
        fireEvent.wheel(zone, { deltaX: 10, deltaY: 300 });
        expect(ecranActif(container)).toBe("stats");
    });

    it("passe à l'écran suivant à la fin de la barre de progression ; la légende suit", () => {
        const { container } = render(<HomeTablet cards={[]} legislature="17ᵉ législature" scrutin={SCRUTIN} groupes={GROUPES} />);

        expect(ecranActif(container)).toBe("deputes");
        expect(legende()).toHaveTextContent("Explorer les députés");
        expect(screen.getByRole("link", { name: /Ouvrir le DéputéDex/ })).toHaveAttribute("href", "/deputydex");

        finDeBarre();
        expect(ecranActif(container)).toBe("groupes");
        expect(legende()).toHaveTextContent("Comprendre les groupes politiques");
        expect(container).toHaveTextContent("Président RN");

        finDeBarre();
        expect(ecranActif(container)).toBe("stats");
        expect(legende()).toHaveTextContent("Analyser l'Assemblée en graphiques");

        finDeBarre();
        expect(ecranActif(container)).toBe("scrutin");
        expect(container).toHaveTextContent("L'ensemble du projet de loi de finances");

        finDeBarre();
        expect(ecranActif(container)).toBe("deputes");
    });

    it("un écran qui apparaît en cours de route (données chargées après coup) ne change pas l'écran affiché", () => {
        const { container, rerender } = render(<HomeTablet cards={[]} legislature={null} />);
        finDeBarre();
        expect(ecranActif(container)).toBe("stats");

        rerender(<HomeTablet cards={[]} legislature={null} scrutin={SCRUTIN} groupes={GROUPES} />);
        expect(ecranActif(container)).toBe("stats");
        expect(legende()).toHaveTextContent("Analyser l'Assemblée en graphiques");
    });

    it("DéputéDex en miniature : un député avec photo par groupe, de la gauche à la droite, sans les non-inscrits", () => {
        const carte = (uid: string, groupe: string, image = `/img/${uid}.png`) => ({
            deputeUID: uid, deputeFullName: `Député ${uid}`, deputeGroupeCode: groupe, deputeImage: image, deputeRole: null,
        });
        const vitrine = deputesVitrine([
            carte("rn-sans-photo", "RN", ""),
            carte("rn-1", "RN"),
            carte("rn-2", "RN"),
            carte("ni-1", "NI-17"),
            carte("ni-2", "NI"),
            carte("lfi-1", "LFI-NFP"),
            carte("epr-1", "EPR"),
        ]);

        expect(vitrine.map((c) => c.deputeUID)).toEqual(["lfi-1", "epr-1", "rn-1"]);
    });

    it("grille miniature : pas plus de HOME_TABLET_DEPUTES cartes", () => {
        const cards = Array.from({ length: 20 }, (_, i) => ({
            deputeUID: `PA${i}`, deputeFullName: `Député ${i}`, deputeGroupeCode: `G${i}`, deputeImage: `/img/${i}.png`, deputeRole: null,
        }));
        const { container } = render(<HomeTablet cards={cards} legislature={null} />);

        expect(container.querySelectorAll(".home-tablet__frame--tablet .home-tablet__deputes-grid > *")).toHaveLength(HOME_TABLET_DEPUTES);
    });

    it("un téléphone (sans barre latérale) à côté de la tablette, le CSS n'en affiche qu'un, sur le même écran", () => {
        const { container } = render(<HomeTablet cards={[]} legislature={null} scrutin={SCRUTIN} />);
        finDeBarre();

        const tablette = container.querySelector(".home-tablet__frame--tablet") as HTMLElement;
        const telephone = container.querySelector(".home-tablet__frame--phone") as HTMLElement;
        expect(tablette).toHaveClass("device-frame--tablet");
        expect(telephone).toHaveClass("device-frame--phone");
        expect(tablette.querySelector(".home-tablet__rail")).toBeInTheDocument();
        expect(telephone.querySelector(".home-tablet__rail")).toBeNull();
        expect(ecranActif(telephone)).toBe(ecranActif(tablette));
    });

    it("la tablette est décorative et inerte, la légende et son lien restent accessibles", () => {
        const { container } = render(<HomeTablet cards={[]} legislature={null} scrutin={SCRUTIN} />);

        expect(container.querySelector(".home-tablet__stage")).toHaveAttribute("aria-hidden", "true");
        expect(container.querySelector(".home-tablet__stage")).toHaveAttribute("inert");
        expect(legende().closest("[aria-hidden]")).toBeNull();
    });

    it("écrans de la fiche, des groupes et du scrutin seulement si leurs données sont chargées", () => {
        expect(ecransDisponibles(null).map((e) => e.id)).toEqual(["deputes", "stats"]);
        expect(ecransDisponibles(SCRUTIN, GROUPES, FICHE).map((e) => e.id)).toEqual(["deputes", "activite", "groupes", "stats", "scrutin"]);
    });

    it("fiche député miniature : identité, chiffres de vote et calendrier d'activité réels", () => {
        const { container } = render(<HomeTablet cards={[]} legislature={null} fiche={FICHE} />);
        finDeBarre();

        expect(ecranActif(container)).toBe("activite");
        expect(legende()).toHaveTextContent("Suivre l'activité de chaque député");
        const fiche = container.querySelector('[data-screen="activite"]') as HTMLElement;
        expect(fiche).toHaveTextContent("Emeric Salmon");
        expect(fiche).toHaveTextContent("93 %participation");
        expect(fiche).toHaveTextContent("88 %fidélité au groupe");
        expect(fiche.querySelector('.home-tablet__calendrier-jour[data-niveau="4"]')).toBeInTheDocument();
    });

    it("groupes de la gauche vers la droite, sans les groupes vides", () => {
        expect(groupesGaucheDroite(GROUPES).map((g) => g.groupeCode)).toEqual(["LFI-NFP", "RN"]);
    });
});
