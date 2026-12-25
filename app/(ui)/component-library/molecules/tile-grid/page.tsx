"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getTileGridSections } from "@/app/(ui)/component-library/molecules/tile-grid/tile-grid-lib.constants";

export default function TileGridPage() {
    return (
        <div>
            <PageHeaderLib title="Tile grid" subtitle="Cases colorées ou hachurées, et la clé qui compte chaque état" />
            <PageContentLib>
                {getTileGridSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
