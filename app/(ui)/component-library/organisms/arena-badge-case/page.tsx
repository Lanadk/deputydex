"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getArenaBadgeCaseSections } from "@/app/(ui)/component-library/organisms/arena-badge-case/arena-badge-case-lib.constants";

export default function ArenaBadgeCasePage() {
    const sections = getArenaBadgeCaseSections();

    return (
        <div>
            <PageHeaderLib
                title="ArenaBadgeCase"
                subtitle="Étui à badges d'arène : cadre aux couleurs de la palette 1, compteur d'obtention, bulle par badge"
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
