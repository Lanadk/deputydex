import { Landmark, LucideIcon, Megaphone, MessageSquareText, Mic } from "lucide-react";
import type { TypeQuestion } from "@/app/domains/questions/question-type";

export type DebatsVue = {
    slug: string;
    titre: string;
    /** Phrase de la tuile et sous-titre de la page. */
    resume: string;
    /** « Comment ça marche », en tête de page. */
    explications: string[];
    icon: LucideIcon;
    couleur: string;
    /** null : les débats en séance. */
    type: TypeQuestion | null;
};

export const DEBATS_VUES: DebatsVue[] = [
    {
        slug: "seances",
        titre: "Débats en séance",
        resume: "Ce que les députés et les ministres disent dans l'hémicycle, texte par texte.",
        explications: [
            "En séance publique, l'Assemblée examine les projets et propositions de loi, article par article, et débat de sujets d'actualité.",
            "Tout y est retranscrit dans un compte rendu officiel. Chaque carte réunit les prises de parole d'un même sujet au cours d'une séance.",
            "Les interruptions et les interventions de la présidence de séance ne sont pas reprises ici.",
        ],
        icon: Mic,
        couleur: "var(--chart-1)",
        type: null,
    },
    {
        slug: "questions-au-gouvernement",
        titre: "Questions au Gouvernement",
        resume: "Les questions posées de vive voix aux ministres, qui répondent aussitôt.",
        explications: [
            "Lors de séances prévues pour cela, un député interroge le Gouvernement et un ministre lui répond immédiatement.",
            "Ce sont les échanges les plus suivis, souvent sur l'actualité du moment.",
        ],
        icon: Megaphone,
        couleur: "var(--chart-2)",
        type: "QG",
    },
    {
        slug: "questions-ecrites",
        titre: "Questions écrites",
        resume: "Les questions envoyées par écrit à un ministre, avec sa réponse quand elle existe.",
        explications: [
            "Un député adresse par écrit une question précise à un ministre, souvent à partir d'une situation rencontrée dans sa circonscription.",
            "La question et la réponse sont publiées au Journal officiel. Le ministre doit en principe répondre sous deux mois ; beaucoup de questions attendent plus longtemps, ou restent sans réponse.",
        ],
        icon: MessageSquareText,
        couleur: "var(--chart-3)",
        type: "QE",
    },
    {
        slug: "questions-orales",
        titre: "Questions orales sans débat",
        resume: "Des questions posées en séance sur un dossier précis, souvent local.",
        explications: [
            "Un député expose sa question en séance et un ministre lui répond, sans que les autres députés prennent part à l'échange.",
            "Elles portent souvent sur un dossier de la circonscription.",
        ],
        icon: Landmark,
        couleur: "var(--chart-4)",
        type: "QOSD",
    },
];

export function getDebatsVue(slug: string): DebatsVue | undefined {
    return DEBATS_VUES.find((vue) => vue.slug === slug);
}
