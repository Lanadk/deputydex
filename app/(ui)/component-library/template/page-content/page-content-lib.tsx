"use client"

import React from 'react';
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface PageContentProps {
    className?: string;
    /** Sections de composants à afficher */
    children: React.ReactNode;
}

export const PageContentLib: React.FC<PageContentProps> = ({ className, children }) => {
    return (
        <div className={cn("space-y-8", className)}>
            {children}
        </div>
    );
};