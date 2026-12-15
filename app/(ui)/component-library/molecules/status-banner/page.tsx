"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getStatusBannerSections } from "@/app/(ui)/component-library/molecules/status-banner/status-banner-lib.constants";

export default function StatusBannerPage() {
    const sections = getStatusBannerSections();

    return (
        <div>
            <PageHeaderLib
                title="StatusBanner"
                subtitle="Bandeau qui dit quel réglage s'applique et qu'il se modifie"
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
