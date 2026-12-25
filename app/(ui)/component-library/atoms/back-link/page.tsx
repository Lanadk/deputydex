"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getBackLinkSections } from "@/app/(ui)/component-library/atoms/back-link/back-link-lib.constants";

export default function BackLinkPage() {
    const sections = getBackLinkSections();

    return (
        <div>
            <PageHeaderLib
                title="BackLink"
                subtitle="Lien de retour qui nomme sa destination"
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
