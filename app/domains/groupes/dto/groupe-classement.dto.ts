import { ScoreClassementDTO } from "@/app/domains/deputes/dto/score-classement.dto";

export interface GroupeClassementLigneDTO {
    code: string;
    label: string;
    /** Médiane des scores de ses membres classés ; null sans membre classé. */
    score: number | null;
    /** null : groupe de moins de 15 membres, ou sans score. */
    rang: number | null;
    /** Médiane des valeurs de ses membres classés ; null sur le score global. */
    valeur: number | null;
    /** Membres classés. */
    nbDeputes: number | null;
}

export type GroupesClassementDTO = ScoreClassementDTO<GroupeClassementLigneDTO>;
