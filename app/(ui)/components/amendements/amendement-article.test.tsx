import { render, screen } from "@testing-library/react";
import { AmendementArticle } from "@/app/(ui)/components/amendements/amendement-article";
import { AmendementCard } from "@/app/(ui)/components/amendements/amendement-card";
import { formatCredits } from "@/app/(ui)/components/amendements/amendement-credits";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import type { AmendementDetailDTO, AmendementListItemDTO } from "@/app/contracts/api.types";

jest.mock("@/app/(ui)/providers/legislature-provider", () => ({ useLegislature: jest.fn() }));

beforeEach(() => {
    (useLegislature as jest.Mock).mockReturnValue({ legislatures: [{ number: 16, endDate: "2024-06-09" }, { number: 17, endDate: null }] });
});

const auteur = { type: "depute" as const, uid: "PA1", nom: "Ada Un", photo: null, groupeCode: "SOC" };

const amendement: AmendementDetailDTO = {
    uid: "AM1", numero: "12", article: "Article 2", alinea: "3", issue: { code: "rejete", libelle: "Rejeté" }, dateDepot: "2026-01-02",
    dateSort: "2026-01-05", instance: "seance", organe: null, auteur, dossier: { uid: "D1", titre: "budget de l'État" },
    estSousAmendement: false, legislature: 17, texte: { uid: "T1", libelle: "Projet de loi n° 42" }, motifIrrecevabilite: null,
    dispositifHtml: "<p>Supprimer <b>l'alinéa</b>.</p>", exposeHtml: null, credits: null, cosignataires: [], parent: null,
    sousAmendements: [], identiques: [], scrutins: [], discussions: [], lienAN: "https://exemple.fr/AM1",
};

const lie = (uid: string, numero: string) => ({ uid, numero, auteur, issue: { code: "retire" as const, libelle: "Retiré" } });

describe("AmendementArticle", () => {
    it("montre le texte mis en forme, l'auteur et le dossier", () => {
        render(<AmendementArticle amendement={amendement} />);
        expect(screen.getByRole("heading", { level: 1, name: "Amendement n° 12" })).toBeInTheDocument();
        expect(screen.getByText("l'alinéa").tagName).toBe("B");
        expect(screen.getByRole("link", { name: /Ada Un/ })).toHaveAttribute("href", "/deputes/PA1?legislature=17");
        expect(screen.getByText("Dossier législatif :")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Budget de l'État" })).toHaveAttribute("href", "/amendements?dossier=D1&legislature=17");
        expect(screen.getByRole("link", { name: /site de l'Assemblée/ })).toHaveAttribute("href", "https://exemple.fr/AM1");
        expect(screen.getByText("Article 2, alinéa 3")).toBeInTheDocument();
        expect(screen.queryByText("Exposé sommaire")).not.toBeInTheDocument();
    });

    it("montre chaque cosignataire et mène à sa fiche", () => {
        render(<AmendementArticle amendement={{ ...amendement, cosignataires: [{ uid: "PA2", nom: "Bob Deux", photo: null, groupeCode: "SOC" }] }} />);
        expect(screen.getByRole("heading", { name: "1 cosignataire" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Bob Deux.*Socialistes/ })).toHaveAttribute("href", "/deputes/PA2?legislature=17");
    });

    it("dit sa législature, et ouvre les fiches sur elle", () => {
        const { rerender } = render(<AmendementArticle amendement={amendement} />);
        expect(screen.getByText("En séance publique · 17e législature")).toBeInTheDocument();
        rerender(<AmendementArticle amendement={{ ...amendement, legislature: 16 }} />);
        expect(screen.getByText("En séance publique · 16e législature (terminée)")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Ada Un/ })).toHaveAttribute("href", "/deputes/PA1?legislature=16");
    });

    it("explique un amendement irrecevable dont le texte n'est pas publié", () => {
        render(<AmendementArticle amendement={{
            ...amendement, dispositifHtml: null, issue: { code: "irrecevable", libelle: "Irrecevable" },
            motifIrrecevabilite: { libelle: "Crée une dépense publique", explication: "Article 40." },
        }} />);
        expect(screen.getByText("Article 40.")).toBeInTheDocument();
        expect(screen.getByText(/ne publie pas le texte/)).toBeInTheDocument();
    });

    it("relie le vote, les sous-amendements et les identiques", () => {
        render(<AmendementArticle amendement={{
            ...amendement, sousAmendements: [lie("S1", "20")], identiques: [lie("I1", "13"), lie("I2", "14")],
            scrutins: [{ uid: "V1", numero: "7", titre: null, date: null, isAdopte: false, pour: 46, contre: 88, abstentions: 0, surIdentique: true }],
        }} />);
        expect(screen.getByRole("link", { name: /46 pour, 88 contre/ })).toHaveAttribute("href", "/scrutins/V1");
        expect(screen.getByText(/Voté en une fois/)).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "1 sous-amendement" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "2 amendements identiques" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /n° 13/ })).toHaveAttribute("href", "/amendements/I1");
    });
});

it("la carte mène à la page de l'amendement", () => {
    const item: AmendementListItemDTO = { ...amendement, estSousAmendement: true, aCredits: true, extrait: "Un motif." };
    render(<AmendementCard amendement={item} />);
    expect(screen.getByRole("link", { name: /Sous-amendement n° 12 · Article 2/ })).toHaveAttribute("href", "/amendements/AM1");
    expect(screen.getByText(/crédits du budget/)).toBeInTheDocument();
});

it("écrit le signe des crédits", () => {
    const plain = (amount: number) => formatCredits(amount).replace(/\s/g, " ");
    expect(plain(1500000)).toBe("+1 500 000 €");
    expect(plain(-500)).toBe("−500 €");
    expect(plain(0)).toBe("0 €");
});
