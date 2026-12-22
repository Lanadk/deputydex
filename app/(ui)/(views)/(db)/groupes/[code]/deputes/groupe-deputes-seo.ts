import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/app/_shared/seo/json-ld";
import { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";

export function groupeDeputesPath(code: string): string {
    return `/groupes/${code}/deputes`;
}

/** Titre de la page et titre visible : « Les 71 députés du groupe La France insoumise - NFP ». */
export function groupeDeputesTitle(label: string, total: number): string {
    return total === 1 ? `Le député du groupe ${label}` : `Les ${total} députés du groupe ${label}`;
}

export function groupeDeputesDescription(label: string, total: number, legislature: number | null): string {
    const sous = legislature ? ` (${legislature}e législature)` : "";
    const qui = total === 1 ? "Le député" : `Les ${total} députés`;
    return `${qui} du groupe ${label} à l'Assemblée nationale${sous} : accédez à la fiche de chaque député, avec ses votes, sa présence et ses amendements.`;
}

function nomComplet(depute: DeputeListItemDTO): string {
    return [depute.prenom, depute.nom].filter(Boolean).join(" ");
}

/** Chaque député de la liste pointe vers sa fiche. */
export function buildGroupeDeputesJsonLd(label: string, deputes: DeputeListItemDTO[]): Record<string, unknown> {
    return buildItemListJsonLd(
        `Députés du groupe ${label}`,
        deputes.map((depute) => ({ name: nomComplet(depute), path: `/deputes/${depute.uid}` }))
    );
}

export function buildGroupeDeputesBreadcrumbJsonLd(code: string, label: string): Record<string, unknown> {
    return buildBreadcrumbJsonLd([
        { name: "Accueil", path: "/" },
        { name: "Groupes", path: "/groupes" },
        { name: label, path: `/groupes/${code}` },
        { name: "Députés", path: groupeDeputesPath(code) },
    ]);
}
