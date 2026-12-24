"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getSkeletonCardsSections } from "@/app/(ui)/component-library/molecules/skeleton-cards/skeleton-cards-lib.constants";

export default function SkeletonCardsPage() {
    return (
        <div>
            <PageHeaderLib title="SkeletonCards" subtitle="Cartes grisées à la place d'une liste en chargement" />
            <PageContentLib>
                {getSkeletonCardsSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
