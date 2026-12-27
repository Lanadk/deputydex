import type { DeputyEntity, GroupEntity } from "@/app/domains/search/entities/lexicon.entity";
import { normalizedWords } from "@/app/domains/search/mappers/query-tokens.mapper";
import { Fact, FACT_WORDS, FACTS } from "@/app/domains/search/references/query-facts";
import { ageOf } from "@/app/domains/search/use-cases/detect-authors.use-case";

const FRENCH_DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });

/** Le fait demandé sur cette personne, si la phrase ne parle de rien d'autre. */
function factOf(query: string, deputy: DeputyEntity): Fact | null {
    const name = new Set(normalizedWords(`${deputy.firstName} ${deputy.lastName}`));
    const asked = normalizedWords(query).filter((word) => !name.has(word));
    if (!asked.every((word) => FACT_WORDS.has(word))) return null;
    return FACTS.find(({ pattern }) => pattern.test(asked.join(" ")))?.fact ?? null;
}

function answer(fact: Fact, deputy: DeputyEntity, groups: GroupEntity[], now: Date): string | null {
    const name = `${deputy.firstName} ${deputy.lastName}`;
    const feminine = deputy.gender === "F";
    switch (fact) {
        case "age": {
            if (!deputy.birthDate) return null;
            const born = FRENCH_DATE.format(new Date(`${deputy.birthDate}T00:00:00Z`));
            return `${name} a ${ageOf(deputy.birthDate, now)} ans (${feminine ? "née" : "né"} le ${born}).`;
        }
        case "group": {
            const code = deputy.currentGroup;
            if (!code) return null;
            const label = groups.find((group) => group.codes.includes(code))?.label ?? code;
            // « Dernier groupe » reste vrai pour qui n'est plus en mandat.
            return `Dernier groupe de ${name} : ${label}.`;
        }
        case "department":
            return deputy.departments.length > 0
                ? `${name} a été ${feminine ? "élue" : "élu"} dans : ${deputy.departments.join(", ")}.`
                : null;
        case "job":
            return deputy.jobs[0] ? `Profession déclarée par ${name} : ${deputy.jobs[0]}.` : null;
    }
}

/** « quel âge a… », « de quel groupe est… » : la réponse en une phrase, sinon `null`. */
export function answerFactUseCase(
    query: string,
    deputy: DeputyEntity,
    groups: GroupEntity[],
    now: Date,
): string | null {
    const fact = factOf(query, deputy);
    return fact ? answer(fact, deputy, groups, now) : null;
}
