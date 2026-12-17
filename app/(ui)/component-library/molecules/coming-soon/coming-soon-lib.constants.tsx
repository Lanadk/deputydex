import React from "react";
import { ComingSoonLib } from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";

const CODE_DEFAUT = `<ComingSoonLib>
  <KpiCardLib kpiValue="60" kpiLabel="note" />
</ComingSoonLib>
`;

const CODE_LIBELLE = `<ComingSoonLib label="Arrive avec la version 2">
  …
</ComingSoonLib>
`;

const CODE_FLOU = `<ComingSoonLib blur={2}>   // léger : on devine le contenu (défaut : 6)
  …
</ComingSoonLib>
`;

export const getComingSoonSections = () => [
    {
        title: "Par défaut — « Disponible bientôt » sur un aperçu flouté",
        code: CODE_DEFAUT,
        component: (
            <div className="w-64">
                <ComingSoonLib>
                    <KpiCardLib kpiValue="60" kpiLabel="note" />
                </ComingSoonLib>
            </div>
        ),
    },
    {
        title: "Mention personnalisée",
        code: CODE_LIBELLE,
        component: (
            <div className="w-64">
                <ComingSoonLib label="Arrive avec la version 2">
                    <KpiCardLib kpiValue="42 %" kpiLabel="taux de présence" />
                </ComingSoonLib>
            </div>
        ),
    },
    {
        title: "Intensité du flou — `blur` en px (2 léger, 6 par défaut, 10 fort)",
        code: CODE_FLOU,
        component: (
            <div className="flex flex-wrap gap-4">
                {[2, 6, 10].map((blur) => (
                    <div key={blur} className="w-56">
                        <ComingSoonLib blur={blur} label={`blur={${blur}}`}>
                            <KpiCardLib kpiValue="60" kpiLabel="note" />
                        </ComingSoonLib>
                    </div>
                ))}
            </div>
        ),
    },
];
