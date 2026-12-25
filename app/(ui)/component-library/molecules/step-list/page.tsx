"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getStepListSections } from "@/app/(ui)/component-library/molecules/step-list/step-list-lib.constants";

export default function StepListPage() {
    return (
        <div>
            <PageHeaderLib title="Step list" subtitle="Étapes numérotées, une seule en avant" />
            <PageContentLib>
                {getStepListSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
