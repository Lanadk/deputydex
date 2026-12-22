import { fullName, isFeminine, ordinalCirconscription } from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-seo";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { DeputeAmendementStatsDTO } from "@/app/domains/deputes/dto/depute-amendement-stats.dto";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";
import { DeputeScoreDTO } from "@/app/domains/deputes/dto/depute-score.dto";
import { DeputeVoteStatsDTO } from "@/app/domains/deputes/dto/depute-vote-stats.dto";

/** Ce qui a pu être lu pour la fiche : une donnée absente (ou en échec) n'empêche pas le reste du résumé. */
export type DeputeResumeData = {
    voteStats: DeputeVoteStatsDTO | null;
    amendementStats: DeputeAmendementStatsDTO | null;
    score: DeputeScoreDTO | null;
};

const entier = (n: number) => formatNombreFr(n, { max: 0 });
const pluriel = (n: number, mot: string) => `${entier(n)} ${mot}${n > 1 ? "s" : ""}`;

function identitePhrase(identity: DeputeIdentityDTO, name: string): string {
    const role = isFeminine(identity) ? "députée" : "député";
    const groupe = identity.groupeLabel ? ` du groupe ${identity.groupeLabel}` : "";
    const lieu = identity.departement ?? identity.region;
    const circo = lieu
        ? ` Circonscription : ${lieu}${identity.numCirco ? ` (${ordinalCirconscription(identity.numCirco)})` : ""}.`
        : "";
    return `${name} est ${role}${groupe} à l'Assemblée nationale (${identity.legislature}e législature).${circo}`;
}

function votesPhrases(stats: DeputeVoteStatsDTO, name: string, legislature: number): string[] {
    const phrases: string[] = [];
    if (stats.tauxParticipation !== null) {
        const sur = stats.scrutinsVotables !== null ? `, sur ${pluriel(stats.scrutinsVotables, "scrutin")} votables` : "";
        phrases.push(
            `${name} a participé à ${formatNombreFr(stats.tauxParticipation, { max: 1 })} % des scrutins de la ${legislature}e législature${sur}.`
        );
    }
    if (stats.totalVotes > 0) {
        phrases.push(
            `Ses votes : ${pluriel(stats.totalPour, "vote")} pour, ${pluriel(stats.totalContre, "vote")} contre, ${pluriel(stats.totalAbstentions, "abstention")}.`
        );
    }
    if (stats.tauxFidelite !== null) {
        const n = stats.rebelVotesCount;
        const rebelles = n > 0 ? `, ${entier(n)} ${n > 1 ? "votes rebelles" : "vote rebelle"}` : "";
        phrases.push(`Fidélité au groupe : ${stats.tauxFidelite} %${rebelles}.`);
    }
    return phrases;
}

function amendementsPhrase(stats: DeputeAmendementStatsDTO, name: string): string | null {
    if (stats.totalDepose === 0) return null;
    return `${name} a déposé ${pluriel(stats.totalDepose, "amendement")}, dont ${entier(stats.totalAdopte)} adopté${stats.totalAdopte > 1 ? "s" : ""} (${stats.tauxAdoption} %).`;
}

function scorePhrase(score: DeputeScoreDTO): string | null {
    if (score.score === null || score.rang === null || score.effectif === null) return null;
    return `Score d'activité : ${Math.round(score.score)} sur 100, ${score.rang}${score.rang === 1 ? "er" : "e"} sur ${entier(score.effectif)} députés classés.`;
}

/**
 * Résumé factuel de la fiche, en phrases : le contenu que Google lit dans le HTML, alors que les
 * sections de la fiche se chargent côté client. Uniquement des chiffres déjà affichés sur la fiche,
 * dans ses mots (« fidélité au groupe », « votes rebelles »).
 */
export function buildDeputeResume(identity: DeputeIdentityDTO, data: DeputeResumeData): string[] {
    const name = fullName(identity);
    if (!name) return [];
    return [
        identitePhrase(identity, name),
        ...(data.voteStats ? votesPhrases(data.voteStats, name, identity.legislature) : []),
        data.amendementStats ? amendementsPhrase(data.amendementStats, name) : null,
        data.score ? scorePhrase(data.score) : null,
    ].filter((phrase): phrase is string => phrase !== null);
}
