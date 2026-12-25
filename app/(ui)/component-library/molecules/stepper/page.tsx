"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getStepperSections } from "@/app/(ui)/component-library/molecules/stepper/stepper-lib.constants";

export default function StepperPage() {
    return (
        <div>
            <PageHeaderLib title="Stepper" subtitle="Précédent, position, suivant : à place fixe, avec la progression" />
            <PageContentLib>
                {getStepperSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
