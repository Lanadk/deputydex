"use client"

import { ArenaBadgeLib } from "@/app/(ui)/component-library/atoms/arena-badge/arena-badge-lib";
import { ArenaBadgeVariant } from "@/app/(ui)/component-library/atoms/arena-badge/arena-badge-lib.variants";
import { ArenaBadgeLabeledLib } from "@/app/(ui)/component-library/molecules/arena-badge-labeled/arena-badge-labeled-lib";

// Succès des députés, pour les démos de la lib. Les règles restent à valider
// et à calculer côté deputydex-data ; la fiche député en montre un aperçu
// fictif (deputes/[uid]/badges.ts).
export const DEPUTY_ACHIEVEMENTS_PROPOSAL: { variant: ArenaBadgeVariant; label: string; rule: string }[] = [
    { variant: 'hemicycle', label: "Pilier de l'hémicycle", rule: 'A participé à plus de 90 % des scrutins publics de la législature.' },
    { variant: 'eclair', label: 'Frondeur', rule: "A voté contre la position majoritaire de son groupe sur au moins 50 scrutins." },
    { variant: 'bouclier', label: 'Fidèle au groupe', rule: 'A suivi la position majoritaire de son groupe dans 99 % de ses votes.' },
    { variant: 'etoile', label: 'Voix décisive', rule: "A voté sur un scrutin tranché à moins de 5 voix d'écart, du côté du résultat." },
    { variant: 'feuille', label: 'Plume législative', rule: 'A déposé plus de 100 amendements.' },
    { variant: 'octogone', label: 'Vétéran', rule: 'A siégé dans au moins 3 législatures.' },
    { variant: 'engrenage', label: 'Rouage', rule: 'A contribué à 10 dossiers ou plus (auteur, rapporteur…).' },
    { variant: 'lune', label: 'Noctambule', rule: 'A voté lors de 20 scrutins tenus après minuit.' },
    { variant: 'cristal', label: 'Rapporteur', rule: "A été rapporteur d'un texte adopté définitivement." },
    { variant: 'micro', label: 'Tribun', rule: 'Parmi les 10 % de députés qui prennent le plus la parole en séance sur la législature.' },
    { variant: 'bulle', label: 'Interpellateur', rule: 'Parmi les 10 % de députés qui interrompent le plus les débats en séance sur la législature.' },
];

export const ARENA_BADGE_LABELED_CODE = `<ArenaBadgeLabeledLib variant="eclair" label="Frondeur" />
<ArenaBadgeLabeledLib variant="octogone" label="Vétéran" />`;

export const ARENA_BADGE_LABELED_LOCKED_CODE = `<ArenaBadgeLabeledLib variant="hemicycle" label="Pilier de l'hémicycle" />
<ArenaBadgeLabeledLib variant="lune" label="Noctambule" locked />`;

export const ARENA_BADGE_LABELED_RULES_CODE = `<li className="flex items-center gap-4">
    <ArenaBadgeLib variant="eclair" label="Frondeur" size={72} />
    <div><p>Frondeur</p><p>A voté contre la position majoritaire de son groupe…</p></div>
</li>`;

/** Badges de rang : obtenus par les 10 % de députés en tête de la législature. */
const RANK_ACHIEVEMENTS = DEPUTY_ACHIEVEMENTS_PROPOSAL.filter(({ variant }) => variant === 'micro' || variant === 'bulle');

const regle = (variant: ArenaBadgeVariant, label: string, rule: string, size: number) => (
    <li key={variant} className="flex items-center gap-4">
        <ArenaBadgeLib variant={variant} label={label} size={size} />
        <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>{label}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{rule}</p>
        </div>
    </li>
);

export const getArenaBadgeLabeledSections = () => [
    {
        title: "Succès des députés (proposition), le nom sous chaque badge",
        code: ARENA_BADGE_LABELED_CODE,
        component: (
            <div className="flex flex-wrap gap-6">
                {DEPUTY_ACHIEVEMENTS_PROPOSAL.map(({ variant, label }) => (
                    <ArenaBadgeLabeledLib key={variant} variant={variant} label={label} />
                ))}
            </div>
        ),
    },
    {
        title: "Obtenu / non obtenu",
        code: ARENA_BADGE_LABELED_LOCKED_CODE,
        component: (
            <div className="flex gap-6">
                <ArenaBadgeLabeledLib variant="hemicycle" label="Pilier de l'hémicycle" />
                <ArenaBadgeLabeledLib variant="lune" label="Noctambule" locked />
            </div>
        ),
    },
    {
        title: "Badge et sa règle à côté (composition libre)",
        code: ARENA_BADGE_LABELED_RULES_CODE,
        component: (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {DEPUTY_ACHIEVEMENTS_PROPOSAL.map(({ variant, label, rule }) => regle(variant, label, rule, 72))}
            </ul>
        ),
    },
    {
        title: "Badges de rang (10 % de tête de la législature)",
        code: ARENA_BADGE_LABELED_RULES_CODE,
        component: (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {RANK_ACHIEVEMENTS.map(({ variant, label, rule }) => regle(variant, label, rule, 96))}
            </ul>
        ),
    },
];
