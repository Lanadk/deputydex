"use client";

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { getStepPathSections } from "@/app/(ui)/component-library/molecules/step-path/step-path-lib.constants";

export default function Page() {
    return (
        <div>
            <PageHeaderLib title="Step Path" subtitle="Parcours en étapes numérotées" />
            <PageContentLib>
                {getStepPathSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
