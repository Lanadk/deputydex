import { render, screen, within } from "@testing-library/react";
import { buildActivite } from "@/app/(ui)/components/dossiers/dossier-activite";
import { DossierArticle } from "@/app/(ui)/components/dossiers/dossier-article";
import { buildGroupes } from "@/app/(ui)/components/dossiers/dossier-groupes";
import type { DossierDetailDTO, DossierEvenementDTO } from "@/app/contracts/api.types";

const ada = { uid: "PA1", nom: "Ada Un", photo: null, groupeCode: "SOC" };
const texte = { uid: "T1", libelle: "Proposition de loi n° 1", date: "2026-01-05", url: "https://exemple.fr/T1" };

const evenement = (id: string, date: string, over: Partial<DossierEvenementDTO> = {}): DossierEvenementDTO => ({
    id, date, titre: id, description: null, etape: "1ère lecture AN", ton: "neutre", personnes: [], textes: [], debats: [], scrutin: null,
    autresScrutins: 0, amendements: [], lien: null, ...over,
});

const dossier: DossierDetailDTO = {
    uid: "D1", legislature: 17, titre: "maintenir les pharmacies", procedure: "Proposition de loi ordinaire", commission: "Commission des lois",
    etatAvancement: { libelle: "Texte adopté par l'Assemblée", ton: "succes", date: "2026-02-01", detail: "En attente de son examen au Sénat." },
    enDeuxChambres: false,
    jalons: [{ id: "depot", label: "Déposé", detail: null, etat: "fait", ton: "succes", chambre: "assemblee" }],
    auteurs: [ada], cosignataires: 0,
    presentation: { extrait: "Des communes ont perdu leur pharmacie.", auteur: ada, role: "Rapporteur", debatId: "DB1", legislature: 17, jour: "2026-02-01" },
    evenements: [
        evenement("Le texte est déposé", "2026-01-05", { personnes: [ada], textes: [texte] }),
        evenement("L'Assemblée débat du texte", "2026-02-01", {
            debats: [{ id: "DB1", legislature: 17, jour: "2026-02-01", prisesDeParole: 30, orateurs: 4 }],
            amendements: [{ instance: "seance", legislature: 17, deposes: 10, adoptes: 3 }],
        }),
        evenement("L'Assemblée adopte le texte", "2026-02-01", { ton: "succes", scrutin: { uid: "V1", pour: 180, contre: 0, abstentions: 5 } }),
    ],
    activite: [
        { date: "2026-01-30", type: "amendements", instance: "seance", nombre: 10 }, { date: "2026-02-01", type: "paroles", instance: "seance", nombre: 30 },
    ],
    participants: [{ ...ada, roles: ["Auteur", "Rapporteur"], amendements: 3, amendementsAdoptes: 2, prisesDeParole: 12 }], totalParticipants: 1,
    groupes: [{ code: "SOC", deposes: 10, adoptes: 3 }], textes: [texte], totaux: { amendements: 10, prisesDeParole: 30, scrutins: 0 },
    lienAN: "https://exemple.fr/D1", lienSenat: null,
};

describe("DossierArticle", () => {
    it("dit le sujet, où en est le texte et pourquoi il existe", () => {
        render(<DossierArticle dossier={dossier} />);
        expect(screen.getByRole("heading", { level: 1, name: "Maintenir les pharmacies" })).toBeInTheDocument();
        expect(screen.getByText("Texte adopté par l'Assemblée")).toBeInTheDocument();
        expect(screen.getByText("Des communes ont perdu leur pharmacie.")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Lire la suite du débat" })).toHaveAttribute("href", "/debats/seance/17/DB1");
        expect(screen.getByRole("link", { name: /site de l'Assemblée/ })).toHaveAttribute("href", "https://exemple.fr/D1");
        expect(screen.queryByRole("link", { name: /site du Sénat/ })).not.toBeInTheDocument();
    });

    it("mène à chaque chose faite sur le texte", () => {
        render(<DossierArticle dossier={dossier} />);
        expect(screen.getByRole("link", { name: "10 amendements, dont 3 adoptés" })).toHaveAttribute("href", "/amendements?dossier=D1&instance=seance&legislature=17");
        expect(screen.getByRole("link", { name: /Débat du .* : 30 prises de parole/ })).toHaveAttribute("href", "/debats/seance/17/DB1");
        expect(screen.getByRole("link", { name: "Qui a voté quoi" })).toHaveAttribute("href", "/scrutins/V1");
        expect(screen.getByRole("link", { name: "Socialistes et apparentés" })).toHaveAttribute("href", "/amendements?dossier=D1&groupe=SOC&legislature=17");
        expect(screen.getAllByRole("link", { name: /Ada Un/ })[0]).toHaveAttribute("href", "/deputes/PA1?legislature=17");
    });

    it("dit ce que chacun a fait", () => {
        render(<DossierArticle dossier={dossier} />);
        const section = screen.getByRole("heading", { name: "Qui y a travaillé" }).closest("section")!;
        expect(within(section).getByText("Auteur, Rapporteur · 3 amendements, dont 2 adoptés · 12 prises de parole")).toBeInTheDocument();
    });

    it("sans débat, renvoie au texte officiel ; sans rien, reste lisible", () => {
        const { rerender } = render(<DossierArticle dossier={{ ...dossier, presentation: null }} />);
        expect(screen.getByText(/au début du texte officiel/)).toBeInTheDocument();
        rerender(<DossierArticle dossier={{
            ...dossier, presentation: null, evenements: [], activite: [], participants: [], totalParticipants: 0, groupes: [], textes: [], jalons: [],
        }} />);
        expect(screen.getByText(/aucune étape datée/)).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Pourquoi ce texte" })).not.toBeInTheDocument();
    });
});

describe("buildActivite", () => {
    it("part du dépôt et tait les types sans activité", () => {
        const activite = buildActivite(dossier);
        expect(activite).toMatchObject({ start: "2026-01-05", end: "2026-02-01" });
        expect(activite?.tracks.map((track) => track.id)).toEqual(["amendements", "paroles"]);
        expect(buildActivite({ ...dossier, activite: [] })).toBeNull();
    });
});

describe("buildGroupes", () => {
    it("réunit les deux codes d'un même groupe", () => {
        const groupes = buildGroupes([{ code: "SOC", deposes: 9, adoptes: 0 }, { code: "UDR", deposes: 8, adoptes: 1 }, { code: "UDDPLR", deposes: 5, adoptes: 1 }]);
        expect(groupes).toHaveLength(2);
        expect(groupes[0]).toMatchObject({ code: null, deposes: 13, adoptes: 2 });
    });
});
