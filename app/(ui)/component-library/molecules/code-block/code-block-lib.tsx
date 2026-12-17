"use client"

import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {SpanLib} from "@/app/(ui)/component-library/atoms/span/span-lib";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

interface CodeBlockProps {
    /** Code in string format */
    code: string;
    /** Component preview */
    children: React.ReactNode;
    className?: string;
}

export const CodeBlockLib: React.FC<CodeBlockProps> = ({ code, children, className }) => {
    const [isCodeVisible, setIsCodeVisible] = useState(false);
    const labels = useLanaLabels().codeBlock;

    return (
        <div className={cn("border border-main bg-card rounded-lg p-6 mb-6", className)}>
            {/* Preview */}
            <div className="mb-4">
                {children}
            </div>

            {/* Toggle button */}
            <SpanLib onClick={() => setIsCodeVisible(!isCodeVisible)}>
                {isCodeVisible ? labels.hide : labels.show}
            </SpanLib>

            {/* Code Block */}
            {isCodeVisible && (
                <div className="rounded-lg overflow-hidden">
                    <SyntaxHighlighter
                        language="tsx"
                        style={vscDarkPlus}
                        customStyle={{
                            margin: 0,
                            padding: '1rem',
                            fontSize: '0.875rem',
                        }}
                    >
                        {code}
                    </SyntaxHighlighter>
                </div>
            )}
        </div>
    );
};