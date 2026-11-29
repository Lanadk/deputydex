"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getArenaFrameSections } from "@/app/(ui)/component-library/template/arena-frame/arena-frame-lib.constants";

export default function ArenaFramePage() {
    const sections = getArenaFrameSections();

    return (
        <div>
            <PageHeaderLib
                title="ArenaFrame"
                subtitle="Cadre d'arène : toit coloré, médaillon, zones encadrées, socle — pour n'importe quel contenu"
            />

            <PageContentLib>
                {sections.map((section, index) => (
                    <ComponentSectionCodeBlockLib key={index} title={section.title} code={section.code} description={section.description}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
