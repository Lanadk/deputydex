"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getPersonSections } from "@/app/(ui)/component-library/molecules/person/person-lib.constants";

export default function PersonPage() {
    return (
        <div>
            <PageHeaderLib title="Person" subtitle="Photo ou initiales, nom et appartenance d'une personne" />
            <PageContentLib>
                {getPersonSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
