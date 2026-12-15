"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getRadioCardsSections } from "@/app/(ui)/component-library/molecules/radio-cards/radio-cards-lib.constants";

export default function RadioCardsPage() {
    const sections = getRadioCardsSections();

    return (
        <div>
            <PageHeaderLib
                title="RadioCards"
                subtitle="Choix unique en cartes : grille sur grand écran, deux colonnes sur téléphone"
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
