import React from "react";
import { BackLinkLib } from "@/app/(ui)/component-library/atoms/back-link/back-link-lib";

const CODE_SIMPLE = `<BackLinkLib href="/component-library" label="Composants" />
`;

const CODE_LONG = `<div className="w-40">
  <BackLinkLib href="/component-library" label="Une destination au nom très long" />
</div>
`;

export const getBackLinkSections = () => [
    {
        title: "Lien de retour",
        code: CODE_SIMPLE,
        component: <BackLinkLib href="/component-library" label="Composants" />,
    },
    {
        title: "Libellé coupé quand la place manque",
        code: CODE_LONG,
        component: (
            <div className="w-40">
                <BackLinkLib href="/component-library" label="Une destination au nom très long" />
            </div>
        ),
    },
];