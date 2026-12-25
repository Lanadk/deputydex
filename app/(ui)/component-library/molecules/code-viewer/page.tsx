"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getCodeViewerSections } from "@/app/(ui)/component-library/molecules/code-viewer/code-viewer-lib.constants";

export default function CodeViewerPage() {
    return (
        <div>
            <PageHeaderLib title="Code viewer" subtitle="Fichier de code avec un passage surligné, ou ce seul passage en extrait" />
            <PageContentLib>
                {getCodeViewerSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
