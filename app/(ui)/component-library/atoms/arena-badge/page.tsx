"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getArenaBadgeSections } from "@/app/(ui)/component-library/atoms/arena-badge/arena-badge-lib.constants";

export default function ArenaBadgePage() {
    const sections = getArenaBadgeSections();

    return (
        <div>
            <PageHeaderLib
                title="ArenaBadge"
                subtitle="Badge d'arène : la médaille seule, sans texte"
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
