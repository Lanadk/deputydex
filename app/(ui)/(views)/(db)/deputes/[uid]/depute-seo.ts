import type { Metadata } from "next";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { buildBreadcrumbJsonLd } from "@/app/_shared/seo/json-ld";
import { SITE_URL } from "@/app/_shared/seo/seo.config";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";

export function deputePath(uid: string): string {
    return `/deputes/${uid}`;
}

export function fullName(identity: DeputeIdentityDTO): string | null {
    const name = [identity.prenom, identity.nom].filter(Boolean).join(" ");
    return name || null;
}

export function isFeminine(identity: DeputeIdentityDTO): boolean {
    return identity.civilite?.toLowerCase().startsWith("mme") ?? false;
}

export function ordinalCirconscription(numCirco: string): string {
    return numCirco === "1" ? "1re" : `${numCirco}e`;
}

function circonscriptionLabel(identity: DeputeIdentityDTO): string | null {
    const lieu = identity.departement ?? identity.region;
    if (identity.numCirco && lieu) return `${ordinalCirconscription(identity.numCirco)} circonscription, ${lieu}`;
    return lieu;
}

/** Titre de la fiche : « Prénom Nom, député » — le nom en tête, c'est la requête visée. */
export function buildDeputeTitle(identity: DeputeIdentityDTO): string | null {
    const name = fullName(identity);
    if (!name) return null;
    return `${name}, ${isFeminine(identity) ? "députée" : "député"}`;
}

export function buildDeputeDescription(identity: DeputeIdentityDTO): string {
    const name = fullName(identity) ?? "Ce parlementaire";
    const role = isFeminine(identity) ? "députée" : "député";
    const parts = [`${name}, ${role} (${identity.legislature}e législature)`];
    if (identity.groupeLabel) parts.push(`groupe ${identity.groupeLabel}`);
    const circo = circonscriptionLabel(identity);
    if (circo) parts.push(circo);
    return `${parts.join(" · ")}. Votes, présence, amendements, score et déclarations HATVP, d'après les données publiques de l'Assemblée nationale.`;
}

export function buildDeputeMetadata(identity: DeputeIdentityDTO): Metadata {
    const title = buildDeputeTitle(identity);
    if (!title) return {};
    return buildPageMetadata({
        title,
        description: buildDeputeDescription(identity),
        path: deputePath(identity.uid),
        type: "profile",
    });
}

export function buildDeputeJsonLd(identity: DeputeIdentityDTO): Record<string, unknown> | null {
    const name = fullName(identity);
    if (!name) return null;
    const circo = circonscriptionLabel(identity);
    const sameAs = [identity.lienAN, identity.lienHatvp].filter((url): url is string => Boolean(url));
    return {
        "@context": "https://schema.org",
        "@type": "Person",
        "@id": `${SITE_URL}${deputePath(identity.uid)}#person`,
        name,
        ...(identity.prenom && { givenName: identity.prenom }),
        ...(identity.nom && { familyName: identity.nom }),
        jobTitle: isFeminine(identity) ? "Députée" : "Député",
        url: `${SITE_URL}${deputePath(identity.uid)}`,
        ...(identity.professionLibelle && { description: `Profession : ${identity.professionLibelle}` }),
        ...(identity.groupeLabel && { memberOf: { "@type": "Organization", name: identity.groupeLabel } }),
        ...(circo && { workLocation: { "@type": "Place", name: circo } }),
        worksFor: { "@type": "GovernmentOrganization", name: "Assemblée nationale" },
        ...(sameAs.length > 0 && { sameAs }),
    };
}

export function buildDeputeBreadcrumbJsonLd(identity: DeputeIdentityDTO): Record<string, unknown> {
    return buildBreadcrumbJsonLd([
        { name: "Accueil", path: "/" },
        { name: "Députés", path: "/deputes" },
        { name: fullName(identity) ?? identity.uid, path: deputePath(identity.uid) },
    ]);
}
