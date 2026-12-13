"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getInstallPromptSections } from "@/app/(ui)/component-library/molecules/install-prompt/install-prompt-lib.constants";

export default function InstallPromptPage() {
    const sections = getInstallPromptSections();

    return (
        <div>
            <PageHeaderLib
                title="InstallPrompt"
                subtitle="Suggestion d'installer le site comme une application, sur l'écran d'accueil"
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
