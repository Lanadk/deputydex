"use client"

import { useId, useState } from "react";
import { ArenaBadgeCaseItem, ArenaBadgeCaseLib } from "@/app/(ui)/component-library/organisms/arena-badge-case/arena-badge-case-lib";
import { DEPUTY_ACHIEVEMENTS_PROPOSAL } from "@/app/(ui)/component-library/molecules/arena-badge-labeled/arena-badge-labeled-lib.constants";
import { ScoreCardLib } from "@/app/(ui)/component-library/molecules/cards/score-card/score-card-lib";
import { ScoreBreakdownCardLib } from "@/app/(ui)/component-library/molecules/cards/score-breakdown-card/score-breakdown-card-lib";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";

/** Démo : succès d'un député fictif, avec la date des badges obtenus. */
const EARNED_ON: Partial<Record<string, string>> = {
    hemicycle: '3 octobre 2024',
    eclair: '12 mars 2025',
    feuille: '28 janvier 2025',
    octogone: '18 juillet 2024',
    cristal: '9 juin 2025',
    micro: '2 avril 2025',
};

const DEMO_BADGES: ArenaBadgeCaseItem[] = DEPUTY_ACHIEVEMENTS_PROPOSAL.map(({ variant, label, rule }) => ({
    id: variant,
    variant,
    label,
    description: rule,
    earnedOn: EARNED_ON[variant],
    locked: !EARNED_ON[variant],
}));

export const ARENA_BADGE_CASE_CODE = `<ArenaBadgeCaseLib
    title="Badges"
    badges={[
        { id: "tribun", variant: "micro", label: "Tribun", description: "…", earnedOn: "2 avril 2025" },
        { id: "noctambule", variant: "lune", label: "Noctambule", description: "…", locked: true },
    ]}
/>`;

export const ARENA_BADGE_CASE_LABELS_CODE = `<ArenaBadgeCaseLib badges={badges} badgeSize={80} showLabels />`;

export const ARENA_BADGE_CASE_NARROW_CODE = `<div className="max-w-xs">
    <ArenaBadgeCaseLib badges={badges} badgeSize={48} />
</div>`;

export const ARENA_BADGE_CASE_EMPTY_CODE = `<ArenaBadgeCaseLib badges={[]} />`;

export const ARENA_BADGE_CASE_FULL_CODE = `<ArenaBadgeCaseLib
    title="Arène du député"
    badges={badges}
    badgeSize={80}
    showLabels
    score={<ScoreCardLib bare title="Score" score={60} verdict="Actif" caption="Mieux que 64 % des députés" />}
    details={<ScoreBreakdownCardLib bare title="Détail du score" items={composantes} />}
/>`;

const DEMO_COMPOSANTES = [
    { label: "Présence", description: "Jours présents sur jours attendus", poids: 30, score: 72 },
    { label: "Participation aux votes", poids: 25, score: 58 },
    { label: "Amendements", poids: 25, score: 64 },
    { label: "Interventions en séance", poids: 10, score: 41 },
    { label: "Textes et rapports", poids: 10, score: 35 },
];

export const ARENA_BADGE_CASE_COMING_SOON_CODE = `<ArenaBadgeCaseLib
    …
    comingSoon={{ blur: 3 }}                         // les trois zones, flou léger
    // comingSoon={{ zones: ["score", "details"] }}  // seulement certaines zones
    // comingSoon={{ label: "Calcul en préparation", blur: 8 }}
/>`;

export const ARENA_BADGE_CASE_CENTRE_CODE = `<ArenaBadgeCaseLib
    title="Centre du groupe"
    tone="centre"                                    // toit bleu clair (fiche groupe) ; défaut : "arene", rouge
    badges={badges}
    score={…}
    details={…}
/>`;

export const ARENA_BADGE_CASE_PAGE_CODE = `<ArenaBadgeCaseLib
    title="Jeanne Dupont"
    showProgress={false}
    frame={{ roofColor: "var(--chart-1)", emblem: "inline", studs: false, roof: <h1>Jeanne Dupont</h1> }}
    badges={badges}
    badgeSize={44}
    score={…}                                        // sur deux rangées, à gauche
    highlights={<div className="grid grid-cols-4 …">{kpis}</div>}  // au-dessus des badges
    details={…}                                      // dessous, toute la largeur
/>`;

export const ARENA_BADGE_CASE_SCORE_DETAILS_CODE = `const [ouvert, setOuvert] = useState(false);
const detailsId = useId();

<ArenaBadgeCaseLib
    …
    score={
        <ScoreCardLib
            …
            onToggleDetails={() => setOuvert((o) => !o)}  // bouton rond en haut à droite
            detailsOpen={ouvert}
            detailsId={detailsId}
        />
    }
    highlights={kpis}
    scoreDetailsId={detailsId}
    scoreDetailsTitle="Classement par thème"
    // large : la carte de score s'étend vers la droite, sur les chiffres clés et les badges ; étroit : dessous
    scoreDetails={ouvert ? <ScoreBreakdownCardLib bare compact items={classements} /> : undefined}
/>`;

const DEMO_CLASSEMENTS = [
    { label: "Votes solennels", poids: 20, score: 81, valeur: "94 %", rang: "110e sur 577" },
    { label: "Scrutins ordinaires", poids: 15, score: 58, valeur: "21 %", rang: "243e sur 577" },
    { label: "Travail en commission", poids: 15, score: 73, valeur: "78 %", rang: "157e sur 577" },
    { label: "Interventions en séance", poids: 10, score: 46, valeur: "6,2 par mois", rang: "312e sur 577" },
    { label: "Questions au Gouvernement", poids: 10, score: 62, valeur: "4,1 par mois", rang: "220e sur 577" },
    { label: "Amendements déposés", poids: 10, score: 69, valeur: "18,5 par mois", rang: "180e sur 577" },
    { label: "Amendements adoptés", poids: 10, score: 55, valeur: "0,8 par mois", rang: "261e sur 577" },
    { label: "Rapports", poids: 10, score: null },
];

function DemoScoreDetails() {
    const [ouvert, setOuvert] = useState(true);
    const detailsId = useId();
    return (
        <ArenaBadgeCaseLib
            title="Jeanne Dupont"
            showProgress={false}
            frame={{ roofColor: "var(--chart-1)", emblem: "inline", studs: false, roof: <h1 className="m-0 text-2xl font-extrabold" style={{ color: "var(--arena-roof-title)" }}>Jeanne Dupont</h1> }}
            badges={DEMO_BADGES}
            badgeSize={44}
            score={
                <ScoreCardLib
                    bare
                    title="Score"
                    score={68}
                    verdict="Actif"
                    caption="Mieux que 68 % des députés de la législature"
                    onToggleDetails={() => setOuvert((o) => !o)}
                    detailsOpen={ouvert}
                    detailsId={detailsId}
                />
            }
            highlights={DEMO_KPIS}
            scoreDetailsId={detailsId}
            scoreDetailsTitle="Classement par thème"
            scoreDetails={ouvert ? <ScoreBreakdownCardLib bare compact items={DEMO_CLASSEMENTS} footer="Sur 100 : la part des députés qu'il fait mieux que." /> : undefined}
        />
    );
}

const DEMO_KPIS = (
    <div className="grid h-full grid-cols-2 sm:grid-cols-4 gap-3 items-stretch">
        <KpiCardLib size="sm" kpiValue="17e" kpiLabel="législature" />
        <KpiCardLib size="sm" kpiValue="Professeur" kpiLabel="profession" />
        <KpiCardLib size="sm" kpiValue="Enseignement" kpiLabel="catégorie" />
        <KpiCardLib size="sm" kpiValue="Prof. intermédiaires" kpiLabel="famille CSP" />
    </div>
);

export const getArenaBadgeCaseSections = () => [
    {
        title: "Page entière : toit sur mesure, chiffres clés (`highlights`) au-dessus des badges, score sur deux rangées",
        code: ARENA_BADGE_CASE_PAGE_CODE,
        component: (
            <ArenaBadgeCaseLib
                title="Jeanne Dupont"
                showProgress={false}
                frame={{ roofColor: "var(--chart-1)", emblem: "inline", studs: false, roof: <h1 className="m-0 text-2xl font-extrabold" style={{ color: "var(--arena-roof-title)" }}>Jeanne Dupont</h1> }}
                badges={DEMO_BADGES}
                badgeSize={44}
                score={<ScoreCardLib bare title="Score" score={60} verdict="Actif" caption="Mieux que 64 % des députés de la législature" />}
                highlights={DEMO_KPIS}
                details={<ScoreBreakdownCardLib bare title="Détail du score" items={DEMO_COMPOSANTES} />}
            />
        ),
    },
    {
        title: "Détail du score (`scoreDetails`) : le bouton rond l'ouvre à la place des chiffres clés et des badges (sous le score en étroit)",
        code: ARENA_BADGE_CASE_SCORE_DETAILS_CODE,
        component: <DemoScoreDetails />,
    },
    {
        title: "Carte d'arène : score, badges et détail du score",
        code: ARENA_BADGE_CASE_FULL_CODE,
        component: (
            <ArenaBadgeCaseLib
                title="Arène du député"
                badges={DEMO_BADGES}
                badgeSize={80}
                showLabels
                score={<ScoreCardLib bare title="Score" score={60} verdict="Actif" caption="Mieux que 64 % des députés de la législature" />}
                details={<ScoreBreakdownCardLib bare title="Détail du score" items={DEMO_COMPOSANTES} />}
            />
        ),
    },
    {
        title: "Ton « centre » (`tone=\"centre\"`) : toit bleu clair, pour la fiche groupe",
        code: ARENA_BADGE_CASE_CENTRE_CODE,
        component: (
            <ArenaBadgeCaseLib
                title="Centre du groupe"
                tone="centre"
                badges={DEMO_BADGES}
                badgeSize={80}
                showLabels
                score={<ScoreCardLib bare title="Score" score={60} verdict="Actif" caption="Mieux que 64 % des groupes de la législature" />}
                details={<ScoreBreakdownCardLib bare title="Détail du score" items={DEMO_COMPOSANTES} />}
            />
        ),
    },
    {
        title: "À venir : zones floutées (`comingSoon`, flou et zones réglables)",
        code: ARENA_BADGE_CASE_COMING_SOON_CODE,
        component: (
            <ArenaBadgeCaseLib
                title="Arène du député"
                badges={DEMO_BADGES}
                badgeSize={80}
                showLabels
                comingSoon={{ blur: 3 }}
                score={<ScoreCardLib bare title="Score" score={60} verdict="Actif" caption="Mieux que 64 % des députés de la législature" />}
                details={<ScoreBreakdownCardLib bare title="Détail du score" items={DEMO_COMPOSANTES} />}
            />
        ),
    },
    {
        title: "Étui d'un député : survoler chaque badge (ou Tab)",
        code: ARENA_BADGE_CASE_CODE,
        component: <ArenaBadgeCaseLib badges={DEMO_BADGES} />,
    },
    {
        title: "Avec le nom sous chaque badge",
        code: ARENA_BADGE_CASE_LABELS_CODE,
        component: <ArenaBadgeCaseLib badges={DEMO_BADGES} badgeSize={80} showLabels />,
    },
    {
        title: "Colonne étroite : la grille s'adapte à la largeur",
        code: ARENA_BADGE_CASE_NARROW_CODE,
        component: (
            <div className="max-w-xs">
                <ArenaBadgeCaseLib badges={DEMO_BADGES} badgeSize={48} />
            </div>
        ),
    },
    {
        title: "Sans badge",
        code: ARENA_BADGE_CASE_EMPTY_CODE,
        component: <ArenaBadgeCaseLib badges={[]} />,
    },
];
