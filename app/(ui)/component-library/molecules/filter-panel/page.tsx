"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getFilterPanelSections } from "@/app/(ui)/component-library/molecules/filter-panel/filter-panel-lib.constants";

export default function FilterPanelPage() {
    const sections = getFilterPanelSections();

    return (
        <div>
            <PageHeaderLib
                title="FilterPanel"
                subtitle="Sur téléphone, filtres rangés derrière un bouton « Filtrer (n) » dans un panneau qui monte du bas ; à partir de 640 px, filtres posés dans la page"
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
