"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getMobileDisclosureSections } from "@/app/(ui)/component-library/molecules/mobile-disclosure/mobile-disclosure-lib.constants";

export default function MobileDisclosurePage() {
    return (
        <div>
            <PageHeaderLib title="Mobile disclosure" subtitle="Replié sur mobile, ouvert sur grand écran" />
            <PageContentLib>
                {getMobileDisclosureSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
