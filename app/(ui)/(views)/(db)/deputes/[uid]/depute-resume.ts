import { fullName, isFeminine, ordinalCirconscription } from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-seo";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { DeputeAmendementStatsDTO } from "@/app/domains/deputes/dto/depute-amendement-stats.dto";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";
import { DeputeVoteStatsDTO } from "@/app/domains/deputes/dto/depute-vote-stats.dto";

/** Ce qui a pu être lu pour la fiche : une donnée absente (ou en échec) n'empêche pas le reste du résumé. */
export type DeputeResumeData = {
    voteStats: DeputeVoteStatsDTO | null;
    amendementStats: DeputeAmendementStatsDTO | null;
};

const entier = (n: number) => formatNombreFr(n, { max: 0 });
const pluriel = (n: number, mot: string) => `${entier(n)} ${mot}${n > 1 ? "s" : ""}`;

type Pronoms = { sujet: string; role: string; elu: string };

function pronoms(identity: DeputeIdentityDTO): Pronoms {
    return isFeminine(identity)
        ? { sujet: "Elle", role: "députée", elu: "élue" }
        : { sujet: "Il", role: "député", elu: "élu" };
}

function identiteParagraphe(identity: DeputeIdentityDTO, name: string, p: Pronoms): string {
    const groupe = identity.groupeLabel ? ` au sein du groupe ${identity.groupeLabel}` : "";
    const debut = `${name} est ${p.role} à l'Assemblée nationale${groupe}, pour la ${identity.legislature}e législature.`;

    const lieu = identity.departement ?? identity.region;
    if (!lieu) return debut;
    const circo = identity.numCirco
        ? `dans la ${ordinalCirconscription(identity.numCirco)} circonscription (${lieu})`
        : `en ${lieu}`;
    return `${debut} ${p.sujet} a été ${p.elu} ${circo}.`;
}

function votesParagraphe(stats: DeputeVoteStatsDTO, name: string, p: Pronoms, legislature: number): string | null {
    const phrases: string[] = [];
    if (stats.tauxParticipation !== null) {
        const sur = stats.scrutinsVotables !== null ? `, sur ${pluriel(stats.scrutinsVotables, "scrutin")} au total` : "";
        phrases.push(
            `Sous la ${legislature}e législature, ${name} a participé à ${formatNombreFr(stats.tauxParticipation, { max: 1 })} % des scrutins où ${p.sujet.toLowerCase()} pouvait voter${sur}.`
        );
    }
    if (stats.totalVotes > 0) {
        phrases.push(
            `${p.sujet} compte ${pluriel(stats.totalPour, "vote")} pour, ${pluriel(stats.totalContre, "vote")} contre et ${pluriel(stats.totalAbstentions, "abstention")}.`
        );
    }
    if (stats.tauxFidelite !== null) {
        const n = stats.rebelVotesCount;
        const rebelles = n > 0 ? `, avec ${n > 1 ? `${entier(n)} votes rebelles` : "un vote rebelle"}` : "";
        phrases.push(`Sa fidélité au groupe atteint ${stats.tauxFidelite} %${rebelles}.`);
    }
    return phrases.length > 0 ? phrases.join(" ") : null;
}

function amendementsParagraphe(stats: DeputeAmendementStatsDTO, p: Pronoms): string | null {
    if (stats.totalDepose === 0) return null;
    const adoptes = stats.totalAdopte;
    const adoption =
        adoptes === 0
            ? "aucun n'a été adopté"
            : `${adoptes > 1 ? `${entier(adoptes)} ont été adoptés` : "un a été adopté"} (${stats.tauxAdoption} %)`;
    return `${p.sujet} a déposé ${pluriel(stats.totalDepose, "amendement")} : ${adoption}.`;
}

/**
 * Résumé de la fiche en paragraphes rédigés : le contenu que Google lit dans le HTML, alors que les
 * sections de la fiche se chargent côté client. Uniquement des chiffres déjà affichés sur la fiche,
 * dans ses mots (« fidélité au groupe », « votes rebelles »).
 */
export function buildDeputeResume(identity: DeputeIdentityDTO, data: DeputeResumeData): string[] {
    const name = fullName(identity);
    if (!name) return [];
    const p = pronoms(identity);
    return [
        identiteParagraphe(identity, name, p),
        data.voteStats ? votesParagraphe(data.voteStats, name, p, identity.legislature) : null,
        data.amendementStats ? amendementsParagraphe(data.amendementStats, p) : null,
    ].filter((paragraphe): paragraphe is string => paragraphe !== null);
}
