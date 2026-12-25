"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getThresholdBarsSections } from "@/app/(ui)/component-library/molecules/threshold-bars/threshold-bars-lib.constants";

export default function ThresholdBarsPage() {
    return (
        <div>
            <PageHeaderLib title="Threshold bars" subtitle="Barres horizontales comparées, avec un seuil en pointillés" />
            <PageContentLib>
                {getThresholdBarsSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
