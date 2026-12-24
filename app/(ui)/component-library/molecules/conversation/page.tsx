"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { ComponentSectionCodeBlockLib } from "@/app/(ui)/component-library/template/sections/code-block-section/component-section-code-block-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { getConversationSections } from "@/app/(ui)/component-library/molecules/conversation/conversation-lib.constants";

export default function ConversationPage() {
    return (
        <div>
            <PageHeaderLib title="Conversation" subtitle="Un échange présenté comme une messagerie" />
            <PageContentLib>
                {getConversationSections().map((section) => (
                    <ComponentSectionCodeBlockLib key={section.title} title={section.title} code={section.code}>
                        {section.component}
                    </ComponentSectionCodeBlockLib>
                ))}
            </PageContentLib>
        </div>
    );
}
