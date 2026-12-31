import type { BarTableColumn, BarTableRow } from "lana-ui";
import type { DossierDetailDTO } from "@/app/contracts/api.types";
import { dossierOngletHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { compter } from "@/app/_shared/utils/compter";
import { formatJourLongFr } from "@/app/_shared/utils/date";

type Instance = "commission" | "seance";
type Travail = { etape: string; instance: Instance; date: string; deposes: number; adoptes: number; paroles: number; votes: number };

const INSTANCES: Record<Instance, string> = { commission: "En commission", seance: "Dans l'hémicycle" };

export const buildTravailColumns = (uid: string): BarTableColumn[] => [
    { id: "amendements", label: "Amendements déposés", totalHref: dossierOngletHref(uid, "amendements") },
    { id: "paroles", label: "Prises de parole", totalHref: dossierOngletHref(uid, "debats") },
    { id: "votes", label: "Scrutins publics", totalHref: dossierOngletHref(uid, "scrutins") },
];

/** Ce que les députés ont fait à chaque lecture, en commission puis dans l'hémicycle. */
export function buildTravail({ uid, evenements, enDeuxChambres }: Pick<DossierDetailDTO, "uid" | "evenements" | "enDeuxChambres">): BarTableRow[] {
    const byStep = new Map<string, Travail>();
    for (const { etape, date, amendements, debats, scrutin, autresScrutins } of evenements) {
        const stepOf = (instance: Instance): Travail => {
            const key = `${etape}|${instance}`;
            const step = byStep.get(key) ?? { etape, instance, date, deposes: 0, adoptes: 0, paroles: 0, votes: 0 };
            byStep.set(key, step);
            return step;
        };
        for (const { instance, deposes, adoptes } of amendements) {
            const step = stepOf(instance);
            step.deposes += deposes;
            step.adoptes += adoptes;
        }
        const votes = autresScrutins + (scrutin ? 1 : 0);
        if (debats.length === 0 && votes === 0) continue;
        const seance = stepOf("seance");
        seance.paroles += debats.reduce((sum, debat) => sum + debat.prisesDeParole, 0);
        seance.votes += votes;
    }
    const steps = [...byStep.values()];
    // Les listes ne se filtrent pas par lecture : le lien n'est posé que si la liste montre exactement ce que le chiffre compte.
    const isOnly = (matches: (step: Travail) => boolean) => steps.filter(matches).length === 1;
    return steps.map(({ etape, instance, date, deposes, adoptes, paroles, votes }) => {
        const jour = `à partir du ${formatJourLongFr(date)}`;
        return {
            id: `${etape}|${instance}`,
            // Un seul passage à l'Assemblée : nommer la lecture n'apprendrait rien.
            label: enDeuxChambres ? etape.replace(/ AN$/, "") : INSTANCES[instance],
            detail: enDeuxChambres ? `${INSTANCES[instance]}, ${jour}` : jour.charAt(0).toUpperCase() + jour.slice(1),
            values: {
                amendements: deposes > 0 ? { value: deposes, note: adoptes > 0 ? `dont ${compter(adoptes, "adopté")}` : "aucun adopté", href: isOnly((step) => step.instance === instance && step.deposes > 0) ? dossierOngletHref(uid, "amendements", { instance }) : undefined } : undefined,
                paroles: paroles > 0 ? { value: paroles, href: isOnly((step) => step.paroles > 0) ? dossierOngletHref(uid, "debats") : undefined } : undefined,
                votes: votes > 0 ? { value: votes, href: isOnly((step) => step.votes > 0) ? dossierOngletHref(uid, "scrutins") : undefined } : undefined,
            },
        };
    });
}
