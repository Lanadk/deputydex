"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getLinkCardSections } from "@/app/(ui)/component-library/molecules/link-card/link-card-lib.constants";

export default function LinkCardPage() {
    return (
        <div>
            <PageHeaderLib title="LinkCard" subtitle="Carte entièrement cliquable" />
            <PageContentLib>
                {getLinkCardSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
