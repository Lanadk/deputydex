import { buildBreadcrumbJsonLd } from "@/app/_shared/seo/json-ld";
import { SITE_URL } from "@/app/_shared/seo/seo.config";
import { GroupeInfosDTO } from "@/app/domains/groupes/dto/groupe-infos.dto";

export function groupePath(code: string): string {
    return `/groupes/${code}`;
}

export function buildGroupeDescription(infos: GroupeInfosDTO): string {
    const { groupeLabel, groupeCountMembers, groupePresidentFullName } = infos;
    return `Découvrez le groupe parlementaire ${groupeLabel} à l'Assemblée nationale : ${groupeCountMembers} membres, présidé par ${groupePresidentFullName}.`;
}

/** Groupe parlementaire : `Organization` rattachée à l'Assemblée nationale. */
export function buildGroupeJsonLd(infos: GroupeInfosDTO): Record<string, unknown> {
    const url = `${SITE_URL}${groupePath(infos.groupeCode)}`;
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${url}#organization`,
        name: infos.groupeLabel,
        alternateName: infos.groupeCode,
        url,
        description: buildGroupeDescription(infos),
        parentOrganization: { "@type": "GovernmentOrganization", name: "Assemblée nationale" },
        ...(infos.groupeYearOfCreation && { foundingDate: infos.groupeYearOfCreation }),
        ...(infos.groupePresidentFullName && {
            leader: { "@type": "Person", name: infos.groupePresidentFullName },
        }),
        ...(infos.groupeWebSite && { sameAs: [infos.groupeWebSite] }),
    };
}

export function buildGroupeBreadcrumbJsonLd(infos: GroupeInfosDTO): Record<string, unknown> {
    return buildBreadcrumbJsonLd([
        { name: "Accueil", path: "/" },
        { name: "Groupes", path: "/groupes" },
        { name: infos.groupeLabel, path: groupePath(infos.groupeCode) },
    ]);
}
