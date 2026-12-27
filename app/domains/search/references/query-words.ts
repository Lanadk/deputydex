/*
 * Les mots de liaison : ils font la tournure d'une phrase, pas son sujet. Ils ne
 * sont retirés que d'une phrase comprise comme une demande.
 */
const list = (words: string) => words.trim().split(/\s+/);

export const ARTICLES = new Set(list("de du des le la les l d un une au aux"));
export const GROUP_CUES = new Set(list("groupe groupes parti depute deputes deputee deputees elu elus elue elues"));
export const NAME_CUES = new Set(list("depute deputee m mme monsieur madame par"));
/** Devant « EPR », ils disent qu'on parle du réacteur. */
export const REACTOR_CUES = new Set(list("un une l les des d deux nouveau nouveaux premier futur futurs reacteur reacteurs"));
/** Devant un sigle ou un nom, ils disent qu'on parle de ceux qui agissent. */
export const ACTION_CUES = new Set(
    list("amendements votes vote scrutins questions interventions propositions position positions discours dit"),
);
export const QUESTION_STARTS = new Set(list("quel quels quelle quelles qui que qu est lequel laquelle lesquels"));
export const DEPUTY_WORDS = new Set(
    list("depute deputes deputee deputees elu elus elue elues parlementaire parlementaires"),
);

export const FILLERS = new Set([
    ...ARTICLES,
    ...GROUP_CUES,
    ...NAME_CUES,
    ...QUESTION_STARTS,
    ...DEPUTY_WORDS,
    // Pronoms, auxiliaires, mots outils
    ...list(`quoi ce cet cette ces ceux celui celle ca cela sont sera seront est etait etaient ete etre a ont avait
        avaient aura auront avoir eu il ils elle elles t on y en nous vous moi me se s n ne pas je tu j c qu
        donc alors aussi deja encore toujours vraiment bien peu tres si ou et mais car ni comme lors
        sur sous dans avec sans pour par vers chez contre entre envers auprès aupres depuis pendant
        sujet propos concernant relatif relative relatifs relatives lie liee lies liees matiere question
        theme themes dossier cadre face niveau assemblee nationale france francais francaise`),
    // Demander, parler, travailler
    ...list(`questions pose posee posees poses poser posent interroge interroges interrogee interrogees interroger
        interrogent demande demandes demandee demander demandent alerte alertes alerter alertent
        interpelle interpelles interpellee interpeller interpellent saisi saisit saisir
        parle parles parlee parler parlent evoque evoques evoquee evoquer evoquent mentionne mentionnent
        aborde abordes abordee aborder abordent traite traites traiter traitent souleve soulevent soulever
        travaille travailles travailler travaillent agit agissent agir occupe occupent occuper
        intervenu intervenus intervient interviennent defend defendu defendent defendre soutient soutiennent
        porte portent porter interesse interesses interessent interesser preoccupe preoccupent
        mobilise mobilises mobilisee mobilisees mobiliser engage engages engagee engagees
        implique impliques impliquee impliquees actif actifs active actives specialiste specialistes
        depose deposee deposees deposes deposer deposent ecrit ecrits ecrite ecrites redige rediges
        propose proposent proposer signale signalent exprime expriment denonce denoncent critique critiquent
        reclame reclament souhaite souhaitent veut veulent compte comptent fait font faire dit disent`),
    // Voter
    ...list("vote votes voter votent votant"),
]);
