import { Armchair, ChartPie, Users, Vote } from "lucide-react";
import { card, chart, table } from "@/app/(ui)/(views)/(db)/scrutins/[uid]/registry";
import { PageSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import { defineSection } from "@/app/(ui)/component-library/template/sections/block-section/define-section";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { ScrutinSiegePosition } from "@/app/domains/scrutins/dto/scrutin-hemicycle.dto";
import { ScrutinDetailDTO } from "@/app/domains/scrutins/dto/scrutin-detail.dto";
import { HemicycleDataWrapper } from "@/app/(ui)/component-library/template/sections/block-section/hemicycle-config.types";
import { groupeTooltipTheme } from "@/app/(ui)/_shared/adapter/hemicycle.adapter";
import { hemicycleSeatColor, votePositionColor } from "@/app/(ui)/_shared/adapter/vote-position.adapter";

/** Params passés aux sections par la page (`scrutin-page-client.tsx`) : le scrutin déjà lu côté serveur, s'il l'a été. */
type ScrutinParams = { uid: string; scrutin: ScrutinDetailDTO | null };

const kpi = (label: string, value: number | null) => ({ data: { label, value: value ?? "—" } });

/** Ordre de la légende de l'hémicycle (non-votant affiché seulement s'il y en a). */
const HEMICYCLE_LEGENDE: { key: ScrutinSiegePosition; label: string }[] = [
    { key: "pour", label: "Pour" },
    { key: "contre", label: "Contre" },
    { key: "abstention", label: "Abstention" },
    { key: "non_votant", label: "Non-votant" },
    { key: "absent", label: "Absent" },
];

export const SCRUTIN_SECTIONS: PageSection[] = [
    // ── Hémicycle ───────────────────────────────────────────────────────────
    defineSection({
        id: "hemicycle",
        label: "Hémicycle",
        icon: Armchair,
        description: "Chaque député en mandat ce jour-là, à son siège dans l'hémicycle, coloré selon son vote. Survolez un siège pour voir le député, cliquez une couleur de la légende pour la mettre en avant.",
        cols: 4,
        lazy: true,
        fetch: async ({ uid }: ScrutinParams) => {
            const { sieges, groupes, totaux } = await scrutinsGateway.getScrutinHemicycle(uid);
            const data: HemicycleDataWrapper = {
                seats: sieges.map((s) => ({
                    id: s.deputeUid,
                    key: s.position,
                    color: hemicycleSeatColor(s.position) ?? "var(--vote-absent)",
                    label: s.nomComplet,
                    sublabel: [s.groupeCode ? groupes[s.groupeCode] ?? s.groupeCode : null, s.positionLabel].filter(Boolean).join(" · "),
                    href: `/deputes/${s.deputeUid}`,
                    image: s.photoUrl ?? undefined,
                    tooltipTheme: groupeTooltipTheme(s.groupeCode),
                })),
                legend: HEMICYCLE_LEGENDE
                    .filter(({ key }) => key !== "non_votant" || totaux.non_votant > 0)
                    .map(({ key, label }) => ({ key, label, color: hemicycleSeatColor(key) ?? "var(--vote-absent)", count: totaux[key] })),
                ariaLabel: `Hémicycle du scrutin : ${totaux.pour} pour, ${totaux.contre} contre, ${totaux.abstention} abstentions, ${totaux.absent} absents`,
            };
            return { "scrutin-hemicycle": data };
        },
        blocks: [
            {
                type: "hemicycle",
                colSpan: 4,
                config: {
                    id: "scrutin-hemicycle",
                    title: "Répartition des votes dans l'hémicycle",
                    subtitle: "Chaque député à son siège, coloré selon son vote",
                },
            },
        ],
    }),

    // ── Résultat ────────────────────────────────────────────────────────────
    defineSection({
        id: "resultat",
        label: "Résultat",
        icon: ChartPie,
        description: "Totaux du scrutin : votants, suffrages exprimés, majorité requise et répartition des voix",
        cols: 4,
        lazy: true,
        fetch: async ({ uid, scrutin }: ScrutinParams) => {
            // Scrutin déjà lu par la page serveur (voir page.tsx) ; sinon on le charge.
            const { totaux } = scrutin ?? await scrutinsGateway.getScrutin(uid);
            const pour = totaux.pour ?? 0;
            const contre = totaux.contre ?? 0;
            const abstentions = totaux.abstentions ?? 0;
            return {
                "kpi-scrutin-votants": kpi("votants", totaux.votants),
                "kpi-scrutin-exprimes": kpi("suffrages exprimés", totaux.exprimes),
                "kpi-scrutin-requis": kpi("majorité requise", totaux.requis),
                "kpi-scrutin-non-votants": kpi("non-votants", totaux.nonVotants),
                "kpi-scrutin-breakdown": {
                    data: {
                        title: "Voix",
                        maxValue: totaux.votants ?? pour + contre + abstentions,
                        items: [
                            { label: "Pour", value: pour, color: votePositionColor("pour") },
                            { label: "Contre", value: contre, color: votePositionColor("contre") },
                            { label: "Abstention", value: abstentions, color: votePositionColor("abstention") },
                        ],
                    },
                },
                "chart-scrutin-positions": {
                    data: [
                        { label: "Pour", value: pour },
                        { label: "Contre", value: contre },
                        { label: "Abstention", value: abstentions },
                    ],
                },
            };
        },
        blocks: [
            { type: "card", colSpan: 1, config: card("kpi-scrutin-votants") },
            { type: "card", colSpan: 1, config: card("kpi-scrutin-exprimes") },
            { type: "card", colSpan: 1, config: card("kpi-scrutin-requis") },
            { type: "card", colSpan: 1, config: card("kpi-scrutin-non-votants") },
            { type: "card", colSpan: 2, config: card("kpi-scrutin-breakdown") },
            { type: "chart", colSpan: 2, config: chart("chart-scrutin-positions") },
        ],
    }),

    // ── Votes par groupe ──────────────────────────────────────────────────
    defineSection({
        id: "groupes",
        label: "Votes par groupe",
        icon: Users,
        description: "Pour chaque groupe : décompte des votes de ses membres et position majoritaire",
        cols: 4,
        lazy: true,
        fetch: async ({ uid }: ScrutinParams) => {
            const groupes = await scrutinsGateway.getScrutinGroupes(uid);
            return { "scrutin-groupes-table": groupes };
        },
        blocks: [
            {
                type: "table",
                colSpan: 4,
                ...table("scrutin-groupes-table"),
            },
        ],
    }),

    // ── Votes des députés ──────────────────────────────────────────────────
    defineSection({
        id: "deputes",
        label: "Votes des députés",
        icon: Vote,
        description: "Vote de chaque député, filtrable par groupe et par position ; les votes rebelles sont signalés",
        cols: 4,
        lazy: true,
        fetch: async ({ uid }: ScrutinParams) => {
            const votes = await scrutinsGateway.getScrutinVotes(uid);
            return { "scrutin-votes-table": votes };
        },
        blocks: [
            {
                type: "table",
                colSpan: 4,
                ...table("scrutin-votes-table"),
            },
        ],
    }),
];
