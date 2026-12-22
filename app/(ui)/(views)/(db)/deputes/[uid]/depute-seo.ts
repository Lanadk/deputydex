import type { Metadata } from "next";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { buildBreadcrumbJsonLd } from "@/app/_shared/seo/json-ld";
import { SITE_URL } from "@/app/_shared/seo/seo.config";
import { PHOTO_DEPUTE } from "@/app/(ui)/_shared/image/photo-depute";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";

export function deputePath(uid: string): string {
    return `/deputes/${uid}`;
}

function fullName(identity: DeputeIdentityDTO): string | null {
    const name = [identity.prenom, identity.nom].filter(Boolean).join(" ");
    return name || null;
}

function isFeminine(identity: DeputeIdentityDTO): boolean {
    return identity.civilite?.toLowerCase().startsWith("mme") ?? false;
}

function ordinalCirconscription(numCirco: string): string {
    return numCirco === "1" ? "1re" : `${numCirco}e`;
}

/** Photo servie par le site (`/tribun/…`) ; une valeur qui n'en est pas une n'est pas annoncée comme image. */
function photoPath(identity: DeputeIdentityDTO): string | null {
    return identity.photoUrl?.startsWith("/") ? identity.photoUrl : null;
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

/** Au-delà, Google coupe la description dans les résultats. */
export const DESCRIPTION_MAX = 155;

/**
 * Description de la fiche, pensée pour le résultat Google : qui, quel groupe, quelle circonscription, puis ce
 * que l'on y trouve. On garde la version la plus complète qui tient dans `DESCRIPTION_MAX` ; le nom
 * et la promesse (« votes, présence… ») ne sautent jamais.
 */
export function buildDeputeDescription(identity: DeputeIdentityDTO): string {
    const name = fullName(identity) ?? "Ce parlementaire";
    const role = isFeminine(identity) ? "députée" : "député";
    const groupe = identity.groupeLabel ? ` du groupe ${identity.groupeLabel}` : "";
    const circo = circonscriptionLabel(identity);
    const lieu = circo ? ` (${circo})` : "";
    const promesse = "Votes, présence, amendements et score d'activité.";
    const candidats = [
        `${name}, ${role}${groupe}${lieu}. ${promesse}`,
        `${name}, ${role}${groupe}. ${promesse}`,
        `${name}, ${role}${lieu}. ${promesse}`,
        `${name}, ${role}. ${promesse}`,
    ];
    return candidats.find((c) => c.length <= DESCRIPTION_MAX) ?? candidats[candidats.length - 1]!;
}
export function buildDeputeMetadata(identity: DeputeIdentityDTO): Metadata {
    const title = buildDeputeTitle(identity);
    if (!title) return {};
    return buildPageMetadata({
        title,
        description: buildDeputeDescription(identity),
        path: deputePath(identity.uid),
        type: "profile",
        ...(photoPath(identity) && {
            image: { path: photoPath(identity)!, ...PHOTO_DEPUTE, alt: title },
        }),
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
        ...(photoPath(identity) && { image: `${SITE_URL}${photoPath(identity)}` }),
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
