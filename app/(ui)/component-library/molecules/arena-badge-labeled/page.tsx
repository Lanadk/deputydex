"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getArenaBadgeLabeledSections } from "@/app/(ui)/component-library/molecules/arena-badge-labeled/arena-badge-labeled-lib.constants";

export default function ArenaBadgeLabeledPage() {
    const sections = getArenaBadgeLabeledSections();

    return (
        <div>
            <PageHeaderLib
                title="ArenaBadgeLabeled"
                subtitle="Badge d'arène avec son nom dessous : succès des députés"
            />

            <PageContentLib>
                {sections.map((section, index) => (
                    <ComponentSectionCodeBlockLib key={index} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
