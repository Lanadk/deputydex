"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getHeroPanelSections } from "@/app/(ui)/component-library/molecules/hero-panel/hero-panel-lib.constants";

export default function HeroPanelPage() {
    return (
        <div>
            <PageHeaderLib title="HeroPanel" subtitle="En-tête de page détaché du contenu" />
            <PageContentLib>
                {getHeroPanelSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
