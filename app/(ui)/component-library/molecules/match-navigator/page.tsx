"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getMatchNavigatorSections } from "@/app/(ui)/component-library/molecules/match-navigator/match-navigator-lib.constants";

export default function MatchNavigatorPage() {
    return (
        <div>
            <PageHeaderLib title="MatchNavigator" subtitle="Saut d'une occurrence à l'autre d'un mot cherché" />
            <PageContentLib>
                {getMatchNavigatorSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
