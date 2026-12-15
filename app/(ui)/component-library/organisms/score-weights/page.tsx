"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getScoreWeightsSections } from "@/app/(ui)/component-library/organisms/score-weights/score-weights-lib.constants";

export default function ScoreWeightsPage() {
    const sections = getScoreWeightsSections();

    return (
        <div>
            <PageHeaderLib
                title="ScoreWeights"
                subtitle="Barème d'un score au choix : scénarios prêts à l'emploi et poids réglables thème par thème"
            />

            <PageContentLib>
                {sections.map((section, index) => (
                    <ComponentSectionCodeBlockLib
                        key={index}
                        title={section.title}
                        code={section.code}
                    >
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
