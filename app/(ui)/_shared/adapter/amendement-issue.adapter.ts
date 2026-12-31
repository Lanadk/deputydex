import type { AmendementIssueDTO } from "@/app/contracts/api.types";

/** Couleur de l'issue d'un amendement. Ce qui n'a pas été mis aux voix reste neutre. */
export function amendementIssueColor(issue: AmendementIssueDTO["code"]): string {
    switch (issue) {
        case "adopte": return "var(--ui-success)";
        case "rejete": return "var(--ui-danger)";
        case "en_cours": return "var(--ui-warning)";
        case "tombe":
        case "non_soutenu":
        case "retire":
        case "irrecevable":
        case "sans_issue_connue": return "var(--vote-non-votant)";
    }
}
